
import { NextResponse } from "next/server";
import { clearAdminSession } from "@/lib/auth";
import { clearStaffSession } from "@/lib/staff-auth";

export async function POST() {
  await clearAdminSession();
  await clearStaffSession();

  return NextResponse.json({
    message: "Previous sessions cleared.",
  });
}
