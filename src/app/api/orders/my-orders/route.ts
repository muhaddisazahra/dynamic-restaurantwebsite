
import { NextResponse } from "next/server";
import { sql } from "@/lib/neon";
import { auth } from "@/lib/better-auth";
import { headers } from "next/headers";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    // VERIFY CUSTOMER SESSION
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user?.id) {
      return NextResponse.json(
        { message: "Please sign in to view your orders." },
        { status: 401 }
      );
    }

    // FETCH ONLY THIS CUSTOMER'S ORDERS
    const orders = await sql`
      SELECT
        id,
        order_number,
        customer_name,
        customer_phone,
        order_type,
        address,
        delivery_address,
        instructions,
        subtotal,
        delivery_fee,
        total_amount,
        status,
        payment_method,
        created_at
      FROM public.orders
      WHERE customer_id = ${session.user.id}
      ORDER BY created_at DESC
    `;

    // FETCH ITEMS FOR EACH ORDER
    const orderIds = orders.map((order) => Number(order.id));

    let orderItems: {
      order_id: number;
      item_name: string;
      quantity: number;
      unit_price: number;
    }[] = [];

    if (orderIds.length > 0) {
      const items = await sql`
        SELECT
          order_id,
          item_name,
          quantity,
          unit_price
        FROM public.order_items
        WHERE order_id = ANY(${orderIds}::bigint[])
        ORDER BY id ASC
      `;

      orderItems = items.map((item) => ({
        order_id: Number(item.order_id),
        item_name: String(item.item_name),
        quantity: Number(item.quantity),
        unit_price: Number(item.unit_price),
      }));
    }

    const formattedOrders = orders.map((order) => ({
      id: Number(order.id),
      order_number: order.order_number,
      customer_name: order.customer_name,
      customer_phone: order.customer_phone,
      order_type: order.order_type,
      address: order.address || order.delivery_address,
      instructions: order.instructions,
      subtotal: Number(order.subtotal),
      delivery_fee: Number(order.delivery_fee),
      total_amount: Number(order.total_amount),
      status: order.status,
      payment_method: order.payment_method,
      created_at: order.created_at,
      items: orderItems
        .filter((item) => item.order_id === Number(order.id))
        .map((item) => ({
          item_name: item.item_name,
          quantity: item.quantity,
          unit_price: item.unit_price,
        })),
    }));

    return NextResponse.json({
      orders: formattedOrders,
    });
  } catch (error) {
    console.error("Customer orders error:", error);

    return NextResponse.json(
      { message: "Unable to load your orders. Please try again." },
      { status: 500 }
    );
  }
}
