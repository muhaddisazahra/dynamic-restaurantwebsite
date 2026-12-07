
import { NextResponse } from "next/server";
import { sql } from "@/lib/neon";
import { auth } from "@/lib/better-auth";
import { createHash } from "crypto";
import { cookies, headers } from "next/headers";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const CLAIM_COOKIE = "saffron_guest_order_claims";

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export async function POST() {
  try {
    // VERIFY CUSTOMER SESSION
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user?.id) {
      return NextResponse.json(
        { message: "Please sign in to claim your guest orders." },
        { status: 401 }
      );
    }

    // READ HTTP-ONLY GUEST CLAIM COOKIE
    const cookieStore = await cookies();
    const cookieValue = cookieStore.get(CLAIM_COOKIE)?.value;

    if (!cookieValue) {
      return NextResponse.json({
        message: "No guest orders found to claim.",
        claimed: 0,
      });
    }

    let tokens: string[];

    try {
      const parsed = JSON.parse(cookieValue);

      if (!Array.isArray(parsed)) {
        throw new Error("Invalid claim cookie.");
      }

      tokens = parsed.filter(
        (token): token is string =>
          typeof token === "string" &&
          /^[a-f0-9]{64}$/.test(token)
      );
    } catch {
      return NextResponse.json(
        { message: "Invalid guest order verification data." },
        { status: 400 }
      );
    }

    if (tokens.length === 0) {
      cookieStore.set(CLAIM_COOKIE, "", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 0,
      });

      return NextResponse.json({
        message: "No guest orders found to claim.",
        claimed: 0,
      });
    }

    // CLAIM EACH ORDER ONCE
    let claimed = 0;

    for (const token of tokens) {
      const tokenHash = hashToken(token);

      const result = await sql`
        UPDATE public.orders
        SET
          customer_id = ${session.user.id},
          guest_claim_token_hash = NULL
        WHERE guest_claim_token_hash = ${tokenHash}
          AND customer_id IS NULL
        RETURNING id
      `;

      claimed += result.length;
    }

    // CLEAR COOKIE AFTER SUCCESSFUL PROCESSING
    cookieStore.set(CLAIM_COOKIE, "", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 0,
    });

    return NextResponse.json({
      message:
        claimed > 0
          ? "Your guest orders have been linked to your account."
          : "No unclaimed guest orders were found.",
      claimed,
    });
  } catch (error) {
    console.error("Guest order claim error:", error);

    return NextResponse.json(
      {
        message: "Unable to link your guest orders. Please try again.",
      },
      { status: 500 }
    );
  }
}
