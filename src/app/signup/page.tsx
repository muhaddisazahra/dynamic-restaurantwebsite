
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export default function SignupPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSignup(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    setLoading(true);

    try {
      const result = await authClient.signUp.email({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
      });

      if (result.error) {
        setError(result.error.message || "Unable to create account.");
        return;
      }

      // LINK PREVIOUS GUEST ORDERS TO THE NEW ACCOUNT
      try {
        await fetch("/api/orders/claim", {
          method: "POST",
          credentials: "same-origin",
        });
      } catch (claimError) {
        console.error("Guest order linking failed:", claimError);
      }

      router.replace("/");
      router.refresh();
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
          href="/"
          className="text-sm font-semibold text-[#b77b52] hover:underline"
        >
          ← Back to Home
        </Link>

        <div className="mt-8 text-center">
          <p className="font-serif text-lg font-bold text-[#b77b52]">
            Saffron & Sage
          </p>

          <h1 className="mt-3 font-serif text-3xl font-bold">
            Create Your Account
          </h1>

          <p className="mt-3 text-sm text-[#687267]">
            Join us and enjoy a better ordering experience.
          </p>
        </div>

        <form onSubmit={handleSignup} className="mt-8 space-y-5">
          <div>
            <label className="mb-2 block text-sm font-semibold">
              Full Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              autoComplete="name"
              placeholder="Enter your full name"
              className="w-full rounded-xl border border-[#ddd5c6] bg-white px-4 py-3 outline-none focus:border-[#b77b52]"
            />
          </div>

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
              placeholder="Enter your email"
              className="w-full rounded-xl border border-[#ddd5c6] bg-white px-4 py-3 outline-none focus:border-[#b77b52]"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold">
              Password
            </label>

            <div className="flex rounded-xl border border-[#ddd5c6] bg-white focus-within:border-[#b77b52]">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={8}
                autoComplete="new-password"
                placeholder="At least 8 characters"
                className="min-w-0 flex-1 rounded-xl bg-transparent px-4 py-3 outline-none"
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="px-4 text-sm font-semibold text-[#b77b52]"
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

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
            {loading ? "Creating Account..." : "Create Account"}
          </button>
        </form>

        <p className="mt-7 text-center text-sm text-[#687267]">
          Already have an account?{" "}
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
