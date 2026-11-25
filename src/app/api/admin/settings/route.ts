
import { NextResponse } from "next/server";
import { sql } from "@/lib/neon";
import { getAdminSession } from "@/lib/auth";

export const runtime = "nodejs";

export async function GET() {
  try {
    const result = await sql`
      SELECT delivery_fee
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
    const deliveryFee = Number(body.delivery_fee);

    if (
      !Number.isFinite(deliveryFee) ||
      deliveryFee < 0 ||
      deliveryFee > 100000
    ) {
      return NextResponse.json(
        { error: "Enter a valid delivery fee." },
        { status: 400 }
      );
    }

    const result = await sql`
      UPDATE restaurant_settings
      SET delivery_fee = ${deliveryFee},
          updated_at = NOW()
      WHERE id = 1
      RETURNING delivery_fee
    `;

    return NextResponse.json({
      message: "Delivery fee updated successfully.",
      delivery_fee: Number(result[0].delivery_fee),
    });
  } catch (error) {
    console.error("Settings PATCH error:", error);
    return NextResponse.json(
      { error: "Could not update delivery fee." },
      { status: 500 }
    );
  }
}
