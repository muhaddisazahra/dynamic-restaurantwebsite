
"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type StaffRole = "waiter" | "kitchen_staff";

type OrderItem = {
  id: number | string;
  item_name: string;
  quantity: number;
};

type Order = {
  id: number | string;
  order_number: string;
  customer_name?: string;
  customer_phone?: string;
  delivery_address?: string | null;
  order_type: string;
  instructions: string | null;
  subtotal?: number | string;
  delivery_fee?: number | string;
  total_amount?: number | string;
  status: string;
  payment_method?: string;
  created_at: string;
  items: OrderItem[];
};

type Staff = {
  name: string;
  email: string;
  role: StaffRole;
};

export default function StaffOrdersDashboard({
  role,
}: {
  role: StaffRole;
}) {
  const router = useRouter();

  const [staff, setStaff] = useState<Staff | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadOrders = useCallback(async () => {
    setRefreshing(true);
    setError("");

    try {
      const response = await fetch("/api/staff/orders", {
        cache: "no-store",
      });

      const data = await response.json();

      if (response.status === 401) {
        router.replace("/login");
        return;
      }

      if (!response.ok) {
        throw new Error(data.message || "Could not load orders.");
      }

      setOrders(data.orders || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not load orders."
      );
    } finally {
      setRefreshing(false);
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    let active = true;

    async function initialize() {
      try {
        const response = await fetch("/api/staff/me", {
          cache: "no-store",
        });

        if (!response.ok) {
          router.replace("/login");
          return;
        }

        const data = await response.json();

        if (!active) return;

        if (data.staff.role !== role) {
          router.replace(
            data.staff.role === "waiter"
              ? "/waiter/dashboard"
              : "/kitchen/dashboard"
          );
          return;
        }

        setStaff(data.staff);

        const ordersResponse = await fetch("/api/staff/orders", {
          cache: "no-store",
        });

        const ordersData = await ordersResponse.json();

        if (!ordersResponse.ok) {
          throw new Error(ordersData.message || "Could not load orders.");
        }

        if (active) {
          setOrders(ordersData.orders || []);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Could not load dashboard."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    initialize();

    return () => {
      active = false;
    };
  }, [role, router]);

  async function updateStatus(order: Order, status: string) {
    const id = String(order.id);

    setUpdatingId(id);
    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/staff/orders", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id,
          status,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not update order.");
      }

      setOrders((previous) =>
        previous.map((item) =>
          String(item.id) === id
            ? { ...item, status: data.order.status }
            : item
        )
      );

      setMessage(
        `Order ${data.order.order_number} updated to ${status}.`
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not update order."
      );
    } finally {
      setUpdatingId(null);
    }
  }

  async function logout() {
    await fetch("/api/staff/logout", { method: "POST" });
    router.replace("/login");
    router.refresh();
  }

  const title = role === "waiter" ? "Waiter Dashboard" : "Kitchen Dashboard";

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#111714] text-white">
        Loading your dashboard...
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
            <h1 className="mt-3 text-3xl font-semibold">{title}</h1>
            <p className="mt-2 text-sm text-gray-400">
              Signed in as {staff?.name || "Employee"}
            </p>
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={loadOrders}
              disabled={refreshing}
              className="rounded-xl border border-[#d6b77a]/40 px-4 py-3 text-sm text-[#d6b77a] hover:bg-[#d6b77a]/10 disabled:opacity-50"
            >
              {refreshing ? "Refreshing..." : "Refresh Orders"}
            </button>

            <button
              type="button"
              onClick={logout}
              className="rounded-xl bg-[#d6b77a] px-5 py-3 text-sm font-semibold text-[#172019] hover:bg-[#e8ca91]"
            >
              Sign Out
            </button>
          </div>
        </header>

        <section className="mt-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-white/10 bg-[#1b241f] p-5">
            <p className="text-sm text-gray-400">Orders Loaded</p>
            <p className="mt-2 text-3xl font-semibold text-[#d6b77a]">
              {orders.length}
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#1b241f] p-5">
            <p className="text-sm text-gray-400">Pending Orders</p>
            <p className="mt-2 text-3xl font-semibold text-yellow-400">
              {orders.filter((order) => order.status === "pending").length}
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#1b241f] p-5">
            <p className="text-sm text-gray-400">
              {role === "waiter" ? "Ready Orders" : "Preparing Orders"}
            </p>
            <p className="mt-2 text-3xl font-semibold text-green-400">
              {orders.filter((order) =>
                role === "waiter"
                  ? order.status === "ready"
                  : order.status === "preparing"
              ).length}
            </p>
          </div>
        </section>

        {message && (
          <p className="mt-6 rounded-xl bg-green-500/10 p-4 text-sm text-green-400">
            {message}
          </p>
        )}

        {error && (
          <p className="mt-6 rounded-xl bg-red-500/10 p-4 text-sm text-red-400">
            {error}
          </p>
        )}

        <section className="mt-10">
          <h2 className="mb-5 text-2xl font-semibold">Customer Orders</h2>

          {orders.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-[#1b241f] p-10 text-center">
              <p className="text-lg font-medium">No orders available</p>
              <p className="mt-2 text-sm text-gray-400">
                New customer orders will appear here.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {orders.map((order) => (
                <article
                  key={order.id}
                  className="overflow-hidden rounded-2xl border border-white/10 bg-[#1b241f]"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 p-5">
                    <div>
                      <p className="text-xs uppercase tracking-wider text-[#d6b77a]">
                        Order Number
                      </p>
                      <h3 className="mt-2 text-xl font-semibold">
                        {order.order_number}
                      </h3>
                      <p className="mt-2 text-xs text-gray-500">
                        {new Date(order.created_at).toLocaleString("en-PK", {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs capitalize text-gray-200">
                        {order.status}
                      </span>
                      <span className="rounded-full bg-[#d6b77a]/10 px-3 py-1 text-xs capitalize text-[#d6b77a]">
                        {order.order_type}
                      </span>
                    </div>
                  </div>

                  <div className="grid gap-6 p-5 md:grid-cols-2">
                    <div>
                      <h4 className="mb-3 text-sm font-semibold text-[#d6b77a]">
                        {role === "waiter" ? "Customer Details" : "Order Details"}
                      </h4>

                      {role === "waiter" ? (
                        <div className="space-y-3 text-sm">
                          <div>
                            <p className="text-xs text-gray-500">Customer</p>
                            <p className="mt-1">{order.customer_name}</p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500">Phone</p>
                            <a
                              href={`tel:${order.customer_phone || ""}`}
                              className="mt-1 inline-block text-[#d6b77a]"
                            >
                              {order.customer_phone || "Not provided"}
                            </a>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500">Address</p>
                            <p className="mt-1 text-gray-300">
                              {order.order_type === "delivery"
                                ? order.delivery_address || "No address provided"
                                : "Customer will collect the order."}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500">Payment</p>
                            <p className="mt-1 capitalize">
                              {order.payment_method || "Not specified"}
                            </p>
                          </div>
                          <p className="text-xs text-gray-400">
                            Total: Rs.{" "}
                            {Number(order.total_amount || 0).toLocaleString("en-PK")}
                          </p>
                        </div>
                      ) : (
                        <p className="text-sm text-gray-300">
                          {order.order_type === "delivery" ? "Delivery order" : "Pickup order"}
                        </p>
                      )}

                      {order.instructions && (
                        <div className="mt-4 rounded-xl bg-[#111714] p-3">
                          <p className="text-xs text-gray-500">
                            Special Instructions
                          </p>
                          <p className="mt-1 text-sm text-gray-200">
                            {order.instructions}
                          </p>
                        </div>
                      )}
                    </div>

                    <div>
                      <h4 className="mb-3 text-sm font-semibold text-[#d6b77a]">
                        Ordered Items
                      </h4>

                      <div className="space-y-3">
                        {order.items?.map((item) => (
                          <div
                            key={item.id}
                            className="flex justify-between gap-3 border-b border-white/10 pb-3 text-sm"
                          >
                            <span>{item.item_name}</span>
                            <span className="font-semibold text-[#d6b77a]">
                              × {item.quantity}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="border-t border-white/10 bg-[#151d18] p-5">
                    <p className="mb-3 text-sm font-medium">Order Progress</p>

                    {role === "kitchen_staff" ? (
                      <div className="flex flex-wrap gap-3">
                        <button
                          type="button"
                          onClick={() => updateStatus(order, "preparing")}
                          disabled={
                            updatingId === String(order.id) ||
                            order.status === "preparing" ||
                            order.status === "ready" ||
                            order.status === "completed" ||
                            order.status === "cancelled"
                          }
                          className="rounded-xl border border-blue-400/30 px-5 py-3 text-sm text-blue-300 hover:bg-blue-400/10 disabled:opacity-40"
                        >
                          Mark Preparing
                        </button>

                        <button
                          type="button"
                          onClick={() => updateStatus(order, "ready")}
                          disabled={
                            updatingId === String(order.id) ||
                            order.status !== "preparing"
                          }
                          className="rounded-xl border border-purple-400/30 px-5 py-3 text-sm text-purple-300 hover:bg-purple-400/10 disabled:opacity-40"
                        >
                          Mark Ready
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => updateStatus(order, "completed")}
                        disabled={
                          updatingId === String(order.id) ||
                          order.status !== "ready"
                        }
                        className="rounded-xl bg-[#d6b77a] px-6 py-3 text-sm font-semibold text-[#172019] hover:bg-[#e8ca91] disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        Mark Completed
                      </button>
                    )}

                    {updatingId === String(order.id) && (
                      <p className="mt-3 text-xs text-[#d6b77a]">Updating...</p>
                    )}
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
