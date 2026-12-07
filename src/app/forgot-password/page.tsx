
"use client";

import { useState } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setLoading(true);
    setMessage("");
    setError("");

    try {
      const result = await authClient.requestPasswordReset({
        email: email.trim(),
        redirectTo: `${window.location.origin}/reset-password`,
      });

      if (result.error) {
        setError(
          result.error.message || "Unable to process your request."
        );
        return;
      }

      setMessage(
        "Your request has been received. For local testing, check your VS Code Terminal for the password reset link."
      );
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f8f5ed] px-5 py-12 text-[#29382d]">
      <div className="w-full max-w-md rounded-3xl border border-[#e2dacb] bg-[#faf8f2] p-8 shadow-lg sm:p-10">
        <Link
          href="/login"
          className="text-sm font-semibold text-[#b77b52] hover:underline"
        >
          ← Back to Sign In
        </Link>

        <div className="mt-8 text-center">
          <p className="font-serif text-lg font-bold text-[#b77b52]">
            Saffron & Sage
          </p>

          <h1 className="mt-3 font-serif text-3xl font-bold">
            Forgot Password?
          </h1>

          <p className="mt-3 text-sm leading-6 text-[#687267]">
            Enter the email address associated with your account.
            We'll help you reset your password.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <div>
            <label className="mb-2 block text-sm font-semibold">
              Email Address
            </label>

            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
              placeholder="Enter your registered email"
              className="w-full rounded-xl border border-[#ddd5c6] bg-white px-4 py-3 outline-none focus:border-[#b77b52]"
            />
          </div>

          {message && (
            <p className="rounded-xl bg-green-50 p-3 text-sm leading-6 text-green-800">
              {message}
            </p>
          )}

          {error && (
            <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-[#314638] px-5 py-4 font-bold text-white transition hover:bg-[#b77b52] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Please Wait..." : "Continue"}
          </button>
        </form>

        <p className="mt-7 text-center text-sm text-[#687267]">
          Remember your password?{" "}
          <Link
            href="/login"
            className="font-bold text-[#b77b52] hover:underline"
          >
            Sign In
          </Link>
        </p>
      </div>
    </main>
  );
}
