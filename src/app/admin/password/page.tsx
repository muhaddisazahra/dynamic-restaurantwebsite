
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminPasswordPage() {
  const router = useRouter();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPasswords, setShowPasswords] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setMessage("");

    if (newPassword !== confirmPassword) {
      setError("New password and confirmation do not match.");
      return;
    }

    if (newPassword.length < 10) {
      setError("New password must be at least 10 characters.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/admin/password", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          currentPassword,
          newPassword,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Password change failed.");
        return;
      }

      setMessage(data.message);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#111714] px-5 py-12 text-white">
      <div className="mx-auto max-w-lg rounded-3xl border border-white/10 bg-[#1b241f] p-7 md:p-9">
        <a
          href="/admin/dashboard"
          className="text-sm text-[#d6b77a] hover:underline"
        >
          ← Back to Dashboard
        </a>

        <h1 className="mt-8 text-3xl font-semibold">
          Change Password
        </h1>

        <p className="mt-3 text-sm leading-6 text-gray-400">
          Update your administrator login password. Use at least 10 characters.
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <div>
            <label className="mb-2 block text-sm text-gray-300">
              Current Password
            </label>
            <input
              type={showPasswords ? "text" : "password"}
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              required
              className="w-full rounded-xl border border-white/10 bg-[#111714] px-4 py-3 outline-none focus:border-[#d6b77a]"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-gray-300">
              New Password
            </label>
            <input
              type={showPasswords ? "text" : "password"}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              minLength={10}
              required
              className="w-full rounded-xl border border-white/10 bg-[#111714] px-4 py-3 outline-none focus:border-[#d6b77a]"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-gray-300">
              Confirm New Password
            </label>
            <input
              type={showPasswords ? "text" : "password"}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              minLength={10}
              required
              className="w-full rounded-xl border border-white/10 bg-[#111714] px-4 py-3 outline-none focus:border-[#d6b77a]"
            />
          </div>

          <label className="flex items-center gap-2 text-sm text-gray-400">
            <input
              type="checkbox"
              checked={showPasswords}
              onChange={(e) => setShowPasswords(e.target.checked)}
            />
            Show passwords
          </label>

          {error && (
            <p className="rounded-xl bg-red-500/10 p-3 text-sm text-red-400">
              {error}
            </p>
          )}

          {message && (
            <div className="rounded-xl bg-green-500/10 p-4 text-sm text-green-400">
              {message}
              <button
                type="button"
                onClick={() => router.replace("/admin/login")}
                className="mt-3 block font-semibold underline"
              >
                Go to Admin Login
              </button>
            </div>
          )}

          <button
            type="submit"
            disabled={loading || Boolean(message)}
            className="w-full rounded-xl bg-[#d6b77a] py-3 font-semibold text-[#172019] hover:bg-[#e8ca91] disabled:opacity-50"
          >
            {loading ? "Updating..." : "Update Password"}
          </button>
        </form>
      </div>
    </main>
  );
}
