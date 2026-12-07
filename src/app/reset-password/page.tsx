
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export default function ResetPasswordPage() {
  const router = useRouter();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    const token = new URLSearchParams(window.location.search).get("token");

    if (!token) {
      setError("This reset link is invalid or expired. Please request a new one.");
      return;
    }

    setLoading(true);

    try {
      const result = await authClient.resetPassword({
        newPassword: password,
        token,
      });

      if (result.error) {
        setError(
          result.error.message || "Unable to reset password. Please try again."
        );
        return;
      }

      router.push("/login?passwordReset=success");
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
            Reset Password
          </h1>

          <p className="mt-3 text-sm leading-6 text-[#687267]">
            Create a new password for your account.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <div>
            <label className="mb-2 block text-sm font-semibold">
              New Password
            </label>

            <div className="flex rounded-xl border border-[#ddd5c6] bg-white focus-within:border-[#b77b52]">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={8}
                autoComplete="new-password"
                placeholder="Enter new password"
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

          <div>
            <label className="mb-2 block text-sm font-semibold">
              Confirm New Password
            </label>

            <div className="flex rounded-xl border border-[#ddd5c6] bg-white focus-within:border-[#b77b52]">
              <input
                type={showConfirmPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                minLength={8}
                autoComplete="new-password"
                placeholder="Confirm new password"
                className="min-w-0 flex-1 rounded-xl bg-transparent px-4 py-3 outline-none"
              />

              <button
                type="button"
                onClick={() =>
                  setShowConfirmPassword(!showConfirmPassword)
                }
                className="px-4 text-sm font-semibold text-[#b77b52]"
              >
                {showConfirmPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          {error && (
            <p className="rounded-xl bg-red-50 p-3 text-sm leading-6 text-red-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-[#314638] px-5 py-4 font-bold text-white transition hover:bg-[#b77b52] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Updating Password..." : "Reset Password"}
          </button>
        </form>
      </div>
    </main>
  );
}
