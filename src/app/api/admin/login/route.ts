
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { sql } from "@/lib/neon";
import { createAdminSession, clearAdminSession } from "@/lib/auth";
import { clearStaffSession } from "@/lib/staff-auth";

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

    const admins = await sql`
      SELECT id, email, password_hash
      FROM admin_users
      WHERE LOWER(email) = ${email}
      LIMIT 1
    `;

    if (admins.length === 0) {
      return NextResponse.json(
        { message: "Invalid email or password." },
        { status: 401 }
      );
    }

    const admin = admins[0];

    const passwordMatches = await bcrypt.compare(
      password,
      String(admin.password_hash)
    );

    if (!passwordMatches) {
      return NextResponse.json(
        { message: "Invalid email or password." },
        { status: 401 }
      );
    }

    await clearStaffSession();

    await createAdminSession({
      id: Number(admin.id),
      email: String(admin.email),
    });

    return NextResponse.json({
      message: "Login successful.",
      role: "admin",
      email: String(admin.email),
      redirectTo: "/admin/dashboard",
    });
  } catch (error) {
    console.error("Admin login error:", error);

    return NextResponse.json(
      { message: "Unable to log in. Please try again." },
      { status: 500 }
    );
  }
}
