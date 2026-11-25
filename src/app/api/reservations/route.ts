
import { NextResponse } from "next/server";
import { sql } from "@/lib/neon";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const {
      customer_name,
      customer_phone,
      reservation_date,
      reservation_time,
      guests,
      special_request,
    } = body;

    if (
      !customer_name?.trim() ||
      !customer_phone?.trim() ||
      !reservation_date ||
      !reservation_time ||
      !guests
    ) {
      return NextResponse.json(
        { message: "Please complete all required fields." },
        { status: 400 }
      );
    }

    const guestCount = Number(guests);

    if (
      !Number.isInteger(guestCount) ||
      guestCount < 1 ||
      guestCount > 30
    ) {
      return NextResponse.json(
        { message: "Guest count must be between 1 and 30." },
        { status: 400 }
      );
    }

    const date = new Date(`${reservation_date}T00:00:00`);

    if (
      Number.isNaN(date.getTime()) ||
      date.toISOString().slice(0, 10) !== reservation_date
    ) {
      return NextResponse.json(
        { message: "Please select a valid reservation date." },
        { status: 400 }
      );
    }

    if (reservation_date < new Date().toISOString().slice(0, 10)) {
      return NextResponse.json(
        { message: "Reservation date cannot be in the past." },
        { status: 400 }
      );
    }

    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(reservation_time)) {
      return NextResponse.json(
        { message: "Please select a valid reservation time." },
        { status: 400 }
      );
    }

    const name = customer_name.trim();
    const phone = customer_phone.trim();
    const specialRequest =
      typeof special_request === "string"
        ? special_request.trim()
        : "";

    if (name.length > 150 || phone.length > 30 || specialRequest.length > 1000) {
      return NextResponse.json(
        { message: "One or more fields exceed the allowed length." },
        { status: 400 }
      );
    }

    await sql`
      INSERT INTO public.reservations (
        customer_name,
        customer_phone,
        reservation_date,
        reservation_time,
        guests,
        special_request
      )
      VALUES (
        ${name},
        ${phone},
        ${reservation_date},
        ${reservation_time},
        ${guestCount},
        ${specialRequest || null}
      )
    `;

    return NextResponse.json(
      {
        message: "Your reservation request has been submitted successfully.",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Reservation submission error:", error);

    return NextResponse.json(
      { message: "Unable to submit reservation. Please try again." },
      { status: 500 }
    );
  }
}
