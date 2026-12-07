
import { NextResponse } from "next/server";
import { sql } from "@/lib/neon";
import { auth } from "@/lib/better-auth";
import { randomBytes, randomUUID, createHash } from "crypto";
import { headers, cookies } from "next/headers";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const CLAIM_COOKIE = "saffron_guest_order_claims";

type RequestedItem = {
  id: number;
  quantity: number;
};

function roundMoney(value: number) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        { message: "Invalid order information." },
        { status: 400 }
      );
    }

    // CUSTOMER SESSION
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    const customerId = session?.user?.id ?? null;

    // CUSTOMER DETAILS
    const customerName =
      typeof body.customerName === "string"
        ? body.customerName.trim()
        : "";

    const phone =
      typeof body.phone === "string"
        ? body.phone.trim()
        : "";

    const phoneDigits = phone.replace(/\D/g, "");

    if (!customerName || customerName.length > 100) {
      return NextResponse.json(
        { message: "Please enter a valid full name." },
        { status: 400 }
      );
    }

    if (phoneDigits.length < 7 || phone.length > 20) {
      return NextResponse.json(
        { message: "Please enter a valid phone number." },
        { status: 400 }
      );
    }

    // ORDER DETAILS
    const orderType = body.orderType;

    const address =
      typeof body.address === "string"
        ? body.address.trim()
        : "";

    const instructions =
      typeof body.instructions === "string"
        ? body.instructions.trim()
        : "";

    if (orderType !== "delivery" && orderType !== "pickup") {
      return NextResponse.json(
        { message: "Please select delivery or pickup." },
        { status: 400 }
      );
    }

    if (orderType === "delivery" && !address) {
      return NextResponse.json(
        { message: "Please enter your delivery address." },
        { status: 400 }
      );
    }

    if (address.length > 500 || instructions.length > 500) {
      return NextResponse.json(
        { message: "Address or instructions are too long." },
        { status: 400 }
      );
    }

    // CART VALIDATION
    const requestedItems = body.items;

    if (
      !Array.isArray(requestedItems) ||
      requestedItems.length === 0 ||
      requestedItems.length > 30
    ) {
      return NextResponse.json(
        { message: "Your cart is empty or invalid." },
        { status: 400 }
      );
    }

    const items = requestedItems as RequestedItem[];
    const seenIds = new Set<number>();

    for (const item of items) {
      if (
        !item ||
        !Number.isInteger(item.id) ||
        item.id <= 0 ||
        !Number.isInteger(item.quantity) ||
        item.quantity < 1 ||
        item.quantity > 99 ||
        seenIds.has(item.id)
      ) {
        return NextResponse.json(
          {
            message:
              "Your cart contains an invalid item. Please refresh it.",
          },
          { status: 400 }
        );
      }

      seenIds.add(item.id);
    }

    // VERIFY MENU ITEMS AND PRICES
    const verifiedItems = [];

    for (const item of items) {
      const menuResult = await sql`
        SELECT id, name, price
        FROM menu_items
        WHERE id = ${item.id}
        LIMIT 1
      `;

      if (menuResult.length === 0) {
        return NextResponse.json(
          {
            message:
              "A menu item is no longer available. Please refresh your cart.",
          },
          { status: 400 }
        );
      }

      const menuItem = menuResult[0];
      const price = Number(menuItem.price);

      if (!Number.isFinite(price) || price < 0) {
        throw new Error("A menu item has an invalid database price.");
      }

      verifiedItems.push({
        menu_item_id: Number(menuItem.id),
        item_name: String(menuItem.name),
        unit_price: price,
        quantity: item.quantity,
      });
    }

    // CALCULATE SUBTOTAL
    const subtotal = roundMoney(
      verifiedItems.reduce(
        (sum, item) => sum + item.unit_price * item.quantity,
        0
      )
    );

    // GET CURRENT DELIVERY FEE
    let deliveryFee = 0;

    if (orderType === "delivery") {
      const settings = await sql`
        SELECT delivery_fee
        FROM restaurant_settings
        WHERE id = 1
        LIMIT 1
      `;

      if (settings.length === 0) {
        return NextResponse.json(
          {
            message: "Restaurant delivery settings were not found.",
          },
          { status: 500 }
        );
      }

      deliveryFee = Number(settings[0].delivery_fee);

      if (!Number.isFinite(deliveryFee) || deliveryFee < 0) {
        throw new Error("Invalid delivery fee in database.");
      }
    }

    const total = roundMoney(subtotal + deliveryFee);

    // GENERATE ORDER NUMBER
    const orderNumber =
      `SS-${Date.now()}-${randomUUID().slice(0, 8).toUpperCase()}`;

    // GENERATE GUEST CLAIM TOKEN
    // Signed-in customers do not need a guest claim token.
    const claimToken = customerId
      ? null
      : randomBytes(32).toString("hex");

    const claimTokenHash = claimToken
      ? hashToken(claimToken)
      : null;

    // SAVE ORDER AND ITEMS
    const result = await sql`
      WITH new_order AS (
        INSERT INTO public.orders (
          order_number,
          customer_name,
          customer_phone,
          phone,
          order_type,
          delivery_address,
          address,
          instructions,
          subtotal,
          delivery_fee,
          total_amount,
          customer_id,
          guest_claim_token_hash
        )
        VALUES (
          ${orderNumber},
          ${customerName},
          ${phone},
          ${phone},
          ${orderType},
          ${orderType === "delivery" ? address : "Pickup"},
          ${orderType === "delivery" ? address : null},
          ${instructions || null},
          ${subtotal},
          ${deliveryFee},
          ${total},
          ${customerId},
          ${claimTokenHash}
        )
        RETURNING id, order_number
      ),
      new_items AS (
        INSERT INTO public.order_items (
          order_id,
          menu_item_id,
          item_name,
          quantity,
          unit_price
        )
        SELECT
          new_order.id,
          item.menu_item_id,
          item.item_name,
          item.quantity,
          item.unit_price
        FROM new_order
        CROSS JOIN jsonb_to_recordset(
          ${JSON.stringify(verifiedItems)}::jsonb
        ) AS item(
          menu_item_id INTEGER,
          item_name TEXT,
          unit_price NUMERIC,
          quantity INTEGER
        )
        RETURNING id
      )
      SELECT
        new_order.id,
        new_order.order_number,
        (SELECT COUNT(*) FROM new_items) AS saved_item_count
      FROM new_order
    `;

    if (
      result.length === 0 ||
      Number(result[0].saved_item_count) !== verifiedItems.length
    ) {
      throw new Error("The order or its items were not saved correctly.");
    }

    // RETURN RESPONSE
    const response = NextResponse.json(
      {
        message: "Your order has been placed successfully.",
        order_number: result[0].order_number,
        subtotal,
        delivery_fee: deliveryFee,
        total,
      },
      { status: 201 }
    );

    // STORE GUEST CLAIM TOKENS IN HTTP-ONLY COOKIE
    if (claimToken) {
      const cookieStore = await cookies();
      const existingValue = cookieStore.get(CLAIM_COOKIE)?.value;

      let existingTokens: string[] = [];

      if (existingValue) {
        try {
          const parsed = JSON.parse(existingValue);

          if (Array.isArray(parsed)) {
            existingTokens = parsed.filter(
              (token): token is string =>
                typeof token === "string" &&
                /^[a-f0-9]{64}$/.test(token)
            );
          }
        } catch {
          existingTokens = [];
        }
      }

      const updatedTokens = [
        ...existingTokens,
        claimToken,
      ].slice(-30);

      response.cookies.set(
        CLAIM_COOKIE,
        JSON.stringify(updatedTokens),
        {
          httpOnly: true,
          secure: process.env.NODE_ENV === "production",
          sameSite: "lax",
          path: "/",
          maxAge: 60 * 60 * 24 * 30,
        }
      );
    }

    return response;
  } catch (error) {
    console.error("Order submission error:", error);

    const details =
      error instanceof Error
        ? error.message
        : "Unknown server error";

    return NextResponse.json(
      {
        message:
          process.env.NODE_ENV === "development"
            ? `Order failed: ${details}`
            : "Unable to place your order. Please try again.",
      },
      { status: 500 }
    );
  }
}
