
import { NextResponse } from "next/server";
import { sql } from "@/lib/neon";

export const runtime = "nodejs";

const TIME_ZONE = "Asia/Karachi";

function getPakistanDateTime() {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date());

  const get = (type: string) =>
    parts.find((part) => part.type === type)?.value ?? "";

  return {
    date: `${get("year")}-${get("month")}-${get("day")}`,
    time: `${get("hour")}:${get("minute")}`,
  };
}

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
      typeof customer_name !== "string" ||
      !customer_name.trim() ||
      typeof customer_phone !== "string" ||
      !customer_phone.trim() ||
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

    // Validate date format and actual calendar date.
    if (
      typeof reservation_date !== "string" ||
      !/^\d{4}-\d{2}-\d{2}$/.test(reservation_date)
    ) {
      return NextResponse.json(
        { message: "Please select a valid reservation date." },
        { status: 400 }
      );
    }

    const date = new Date(`${reservation_date}T00:00:00.000Z`);

    if (
      Number.isNaN(date.getTime()) ||
      date.toISOString().slice(0, 10) !== reservation_date
    ) {
      return NextResponse.json(
        { message: "Please select a valid reservation date." },
        { status: 400 }
      );
    }

    const pakistanNow = getPakistanDateTime();

    if (reservation_date < pakistanNow.date) {
      return NextResponse.json(
        { message: "Reservation date cannot be in the past." },
        { status: 400 }
      );
    }

    // Sunday is closed.
    if (date.getUTCDay() === 0) {
      return NextResponse.json(
        { message: "Restaurant is closed on Sundays." },
        { status: 400 }
      );
    }

    // Validate reservation time.
    if (
      typeof reservation_time !== "string" ||
      !/^([01]\d|2[0-3]):[0-5]\d$/.test(reservation_time)
    ) {
      return NextResponse.json(
        { message: "Please select a valid reservation time." },
        { status: 400 }
      );
    }

    // Restaurant hours: 11:00 AM to 11:00 PM.
    // Last reservation slot is 10:30 PM.
    const [hours, minutes] = reservation_time.split(":").map(Number);
    const totalMinutes = hours * 60 + minutes;

    if (
      totalMinutes < 11 * 60 ||
      totalMinutes > 22 * 60 + 30 ||
      minutes % 30 !== 0
    ) {
      return NextResponse.json(
        {
          message:
            "Reservations are available Monday to Saturday, from 11:00 AM to 10:30 PM.",
        },
        { status: 400 }
      );
    }

    // Prevent selecting a time that has already passed today.
    if (
      reservation_date === pakistanNow.date &&
      reservation_time <= pakistanNow.time
    ) {
      return NextResponse.json(
        {
          message: "Please select a future reservation time.",
        },
        { status: 400 }
      );
    }

    const name = customer_name.trim();
    const phone = customer_phone.trim();

    const specialRequest =
      typeof special_request === "string"
        ? special_request.trim()
        : "";

    if (
      name.length > 150 ||
      phone.length > 30 ||
      specialRequest.length > 1000
    ) {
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
