
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { sql } from "@/lib/neon";
import { getAdminSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

const validRoles = ["waiter", "kitchen_staff"];

async function requireAdmin() {
  return await getAdminSession();
}

export async function GET() {
  try {
    const admin = await requireAdmin();

    if (!admin) {
      return NextResponse.json(
        { message: "Unauthorized." },
        { status: 401 }
      );
    }

    const staff = await sql`
      SELECT
        id,
        name,
        email,
        role,
        is_active,
        created_at,
        updated_at
      FROM public.staff_users
      ORDER BY created_at DESC
    `;

    return NextResponse.json({ staff });
  } catch (error) {
    console.error("Staff GET error:", error);

    return NextResponse.json(
      { message: "Could not load employees." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const admin = await requireAdmin();

    if (!admin) {
      return NextResponse.json(
        { message: "Unauthorized." },
        { status: 401 }
      );
    }

    const body = await request.json();

    const name =
      typeof body.name === "string" ? body.name.trim() : "";

    const email =
      typeof body.email === "string"
        ? body.email.trim().toLowerCase()
        : "";

    const password =
      typeof body.password === "string" ? body.password : "";

    const role = body.role;

    if (!name || name.length > 150) {
      return NextResponse.json(
        { message: "Please enter a valid employee name." },
        { status: 400 }
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 255) {
      return NextResponse.json(
        { message: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    if (password.length < 8) {
      return NextResponse.json(
        { message: "Password must be at least 8 characters." },
        { status: 400 }
      );
    }

    if (!validRoles.includes(role)) {
      return NextResponse.json(
        { message: "Please select a valid employee role." },
        { status: 400 }
      );
    }

    const [existingStaff, existingAdmin, existingCustomer] =
      await Promise.all([
        sql`
          SELECT id FROM public.staff_users
          WHERE LOWER(email) = ${email}
          LIMIT 1
        `,
        sql`
          SELECT id FROM public.admin_users
          WHERE LOWER(email) = ${email}
          LIMIT 1
        `,
        sql`
          SELECT id FROM public."user"
          WHERE LOWER(email) = ${email}
          LIMIT 1
        `,
      ]);

    if (
      existingStaff.length ||
      existingAdmin.length ||
      existingCustomer.length
    ) {
      return NextResponse.json(
        { message: "This email address is already in use." },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const created = await sql`
      INSERT INTO public.staff_users (
        name,
        email,
        password_hash,
        role
      )
      VALUES (
        ${name},
        ${email},
        ${passwordHash},
        ${role}
      )
      RETURNING id, name, email, role, is_active, created_at
    `;

    return NextResponse.json(
      {
        message: "Employee account created successfully.",
        staff: created[0],
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Staff POST error:", error);

    return NextResponse.json(
      { message: "Could not create employee account." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const admin = await requireAdmin();

    if (!admin) {
      return NextResponse.json(
        { message: "Unauthorized." },
        { status: 401 }
      );
    }

    const body = await request.json();

    const id = String(body.id ?? "");
    const name =
      typeof body.name === "string" ? body.name.trim() : "";
    const email =
      typeof body.email === "string"
        ? body.email.trim().toLowerCase()
        : "";
    const role = body.role;
    const isActive = body.is_active;
    const password =
      typeof body.password === "string" ? body.password : "";

    if (!/^[1-9]\d*$/.test(id)) {
      return NextResponse.json(
        { message: "Invalid employee ID." },
        { status: 400 }
      );
    }

    if (!name || name.length > 150) {
      return NextResponse.json(
        { message: "Please enter a valid employee name." },
        { status: 400 }
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 255) {
      return NextResponse.json(
        { message: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    if (!validRoles.includes(role)) {
      return NextResponse.json(
        { message: "Please select a valid employee role." },
        { status: 400 }
      );
    }

    if (typeof isActive !== "boolean") {
      return NextResponse.json(
        { message: "Invalid employee status." },
        { status: 400 }
      );
    }

    if (password && password.length < 8) {
      return NextResponse.json(
        { message: "New password must be at least 8 characters." },
        { status: 400 }
      );
    }

    const current = await sql`
      SELECT id
      FROM public.staff_users
      WHERE id = ${id}
      LIMIT 1
    `;

    if (!current.length) {
      return NextResponse.json(
        { message: "Employee not found." },
        { status: 404 }
      );
    }

    const [duplicateStaff, duplicateAdmin, duplicateCustomer] =
      await Promise.all([
        sql`
          SELECT id FROM public.staff_users
          WHERE LOWER(email) = ${email} AND id <> ${id}
          LIMIT 1
        `,
        sql`
          SELECT id FROM public.admin_users
          WHERE LOWER(email) = ${email}
          LIMIT 1
        `,
        sql`
          SELECT id FROM public."user"
          WHERE LOWER(email) = ${email}
          LIMIT 1
        `,
      ]);

    if (
      duplicateStaff.length ||
      duplicateAdmin.length ||
      duplicateCustomer.length
    ) {
      return NextResponse.json(
        { message: "This email address is already in use." },
        { status: 409 }
      );
    }

    let updated;

    if (password) {
      const passwordHash = await bcrypt.hash(password, 12);

      updated = await sql`
        UPDATE public.staff_users
        SET
          name = ${name},
          email = ${email},
          role = ${role},
          is_active = ${isActive},
          password_hash = ${passwordHash},
          updated_at = NOW()
        WHERE id = ${id}
        RETURNING id, name, email, role, is_active, created_at, updated_at
      `;
    } else {
      updated = await sql`
        UPDATE public.staff_users
        SET
          name = ${name},
          email = ${email},
          role = ${role},
          is_active = ${isActive},
          updated_at = NOW()
        WHERE id = ${id}
        RETURNING id, name, email, role, is_active, created_at, updated_at
      `;
    }

    return NextResponse.json({
      message: "Employee updated successfully.",
      staff: updated[0],
    });
  } catch (error) {
    console.error("Staff PATCH error:", error);

    return NextResponse.json(
      { message: "Could not update employee." },
      { status: 500 }
    );
  }
}
