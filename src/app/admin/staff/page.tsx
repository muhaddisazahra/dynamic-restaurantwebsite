
"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type Staff = {
  id: number;
  name: string;
  email: string;
  role: "waiter" | "kitchen_staff";
  is_active: boolean;
  created_at: string;
};

const emptyForm = {
  name: "",
  email: "",
  password: "",
  role: "waiter" as "waiter" | "kitchen_staff",
};

export default function AdminStaffPage() {
  const router = useRouter();

  const [staff, setStaff] = useState<Staff[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadStaff = useCallback(async () => {
    try {
      const response = await fetch("/api/admin/staff", {
        cache: "no-store",
      });

      const data = await response.json();

      if (response.status === 401) {
        router.replace("/login");
        return;
      }

      if (!response.ok) {
        throw new Error(data.message || "Could not load employees.");
      }

      setStaff(data.staff || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not load employees."
      );
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    loadStaff();
  }, [loadStaff]);

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
  }

  function startEditing(employee: Staff) {
    setEditingId(employee.id);

    setForm({
      name: employee.name,
      email: employee.email,
      password: "",
      role: employee.role,
    });

    setError("");
    setMessage("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setSaving(true);
    setError("");
    setMessage("");

    try {
      const editingEmployee = staff.find(
        (employee) => employee.id === editingId
      );

      const response = await fetch("/api/admin/staff", {
        method: editingId ? "PATCH" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(
          editingId
            ? {
                id: editingId,
                name: form.name,
                email: form.email,
                password: form.password,
                role: form.role,
                is_active: editingEmployee?.is_active ?? true,
              }
            : form
        ),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not save employee.");
      }

      setMessage(data.message);
      resetForm();
      await loadStaff();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not save employee."
      );
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(employee: Staff) {
    const nextStatus = !employee.is_active;

    const confirmed = window.confirm(
      nextStatus
        ? `Activate ${employee.name}'s account?`
        : `Deactivate ${employee.name}'s account? They will no longer be able to sign in.`
    );

    if (!confirmed) return;

    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/admin/staff", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: employee.id,
          name: employee.name,
          email: employee.email,
          role: employee.role,
          is_active: nextStatus,
          password: "",
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not update employee.");
      }

      setMessage(data.message);
      await loadStaff();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not update employee."
      );
    }
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#111714] text-white">
        Loading employee management...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#111714] px-4 py-8 text-white md:px-8">
      <div className="mx-auto max-w-5xl">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-7">
          <div>
            <p className="text-xs uppercase tracking-[0.35em] text-[#d6b77a]">
              Saffron & Sage
            </p>
            <h1 className="mt-3 text-3xl font-semibold">
              Employee Management
            </h1>
            <p className="mt-2 text-sm text-gray-400">
              Create and manage your restaurant employees.
            </p>
          </div>

          <button
            type="button"
            onClick={() => router.push("/admin/dashboard")}
            className="rounded-xl border border-white/15 px-5 py-3 text-sm hover:bg-white/10"
          >
            Back to Dashboard
          </button>
        </header>

        <section className="mt-8 rounded-2xl border border-white/10 bg-[#1b241f] p-6 md:p-8">
          <p className="text-xs uppercase tracking-[0.25em] text-[#d6b77a]">
            Employee Account
          </p>

          <h2 className="mt-2 text-2xl font-semibold">
            {editingId ? "Edit Employee" : "Add New Employee"}
          </h2>

          <p className="mt-2 text-sm text-gray-400">
            {editingId
              ? "Update employee details. Leave the password empty to keep the current password."
              : "Create a secure account for your restaurant staff."}
          </p>

          <form onSubmit={handleSubmit} className="mt-6 grid gap-5 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm text-gray-300">
                Full Name
              </label>
              <input
                value={form.name}
                onChange={(event) =>
                  setForm({ ...form, name: event.target.value })
                }
                required
                maxLength={150}
                placeholder="Employee name"
                className="w-full rounded-xl border border-white/10 bg-[#111714] px-4 py-3 outline-none focus:border-[#d6b77a]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-gray-300">
                Email Address
              </label>
              <input
                type="email"
                value={form.email}
                onChange={(event) =>
                  setForm({ ...form, email: event.target.value })
                }
                required
                maxLength={255}
                placeholder="employee@example.com"
                className="w-full rounded-xl border border-white/10 bg-[#111714] px-4 py-3 outline-none focus:border-[#d6b77a]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-gray-300">
                {editingId ? "New Password (Optional)" : "Password"}
              </label>
              <input
                type="password"
                value={form.password}
                onChange={(event) =>
                  setForm({ ...form, password: event.target.value })
                }
                required={!editingId}
                minLength={editingId ? undefined : 8}
                placeholder={
                  editingId ? "Leave empty to keep current password" : "At least 8 characters"
                }
                className="w-full rounded-xl border border-white/10 bg-[#111714] px-4 py-3 outline-none focus:border-[#d6b77a]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-gray-300">
                Employee Role
              </label>
              <select
                value={form.role}
                onChange={(event) =>
                  setForm({
                    ...form,
                    role: event.target.value as "waiter" | "kitchen_staff",
                  })
                }
                className="w-full rounded-xl border border-white/10 bg-[#111714] px-4 py-3 outline-none focus:border-[#d6b77a]"
              >
                <option value="waiter">Waiter</option>
                <option value="kitchen_staff">Kitchen Staff</option>
              </select>
            </div>

            <div className="flex flex-wrap gap-3 md:col-span-2">
              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-[#d6b77a] px-7 py-3 font-semibold text-[#172019] hover:bg-[#e8ca91] disabled:opacity-50"
              >
                {saving
                  ? "Saving..."
                  : editingId
                    ? "Update Employee"
                    : "Create Employee"}
              </button>

              {editingId !== null && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded-xl border border-white/20 px-6 py-3 hover:bg-white/10"
                >
                  Cancel Edit
                </button>
              )}
            </div>
          </form>

          {message && (
            <p className="mt-5 rounded-xl bg-green-500/10 p-4 text-sm text-green-400">
              {message}
            </p>
          )}

          {error && (
            <p className="mt-5 rounded-xl bg-red-500/10 p-4 text-sm text-red-400">
              {error}
            </p>
          )}
        </section>

        <section className="mt-10">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-[0.25em] text-[#d6b77a]">
                Your Team
              </p>
              <h2 className="mt-2 text-2xl font-semibold">
                Employees
              </h2>
            </div>
            <p className="text-sm text-gray-400">
              {staff.length} employee accounts
            </p>
          </div>

          {staff.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-[#1b241f] p-10 text-center text-gray-400">
              No employees yet. Create your first employee account above.
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {staff.map((employee) => (
                <article
                  key={employee.id}
                  className="rounded-2xl border border-white/10 bg-[#1b241f] p-6"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-semibold">
                        {employee.name}
                      </h3>
                      <p className="mt-1 break-all text-sm text-gray-400">
                        {employee.email}
                      </p>
                    </div>

                    <span
                      className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                        employee.is_active
                          ? "border-green-500/30 bg-green-500/10 text-green-400"
                          : "border-red-500/30 bg-red-500/10 text-red-400"
                      }`}
                    >
                      {employee.is_active ? "Active" : "Inactive"}
                    </span>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-[#d6b77a]/10 px-3 py-1 text-xs capitalize text-[#d6b77a]">
                      {employee.role === "kitchen_staff" ? "Kitchen Staff" : "Waiter"}
                    </span>
                    <span className="text-xs text-gray-500">
                      Joined{" "}
                      {new Date(employee.created_at).toLocaleDateString("en-PK")}
                    </span>
                  </div>

                  <div className="mt-6 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => startEditing(employee)}
                      className="rounded-lg border border-white/20 px-4 py-2 text-sm hover:bg-white/10"
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleActive(employee)}
                      className={`rounded-lg border px-4 py-2 text-sm ${
                        employee.is_active
                          ? "border-red-400/30 text-red-400 hover:bg-red-400/10"
                          : "border-green-400/30 text-green-400 hover:bg-green-400/10"
                      }`}
                    >
                      {employee.is_active ? "Deactivate" : "Activate"}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
