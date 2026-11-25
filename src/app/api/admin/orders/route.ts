
import { NextResponse } from "next/server";
import { sql } from "@/lib/neon";
import { getAdminSession } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const allowedStatuses = [
  "pending",
  "preparing",
  "ready",
  "completed",
  "cancelled",
];

export async function GET() {
  try {
    const session = await getAdminSession();

    if (!session) {
      return NextResponse.json(
        { message: "Unauthorized." },
        { status: 401 }
      );
    }

    const orders = await sql`
      SELECT
        o.id,
        o.order_number,
        o.customer_name,
        o.customer_phone,
        o.delivery_address,
        o.order_type,
        o.instructions,
        o.subtotal,
        o.delivery_fee,
        o.total_amount,
        o.status,
        o.payment_method,
        o.created_at,

        COALESCE(
          json_agg(
            json_build_object(
              'id', oi.id,
              'menu_item_id', oi.menu_item_id,
              'item_name', oi.item_name,
              'quantity', oi.quantity,
              'unit_price', oi.unit_price
            )
          ) FILTER (WHERE oi.id IS NOT NULL),
          '[]'::json
        ) AS items

      FROM public.orders o

      LEFT JOIN public.order_items oi
        ON oi.order_id = o.id

      GROUP BY o.id
      ORDER BY o.created_at DESC
      LIMIT 100
    `;

    return NextResponse.json({ orders });
  } catch (error) {
    console.error("Admin orders GET error:", error);

    return NextResponse.json(
      { message: "Could not load orders." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const session = await getAdminSession();

    if (!session) {
      return NextResponse.json(
        { message: "Unauthorized." },
        { status: 401 }
      );
    }

    const body = await request.json();

    const orderId = String(body.id ?? "");
    const status = body.status;

    if (!/^[1-9]\d*$/.test(orderId)) {
      return NextResponse.json(
        { message: "Invalid order ID." },
        { status: 400 }
      );
    }

    if (
      typeof status !== "string" ||
      !allowedStatuses.includes(status)
    ) {
      return NextResponse.json(
        { message: "Invalid order status." },
        { status: 400 }
      );
    }

    const result = await sql`
      UPDATE public.orders
      SET status = ${status}
      WHERE id = ${orderId}
      RETURNING id, order_number, status
    `;

    if (result.length === 0) {
      return NextResponse.json(
        { message: "Order not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: "Order status updated successfully.",
      order: result[0],
    });
  } catch (error) {
    console.error("Admin orders PATCH error:", error);

    return NextResponse.json(
      { message: "Could not update order status." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    // Only logged-in admins can delete orders
    const session = await getAdminSession();

    if (!session) {
      return NextResponse.json(
        { message: "Unauthorized." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const orderId = String(body.id ?? "");

    if (!/^[1-9]\d*$/.test(orderId)) {
      return NextResponse.json(
        { message: "Invalid order ID." },
        { status: 400 }
      );
    }

    const result = await sql`
      DELETE FROM public.orders
      WHERE id = ${orderId}
      RETURNING id, order_number
    `;

    if (result.length === 0) {
      return NextResponse.json(
        { message: "Order not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: "Order deleted successfully.",
      deletedOrder: result[0],
    });
  } catch (error) {
    console.error("Admin orders DELETE error:", error);

    return NextResponse.json(
      { message: "Could not delete order." },
      { status: 500 }
    );
  }
}
