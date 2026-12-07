
import { NextResponse } from "next/server";
import { sql } from "@/lib/neon";
import { getAdminSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

const validCategories = [
  "Starters",
  "Main Course",
  "Desserts",
  "Drinks",
];

async function isAdmin() {
  return await getAdminSession();
}

function validImageUrl(value: unknown): value is string {
  if (typeof value !== "string" || !value.trim()) return false;

  try {
    const url = new URL(value);
    return (
      url.protocol === "https:" &&
      url.hostname === "res.cloudinary.com"
    );
  } catch {
    return false;
  }
}

// Admins see all dishes. Customers see available dishes only.
export async function GET() {
  try {
    const admin = await isAdmin();

    const items = admin
      ? await sql`
          SELECT
            id, name, price, description, category,
            image_url, is_available
          FROM menu_items
          ORDER BY id DESC
        `
      : await sql`
          SELECT
            id, name, price, description, category,
            image_url, is_available
          FROM menu_items
          WHERE is_available = TRUE
          ORDER BY id DESC
        `;

    return NextResponse.json(items);
  } catch (error) {
    console.error("Menu GET error:", error);

    return NextResponse.json(
      { message: "Unable to load menu." },
      { status: 500 }
    );
  }
}

// Only authenticated admins can add menu items.
export async function POST(request: Request) {
  try {
    const admin = await isAdmin();

    if (!admin) {
      return NextResponse.json(
        { message: "Unauthorized. Admin login required." },
        { status: 401 }
      );
    }

    const body = await request.json();

    const name = typeof body.name === "string" ? body.name.trim() : "";
    const description =
      typeof body.description === "string"
        ? body.description.trim()
        : "";
    const category =
      typeof body.category === "string" ? body.category : "";
    const price = Number(body.price);
    const imageUrl = body.image_url ?? null;

    if (
      !name ||
      !description ||
      !validCategories.includes(category) ||
      !Number.isFinite(price) ||
      price <= 0 ||
      (imageUrl !== null && !validImageUrl(imageUrl))
    ) {
      return NextResponse.json(
        { message: "Please provide valid menu information and image URL." },
        { status: 400 }
      );
    }

    const result = await sql`
      INSERT INTO menu_items
        (name, price, description, category, image_url, is_available)
      VALUES
        (${name}, ${price}, ${description}, ${category}, ${imageUrl}, TRUE)
      RETURNING
        id, name, price, description, category,
        image_url, is_available
    `;

    return NextResponse.json(result[0], { status: 201 });
  } catch (error) {
    console.error("Menu POST error:", error);

    return NextResponse.json(
      { message: "Unable to add menu item." },
      { status: 500 }
    );
  }
}

// Only authenticated admins can edit menu items or availability.
export async function PATCH(request: Request) {
  try {
    const admin = await isAdmin();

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
        { message: "Invalid menu item ID." },
        { status: 400 }
      );
    }

    // Availability can be updated independently.
    if (typeof body.is_available === "boolean") {
      const result = await sql`
        UPDATE menu_items
        SET is_available = ${body.is_available}
        WHERE id = ${id}
        RETURNING
          id, name, price, description, category,
          image_url, is_available
      `;

      if (result.length === 0) {
        return NextResponse.json(
          { message: "Menu item not found." },
          { status: 404 }
        );
      }

      return NextResponse.json(result[0]);
    }

    const name = typeof body.name === "string" ? body.name.trim() : "";
    const description =
      typeof body.description === "string"
        ? body.description.trim()
        : "";
    const category =
      typeof body.category === "string" ? body.category : "";
    const price = Number(body.price);

    const imageUrl =
      body.image_url === undefined ? undefined : body.image_url;

    if (
      !name ||
      !description ||
      !validCategories.includes(category) ||
      !Number.isFinite(price) ||
      price <= 0 ||
      (imageUrl !== undefined &&
        imageUrl !== null &&
        !validImageUrl(imageUrl))
    ) {
      return NextResponse.json(
        { message: "Please provide valid menu information." },
        { status: 400 }
      );
    }

    const result = await sql`
      UPDATE menu_items
      SET
        name = ${name},
        price = ${price},
        description = ${description},
        category = ${category},
        image_url = COALESCE(${imageUrl ?? null}, image_url)
      WHERE id = ${id}
      RETURNING
        id, name, price, description, category,
        image_url, is_available
    `;

    if (result.length === 0) {
      return NextResponse.json(
        { message: "Menu item not found." },
        { status: 404 }
      );
    }

    return NextResponse.json(result[0]);
  } catch (error) {
    console.error("Menu PATCH error:", error);

    return NextResponse.json(
      { message: "Unable to update menu item." },
      { status: 500 }
    );
  }
}

// Only authenticated admins can delete menu items.
export async function DELETE(request: Request) {
  try {
    const admin = await isAdmin();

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
        { message: "Invalid menu item ID." },
        { status: 400 }
      );
    }

    const result = await sql`
      DELETE FROM menu_items
      WHERE id = ${id}
      RETURNING id
    `;

    if (result.length === 0) {
      return NextResponse.json(
        { message: "Menu item not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({ message: "Menu item deleted." });
  } catch (error) {
    console.error("Menu DELETE error:", error);

    return NextResponse.json(
      { message: "Unable to delete menu item." },
      { status: 500 }
    );
  }
}
