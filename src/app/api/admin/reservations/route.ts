
import { NextResponse } from "next/server";
import { sql } from "@/lib/neon";
import { getAdminSession } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// GET ALL RESERVATIONS
export async function GET() {
  try {
    const admin = await getAdminSession();

    if (!admin) {
      return NextResponse.json(
        { message: "Unauthorized. Admin login required." },
        { status: 401 }
      );
    }

    const reservations = await sql`
      SELECT
        id,
        customer_name,
        customer_phone,
        reservation_date,
        reservation_time,
        guests,
        special_request,
        status,
        created_at
      FROM public.reservations
      ORDER BY created_at DESC
      LIMIT 100
    `;

    return NextResponse.json({ reservations });
  } catch (error) {
    console.error("Admin reservations GET error:", error);

    return NextResponse.json(
      { message: "Unable to load reservations." },
      { status: 500 }
    );
  }
}

// UPDATE RESERVATION STATUS
export async function PATCH(request: Request) {
  try {
    const admin = await getAdminSession();

    if (!admin) {
      return NextResponse.json(
        { message: "Unauthorized. Admin login required." },
        { status: 401 }
      );
    }

    const body = await request.json();

    const id = Number(body.id);
    const status = body.status;

    const allowedStatuses = [
      "pending",
      "confirmed",
      "cancelled",
    ];

    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json(
        { message: "Invalid reservation ID." },
        { status: 400 }
      );
    }

    if (!allowedStatuses.includes(status)) {
      return NextResponse.json(
        { message: "Invalid reservation status." },
        { status: 400 }
      );
    }

    const updated = await sql`
      UPDATE public.reservations
      SET status = ${status}
      WHERE id = ${id}
      RETURNING *
    `;

    if (updated.length === 0) {
      return NextResponse.json(
        { message: "Reservation not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: "Reservation status updated successfully.",
      reservation: updated[0],
    });
  } catch (error) {
    console.error("Admin reservations PATCH error:", error);

    return NextResponse.json(
      { message: "Unable to update reservation." },
      { status: 500 }
    );
  }
}

// DELETE RESERVATION
export async function DELETE(request: Request) {
  try {
    const admin = await getAdminSession();

    if (!admin) {
      return NextResponse.json(
        { message: "Unauthorized. Admin login required." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const id = Number(body.id);

    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json(
        { message: "Invalid reservation ID." },
        { status: 400 }
      );
    }

    const deleted = await sql`
      DELETE FROM public.reservations
      WHERE id = ${id}
      RETURNING id, customer_name
    `;

    if (deleted.length === 0) {
      return NextResponse.json(
        { message: "Reservation not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: "Reservation deleted successfully.",
      reservation: deleted[0],
    });
  } catch (error) {
    console.error("Admin reservations DELETE error:", error);

    return NextResponse.json(
      { message: "Unable to delete reservation." },
      { status: 500 }
    );
  }
}
