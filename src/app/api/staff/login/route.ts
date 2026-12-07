
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { sql } from "@/lib/neon";
import { createStaffSession, clearStaffSession } from "@/lib/staff-auth";
import { clearAdminSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const email =
      typeof body.email === "string"
        ? body.email.trim().toLowerCase()
        : "";

    const password =
      typeof body.password === "string" ? body.password : "";

    if (!email || !password) {
      return NextResponse.json(
        { message: "Email and password are required." },
        { status: 400 }
      );
    }

    const staffRows = await sql`
      SELECT id, name, email, password_hash, role, is_active
      FROM public.staff_users
      WHERE LOWER(email) = ${email}
      LIMIT 1
    `;

    if (staffRows.length === 0) {
      return NextResponse.json(
        { message: "Invalid email or password." },
        { status: 401 }
      );
    }

    const staff = staffRows[0];

    if (!staff.is_active) {
      return NextResponse.json(
        { message: "Your account is currently inactive. Please contact Admin." },
        { status: 403 }
      );
    }

    const passwordMatches = await bcrypt.compare(
      password,
      String(staff.password_hash)
    );

    if (!passwordMatches) {
      return NextResponse.json(
        { message: "Invalid email or password." },
        { status: 401 }
      );
    }

    await clearAdminSession();

    await createStaffSession({
      id: Number(staff.id),
      email: String(staff.email),
      name: String(staff.name),
      role: staff.role,
    });

    return NextResponse.json({
      message: "Sign in successful.",
      role: staff.role,
      redirectTo:
        staff.role === "waiter"
          ? "/waiter/dashboard"
          : "/kitchen/dashboard",
    });
  } catch (error) {
    console.error("Staff login error:", error);

    return NextResponse.json(
      { message: "Unable to sign in. Please try again." },
      { status: 500 }
    );
  }
}
