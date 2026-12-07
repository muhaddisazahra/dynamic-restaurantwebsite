
import { NextResponse } from "next/server";
import { sql } from "@/lib/neon";
import { getStaffSession, clearStaffSession } from "@/lib/staff-auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const staff = await getStaffSession();

  if (!staff) {
    return NextResponse.json(
      { authenticated: false },
      { status: 401 }
    );
  }

  const rows = await sql`
    SELECT id, name, email, role, is_active
    FROM public.staff_users
    WHERE id = ${staff.id}
    LIMIT 1
  `;

  if (
    !rows.length ||
    !rows[0].is_active ||
    rows[0].role !== staff.role
  ) {
    await clearStaffSession();

    return NextResponse.json(
      { authenticated: false },
      { status: 401 }
    );
  }

  return NextResponse.json({
    authenticated: true,
    staff: {
      id: Number(rows[0].id),
      name: String(rows[0].name),
      email: String(rows[0].email),
      role: rows[0].role,
    },
  });
}
