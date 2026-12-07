import { NextResponse } from "next/server";
import { sql } from "@/lib/neon";
import { getStaffSession } from "@/lib/staff-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function getActiveStaff() {
  const session = await getStaffSession();

  if (!session) return null;

  const rows = await sql`
    SELECT id, role, is_active
    FROM public.staff_users
    WHERE id = ${session.id}
    LIMIT 1
  `;

  if (
    !rows.length ||
    !rows[0].is_active ||
    rows[0].role !== session.role
  ) {
    return null;
  }

  return session;
}

export async function GET() {
  try {
    const staff = await getActiveStaff();

    if (!staff) {
      return NextResponse.json(
        { message: "Unauthorized. Please sign in again." },
        { status: 401 }
      );
    }

    const result = await sql`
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
              'item_name', oi.item_name,
              'quantity', oi.quantity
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

    const orders =
      staff.role === "kitchen_staff"
        ? result.map((order) => ({
            id: order.id,
            order_number: order.order_number,
            order_type: order.order_type,
            instructions: order.instructions,
            status: order.status,
            created_at: order.created_at,
            items: order.items,
          }))
        : result;

    return NextResponse.json({ orders });
  } catch (error) {
    console.error("Staff orders GET error:", error);

    return NextResponse.json(
      { message: "Could not load orders." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const staff = await getActiveStaff();

    if (!staff) {
      return NextResponse.json(
        { message: "Unauthorized. Please sign in again." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const id = String(body.id ?? "");
    const status = body.status;

    if (!/^[1-9]\d*$/.test(id)) {
      return NextResponse.json(
        { message: "Invalid order ID." },
        { status: 400 }
      );
    }

    if (typeof status !== "string") {
      return NextResponse.json(
        { message: "Invalid order status." },
        { status: 400 }
      );
    }

    // Waiter can complete only orders that are ready.
    if (staff.role === "waiter") {
      if (status !== "completed") {
        return NextResponse.json(
          { message: "Waiters can only complete ready orders." },
          { status: 403 }
        );
      }

      const updated = await sql`
        UPDATE public.orders
        SET status = 'completed'
        WHERE id = ${id}
          AND status = 'ready'
        RETURNING id, order_number, status
      `;

      if (!updated.length) {
        const existing = await sql`
          SELECT id, status
          FROM public.orders
          WHERE id = ${id}
          LIMIT 1
        `;

        if (!existing.length) {
          return NextResponse.json(
            { message: "Order not found." },
            { status: 404 }
          );
        }

        return NextResponse.json(
          { message: "Only ready orders can be marked completed." },
          { status: 409 }
        );
      }

      return NextResponse.json({
        message: "Order completed successfully.",
        order: updated[0],
      });
    }

    // Kitchen Staff can move pending -> preparing -> ready only.
    if (staff.role === "kitchen_staff") {
      if (status === "preparing") {
        const updated = await sql`
          UPDATE public.orders
          SET status = 'preparing'
          WHERE id = ${id}
            AND status = 'pending'
          RETURNING id, order_number, status
        `;

        if (updated.length) {
          return NextResponse.json({
            message: "Order is now being prepared.",
            order: updated[0],
          });
        }
      } else if (status === "ready") {
        const updated = await sql`
          UPDATE public.orders
          SET status = 'ready'
          WHERE id = ${id}
            AND status = 'preparing'
          RETURNING id, order_number, status
        `;

        if (updated.length) {
          return NextResponse.json({
            message: "Order is now ready.",
            order: updated[0],
          });
        }
      } else {
        return NextResponse.json(
          { message: "Kitchen Staff can only update orders to preparing or ready." },
          { status: 403 }
        );
      }

      const existing = await sql`
        SELECT id, status
        FROM public.orders
        WHERE id = ${id}
        LIMIT 1
      `;

      if (!existing.length) {
        return NextResponse.json(
          { message: "Order not found." },
          { status: 404 }
        );
      }

      return NextResponse.json(
        {
          message:
            status === "preparing"
              ? "Only pending orders can be moved to preparing."
              : "Only preparing orders can be marked ready.",
        },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { message: "You do not have permission to update orders." },
      { status: 403 }
    );
  } catch (error) {
    console.error("Staff orders PATCH error:", error);

    return NextResponse.json(
      { message: "Could not update order status." },
      { status: 500 }
    );
  }
}