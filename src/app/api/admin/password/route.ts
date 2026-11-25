
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { sql } from "@/lib/neon";
import { getAdminSession, clearAdminSession } from "@/lib/auth";

export async function PATCH(request: Request) {
  try {
    const admin = await getAdminSession();

    if (!admin) {
      return NextResponse.json(
        { message: "Please log in again." },
        { status: 401 }
      );
    }

    const body = await request.json();

    const currentPassword =
      typeof body.currentPassword === "string"
        ? body.currentPassword
        : "";

    const newPassword =
      typeof body.newPassword === "string"
        ? body.newPassword
        : "";

    if (!currentPassword || !newPassword) {
      return NextResponse.json(
        { message: "Both password fields are required." },
        { status: 400 }
      );
    }

    if (newPassword.length < 10) {
      return NextResponse.json(
        { message: "New password must be at least 10 characters." },
        { status: 400 }
      );
    }

    const admins = await sql`
      SELECT password_hash
      FROM admin_users
      WHERE id = ${admin.id}
      LIMIT 1
    `;

    if (admins.length === 0) {
      return NextResponse.json(
        { message: "Admin account not found." },
        { status: 404 }
      );
    }

    const matches = await bcrypt.compare(
      currentPassword,
      String(admins[0].password_hash)
    );

    if (!matches) {
      return NextResponse.json(
        { message: "Current password is incorrect." },
        { status: 400 }
      );
    }

    const newHash = await bcrypt.hash(newPassword, 12);

    await sql`
      UPDATE admin_users
      SET password_hash = ${newHash},
          updated_at = NOW()
      WHERE id = ${admin.id}
    `;

    await clearAdminSession();

    return NextResponse.json({
      message: "Password changed successfully. Please log in again.",
    });
  } catch (error) {
    console.error("Password change error:", error);

    return NextResponse.json(
      { message: "Unable to change password. Please try again." },
      { status: 500 }
    );
  }
}
