
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";

export default function ReservePage() {
  const [form, setForm] = useState({
    customer_name: "",
    customer_phone: "",
    reservation_date: "",
    reservation_time: "",
    guests: "2",
    special_request: "",
  });

  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Local date for the calendar's minimum date.
  const today = new Date();
  const minDate = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");

  function handleChange(
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError("");
    setMessage("");
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setSubmitting(true);
    setMessage("");
    setError("");

    try {
      const selectedDate = new Date(
        `${form.reservation_date}T12:00:00`
      );

      // Sunday is closed.
      if (selectedDate.getDay() === 0) {
        throw new Error(
          "Sorry, the restaurant is closed on Sundays. Please select another date."
        );
      }

      // Reservation time must be within the existing booking window.
      if (
        form.reservation_time < "11:00" ||
        form.reservation_time > "22:30"
      ) {
        throw new Error(
          "Please select a time between 11:00 AM and 10:30 PM."
        );
      }

      // Existing API accepts 30-minute intervals.
      const selectedMinutes = Number(
        form.reservation_time.split(":")[1]
      );

      if (selectedMinutes % 30 !== 0) {
        throw new Error(
          "Please select a time in 30-minute intervals."
        );
      }

      const response = await fetch("/api/reservations", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to submit reservation."
        );
      }

      setMessage(data.message);

      setForm({
        customer_name: "",
        customer_phone: "",
        reservation_date: "",
        reservation_time: "",
        guests: "2",
        special_request: "",
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  const inputStyle =
    "w-full rounded-xl border border-[#ddd8cc] bg-white px-4 py-3.5 text-[#263d32] outline-none transition focus:border-[#b88756] focus:ring-2 focus:ring-[#b88756]/15";

  return (
    <main className="min-h-screen bg-[#f8f6f0] text-[#263d32]">
      <header className="sticky top-0 z-40 border-b border-[#e8e2d7] bg-[#f8f6f0]/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <Link href="/" className="text-2xl font-bold tracking-tight">
            Saffron <span className="text-[#b88756]">&</span> Sage.
          </Link>

          <nav className="flex items-center gap-5 text-sm font-medium">
            <Link href="/" className="transition hover:text-[#b88756]">
              Home
            </Link>
            <Link href="/menu" className="transition hover:text-[#b88756]">
              Menu
            </Link>
            <Link href="/cart" className="transition hover:text-[#b88756]">
              Cart
            </Link>
          </nav>
        </div>
      </header>

      <section className="bg-[#263d32] px-6 py-20 text-center text-white">
        <p className="mb-4 text-xs font-bold uppercase tracking-[0.35em] text-[#e3bd91]">
          An Evening to Remember
        </p>

        <h1 className="font-serif text-5xl font-bold md:text-7xl">
          Reserve a Table
        </h1>

        <p className="mx-auto mt-5 max-w-xl text-base leading-7 text-white/75">
          Join us for beautiful food, warm hospitality and memorable moments.
          We look forward to welcoming you.
        </p>

        <p className="mt-5 text-sm font-medium text-[#e3bd91]">
          Monday – Saturday · 11:00 AM – 11:00 PM
          <br />
          Sunday · Closed
        </p>
      </section>

      <section className="px-5 py-16">
        <div className="mx-auto max-w-3xl">
          <div className="mb-10 text-center">
            <p className="text-sm font-semibold uppercase tracking-[0.25em] text-[#b88756]">
              Your Experience Starts Here
            </p>

            <h2 className="mt-3 font-serif text-3xl font-bold md:text-4xl">
              Book Your Visit
            </h2>

            <p className="mt-3 text-sm text-[#77776e]">
              Pick your preferred date and time using the calendar and clock.
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="rounded-3xl border border-[#e8e2d7] bg-white p-6 shadow-[0_15px_50px_rgba(38,61,50,0.07)] md:p-10"
          >
            <div className="grid gap-6 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Full Name *
                </label>

                <input
                  name="customer_name"
                  value={form.customer_name}
                  onChange={handleChange}
                  placeholder="Enter your name"
                  maxLength={150}
                  required
                  className={inputStyle}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Phone Number *
                </label>

                <input
                  name="customer_phone"
                  type="tel"
                  value={form.customer_phone}
                  onChange={handleChange}
                  placeholder="03XX XXXXXXX"
                  maxLength={30}
                  required
                  className={inputStyle}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Reservation Date *
                </label>

                <input
                  name="reservation_date"
                  type="date"
                  value={form.reservation_date}
                  onChange={handleChange}
                  min={minDate}
                  required
                  className={inputStyle}
                />

                <p className="mt-2 text-xs text-[#85857b]">
                  Select a date from the calendar. Sundays are closed.
                </p>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Reservation Time *
                </label>

                <input
                  name="reservation_time"
                  type="time"
                  value={form.reservation_time}
                  onChange={handleChange}
                  min="11:00"
                  max="22:30"
                  step="1800"
                  required
                  className={inputStyle}
                />

                <p className="mt-2 text-xs text-[#85857b]">
                  Available from 11:00 AM to 10:30 PM.
                </p>
              </div>

              <div className="md:col-span-2">
                <label className="mb-2 block text-sm font-semibold">
                  Number of Guests *
                </label>

                <select
                  name="guests"
                  value={form.guests}
                  onChange={handleChange}
                  required
                  className={inputStyle}
                >
                  {Array.from({ length: 30 }, (_, i) => i + 1).map(
                    (number) => (
                      <option key={number} value={number}>
                        {number} {number === 1 ? "Guest" : "Guests"}
                      </option>
                    )
                  )}
                </select>
              </div>

              <div className="md:col-span-2">
                <label className="mb-2 block text-sm font-semibold">
                  Special Request
                </label>

                <textarea
                  name="special_request"
                  value={form.special_request}
                  onChange={handleChange}
                  placeholder="Any special occasion or request? (Optional)"
                  rows={4}
                  maxLength={1000}
                  className={inputStyle}
                />
              </div>
            </div>

            {message && (
              <div className="mt-6 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">
                {message}
              </div>
            )}

            {error && (
              <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="mt-8 w-full rounded-full bg-[#263d32] px-8 py-4 font-semibold text-white transition hover:bg-[#354f41] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? "Submitting..." : "Request a Reservation"}
            </button>

            <p className="mt-4 text-center text-xs text-[#85857b]">
              Your reservation request will be sent to our restaurant.
            </p>
          </form>
        </div>
      </section>

      <footer className="bg-[#263d32] px-6 py-8 text-center text-sm text-white/70">
        © {new Date().getFullYear()} Saffron & Sage. All rights reserved.
      </footer>
    </main>
  );
}
