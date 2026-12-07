
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export default function AccountPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showPasswords, setShowPasswords] = useState(false);
  const [loading, setLoading] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function handlePasswordChange(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setError("");
    setMessage("");

    if (newPassword.length < 8) {
      setError("New password must be at least 8 characters.");
      return;
    }

    setLoading(true);

    try {
      const result = await authClient.changePassword({
        currentPassword,
        newPassword,
        revokeOtherSessions: true,
      });

      if (result.error) {
        setError(result.error.message || "Password change failed.");
        return;
      }

      setMessage("Your password has been changed successfully.");
      setCurrentPassword("");
      setNewPassword("");
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleSignOut() {
    setSigningOut(true);

    try {
      await authClient.signOut();
      router.replace("/login");
      router.refresh();
    } catch {
      setError("Unable to sign out. Please try again.");
      setSigningOut(false);
    }
  }

  if (isPending) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f8f5ed] text-[#314638]">
        Loading your account...
      </main>
    );
  }

  if (!session?.user) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#f8f5ed] px-5 text-[#314638]">
        <h1 className="font-serif text-3xl font-bold">Sign In Required</h1>
        <p>Please sign in to view your account.</p>
        <Link
          href="/login"
          className="rounded-xl bg-[#314638] px-6 py-3 font-semibold text-white"
        >
          Sign In
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f8f5ed] px-5 py-12 text-[#29382d]">
      <div className="mx-auto max-w-2xl">
        <Link
          href="/"
          className="text-sm font-semibold text-[#b77b52] hover:underline"
        >
          ← Back to Home
        </Link>

        <div className="mt-7 rounded-3xl border border-[#e2dacb] bg-[#faf8f2] p-7 shadow-lg sm:p-10">
          <p className="font-serif text-lg font-bold text-[#b77b52]">
            Saffron & Sage
          </p>

          <h1 className="mt-2 font-serif text-3xl font-bold">
            My Account
          </h1>

          <div className="mt-7 rounded-2xl bg-[#f1ede3] p-5">
            <h2 className="font-semibold">Account Information</h2>

            <p className="mt-4 text-sm text-[#687267]">Name</p>
            <p className="font-semibold">{session.user.name || "Customer"}</p>

            <p className="mt-4 text-sm text-[#687267]">Email Address</p>
            <p className="font-semibold">{session.user.email}</p>
          </div>

          <div className="mt-9">
            <h2 className="font-serif text-2xl font-bold">
              Change Password
            </h2>

            <p className="mt-2 text-sm text-[#687267]">
              Update your account password whenever needed.
            </p>

            <form onSubmit={handlePasswordChange} className="mt-5 space-y-4">
              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Current Password
                </label>
                <input
                  type={showPasswords ? "text" : "password"}
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                  className="w-full rounded-xl border border-[#ddd5c6] bg-white px-4 py-3 outline-none focus:border-[#b77b52]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  New Password
                </label>
                <input
                  type={showPasswords ? "text" : "password"}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                  minLength={8}
                  autoComplete="new-password"
                  className="w-full rounded-xl border border-[#ddd5c6] bg-white px-4 py-3 outline-none focus:border-[#b77b52]"
                />
              </div>

              <label className="flex items-center gap-2 text-sm text-[#687267]">
                <input
                  type="checkbox"
                  checked={showPasswords}
                  onChange={(e) => setShowPasswords(e.target.checked)}
                />
                Show passwords
              </label>

              {error && (
                <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
                  {error}
                </p>
              )}

              {message && (
                <p className="rounded-xl bg-green-50 p-3 text-sm text-green-800">
                  {message}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-[#314638] px-5 py-3 font-bold text-white transition hover:bg-[#b77b52] disabled:opacity-60"
              >
                {loading ? "Updating..." : "Update Password"}
              </button>
            </form>
          </div>

          <div className="mt-9 border-t border-[#e2dacb] pt-6">
            <button
              type="button"
              onClick={handleSignOut}
              disabled={signingOut}
              className="w-full rounded-xl border border-red-200 px-5 py-3 font-semibold text-red-700 transition hover:bg-red-50 disabled:opacity-60"
            >
              {signingOut ? "Signing Out..." : "Sign Out"}
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
