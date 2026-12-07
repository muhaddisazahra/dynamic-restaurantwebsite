
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

const COOKIE_NAME = "saffron_staff_session";
const secret = process.env.AUTH_SECRET;

if (!secret) {
  throw new Error("AUTH_SECRET is missing from environment variables");
}

const secretKey = new TextEncoder().encode(secret);

export type StaffRole = "waiter" | "kitchen_staff";

export async function createStaffSession(staff: {
  id: number;
  email: string;
  name: string;
  role: StaffRole;
}) {
  const token = await new SignJWT({
    staffId: staff.id,
    email: staff.email,
    name: staff.name,
    role: staff.role,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("8h")
    .sign(secretKey);

  const cookieStore = await cookies();

  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 8,
  });
}

export async function getStaffSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;

  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, secretKey);

    if (
      typeof payload.staffId !== "number" ||
      typeof payload.email !== "string" ||
      typeof payload.name !== "string" ||
      (payload.role !== "waiter" && payload.role !== "kitchen_staff")
    ) {
      return null;
    }

    return {
      id: payload.staffId,
      email: payload.email,
      name: payload.name,
      role: payload.role as StaffRole,
    };
  } catch {
    return null;
  }
}

export async function clearStaffSession() {
  const cookieStore = await cookies();

  cookieStore.set(COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}
