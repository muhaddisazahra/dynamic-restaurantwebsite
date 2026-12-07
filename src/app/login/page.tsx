
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setLoading(true);
    setError("");

    const cleanEmail = email.trim().toLowerCase();

    try {
      // 1. TRY ADMIN LOGIN
      const adminResponse = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: cleanEmail,
          password,
        }),
      });

      if (adminResponse.ok) {
        router.replace("/admin/dashboard");
        router.refresh();
        return;
      }

      const adminData = await adminResponse.json();

      if (adminResponse.status >= 500) {
        throw new Error(adminData.message || "Sign in failed.");
      }

      // 2. TRY EMPLOYEE LOGIN
      const staffResponse = await fetch("/api/staff/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: cleanEmail,
          password,
        }),
      });

      if (staffResponse.ok) {
        const staffData = await staffResponse.json();

        router.replace(staffData.redirectTo);
        router.refresh();
        return;
      }

      const staffData = await staffResponse.json();

      if (staffResponse.status === 403) {
        throw new Error(staffData.message);
      }

      if (staffResponse.status >= 500) {
        throw new Error(staffData.message || "Sign in failed.");
      }

      // 3. PREPARE CUSTOMER LOGIN
      const clearResponse = await fetch("/api/staff/logout", {
        method: "POST",
      });

      if (!clearResponse.ok) {
        throw new Error("Could not prepare your sign-in. Please try again.");
      }

      // 4. CUSTOMER LOGIN THROUGH BETTER AUTH
      const result = await authClient.signIn.email({
        email: cleanEmail,
        password,
      });

      if (result.error) {
        throw new Error(
          result.error.message || "Invalid email or password."
        );
      }

      // 5. LINK PREVIOUS GUEST ORDERS
      try {
        const claimResponse = await fetch("/api/orders/claim", {
          method: "POST",
          credentials: "same-origin",
        });

        if (!claimResponse.ok) {
          console.error(
            "Guest order linking could not be completed:",
            await claimResponse.text()
          );
        }
      } catch (claimError) {
        console.error("Guest order linking failed:", claimError);
      }

      router.replace("/");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to sign in. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#111714] px-4 py-12 text-white">
      <div className="w-full max-w-md rounded-3xl border border-white/10 bg-[#1b241f] p-7 shadow-2xl sm:p-9">
        <Link
          href="/"
          className="text-xs uppercase tracking-[0.35em] text-[#d6b77a]"
        >
          Saffron & Sage
        </Link>

        <h1 className="mt-8 text-3xl font-semibold">
          Welcome Back
        </h1>

        <p className="mt-2 text-sm leading-6 text-gray-400">
          Sign in to continue to your account.
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <div>
            <label className="mb-2 block text-sm text-gray-300">
              Email Address
            </label>

            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              autoComplete="username"
              placeholder="Enter your email"
              className="w-full rounded-xl border border-white/10 bg-[#111714] px-4 py-3 outline-none transition focus:border-[#d6b77a]"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-gray-300">
              Password
            </label>

            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
                autoComplete="current-password"
                placeholder="Enter your password"
                className="w-full rounded-xl border border-white/10 bg-[#111714] px-4 py-3 pr-20 outline-none transition focus:border-[#d6b77a]"
              />

              <button
                type="button"
                onClick={() => setShowPassword((previous) => !previous)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-[#d6b77a]"
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          <div className="flex justify-end">
            <Link
              href="/forgot-password"
              className="text-sm text-[#d6b77a] hover:underline"
            >
              Forgot Password?
            </Link>
          </div>

          {error && (
            <p className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-[#d6b77a] px-5 py-3.5 font-semibold text-[#172019] transition hover:bg-[#e8ca91] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Signing In..." : "Sign In"}
          </button>
        </form>

        <p className="mt-7 text-center text-sm text-gray-400">
          Don&apos;t have a customer account?{" "}
          <Link
            href="/signup"
            className="font-medium text-[#d6b77a] hover:underline"
          >
            Sign Up
          </Link>
        </p>

        <p className="mt-6 border-t border-white/10 pt-5 text-center text-xs leading-5 text-gray-500">
          Employee accounts are created and managed by the restaurant Admin.
        </p>
      </div>
    </main>
  );
}
