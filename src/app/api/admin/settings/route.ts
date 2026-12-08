
import { NextResponse } from "next/server";
import { sql } from "@/lib/neon";
import { getAdminSession } from "@/lib/auth";

export const runtime = "nodejs";

export async function GET() {
  try {
    const result = await sql`
      SELECT
        restaurant_name,
        phone,
        whatsapp_phone,
        address,
        opening_hours,
        delivery_fee
      FROM restaurant_settings
      WHERE id = 1
      LIMIT 1
    `;

    if (result.length === 0) {
      return NextResponse.json(
        { error: "Restaurant settings not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      restaurant_name: result[0].restaurant_name,
      phone: result[0].phone || "",
      whatsapp_phone: result[0].whatsapp_phone || "",
      address: result[0].address || "",
      opening_hours: result[0].opening_hours || "",
      delivery_fee: Number(result[0].delivery_fee),
    });
  } catch (error) {
    console.error("Settings GET error:", error);

    return NextResponse.json(
      { error: "Could not load restaurant settings." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const session = await getAdminSession();

    if (!session) {
      return NextResponse.json(
        { error: "Unauthorized." },
        { status: 401 }
      );
    }

    const body = await request.json();

    const current = await sql`
      SELECT
        restaurant_name,
        phone,
        whatsapp_phone,
        address,
        opening_hours,
        delivery_fee
      FROM restaurant_settings
      WHERE id = 1
      LIMIT 1
    `;

    if (current.length === 0) {
      return NextResponse.json(
        { error: "Restaurant settings not found." },
        { status: 404 }
      );
    }

    const restaurantName =
      body.restaurant_name !== undefined
        ? String(body.restaurant_name).trim()
        : current[0].restaurant_name;

    const phone =
      body.phone !== undefined
        ? String(body.phone).trim()
        : current[0].phone || "";

    const whatsappPhone =
      body.whatsapp_phone !== undefined
        ? String(body.whatsapp_phone).trim()
        : current[0].whatsapp_phone || "";

    const address =
      body.address !== undefined
        ? String(body.address).trim()
        : current[0].address || "";

    const openingHours =
      body.opening_hours !== undefined
        ? String(body.opening_hours).trim()
        : current[0].opening_hours || "";

    const deliveryFee =
      body.delivery_fee !== undefined
        ? Number(body.delivery_fee)
        : Number(current[0].delivery_fee);

    if (!Number.isFinite(deliveryFee) || deliveryFee < 0 || deliveryFee > 100000) {
      return NextResponse.json(
        { error: "Enter a valid delivery fee." },
        { status: 400 }
      );
    }

    if (
      !restaurantName ||
      phone.length > 50 ||
      address.length > 1000 ||
      openingHours.length > 500
    ) {
      return NextResponse.json(
        { error: "Please check your restaurant details." },
        { status: 400 }
      );
    }

    if (
      whatsappPhone !== "" &&
      !/^\d{10,15}$/.test(whatsappPhone)
    ) {
      return NextResponse.json(
        {
          error:
            "Enter a valid WhatsApp number with country code, digits only. Example: 923001234567",
        },
        { status: 400 }
      );
    }

    const result = await sql`
      UPDATE restaurant_settings
      SET
        restaurant_name = ${restaurantName},
        phone = ${phone || null},
        whatsapp_phone = ${whatsappPhone || null},
        address = ${address || null},
        opening_hours = ${openingHours || null},
        delivery_fee = ${deliveryFee},
        updated_at = NOW()
      WHERE id = 1
      RETURNING
        restaurant_name,
        phone,
        whatsapp_phone,
        address,
        opening_hours,
        delivery_fee
    `;

    return NextResponse.json({
      message: "Restaurant settings updated successfully.",
      restaurant_name: result[0].restaurant_name,
      phone: result[0].phone || "",
      whatsapp_phone: result[0].whatsapp_phone || "",
      address: result[0].address || "",
      opening_hours: result[0].opening_hours || "",
      delivery_fee: Number(result[0].delivery_fee),
    });
  } catch (error) {
    console.error("Settings PATCH error:", error);

    return NextResponse.json(
      { error: "Could not update restaurant settings." },
      { status: 500 }
    );
  }
}
