
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";

type OrderItem = {
  item_name: string;
  quantity: number;
  unit_price: number;
};

type Order = {
  id: number;
  order_number: string;
  customer_name: string;
  order_type: string;
  address: string | null;
  instructions: string | null;
  subtotal: number;
  delivery_fee: number;
  total_amount: number;
  status: string;
  payment_method: string;
  created_at: string | null;
  items: OrderItem[];
};

export default function MyOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadOrders = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/orders/my-orders", {
        cache: "no-store",
      });

      const data = await response.json();

      if (response.status === 401) {
        setError("Please sign in to view your orders.");
        return;
      }

      if (!response.ok) {
        throw new Error(data.message || "Unable to load orders.");
      }

      setOrders(data.orders || []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  function formatDate(date: string | null) {
    if (!date) return "Date unavailable";

    return new Date(date).toLocaleString("en-PK", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  }

  function formatStatus(status: string) {
    return status.replace(/_/g, " ");
  }

  return (
    <main className="min-h-screen bg-[#faf7f2] px-4 py-12 text-[#30251f]">
      <div className="mx-auto max-w-4xl">
        <Link
          href="/"
          className="text-sm font-medium text-[#9b6945] hover:underline"
        >
          ← Back to Home
        </Link>

        <div className="mb-8 mt-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm uppercase tracking-[0.25em] text-[#a47755]">
              Saffron & Sage
            </p>
            <h1 className="mt-2 text-3xl font-semibold">
              My Orders
            </h1>
            <p className="mt-2 text-sm text-[#786b62]">
              View your order history and track your orders.
            </p>
          </div>

          <button
            onClick={loadOrders}
            disabled={loading}
            className="rounded-lg border border-[#cbb9a8] px-4 py-2 text-sm font-medium hover:bg-[#eee5dc] disabled:opacity-50"
          >
            Refresh
          </button>
        </div>

        {loading && (
          <div className="rounded-xl bg-white p-10 text-center shadow-sm">
            Loading your orders...
          </div>
        )}

        {!loading && error && (
          <div className="rounded-xl bg-white p-8 text-center shadow-sm">
            <p className="text-red-700">{error}</p>

            <Link
              href="/login"
              className="mt-5 inline-block rounded-lg bg-[#795438] px-6 py-3 text-sm font-medium text-white hover:bg-[#62432d]"
            >
              Sign In
            </Link>
          </div>
        )}

        {!loading && !error && orders.length === 0 && (
          <div className="rounded-xl bg-white p-10 text-center shadow-sm">
            <h2 className="text-xl font-semibold">
              No orders yet
            </h2>
            <p className="mt-2 text-sm text-[#786b62]">
              Your orders will appear here once you place an order.
            </p>

            <Link
              href="/menu"
              className="mt-6 inline-block rounded-lg bg-[#795438] px-6 py-3 text-sm font-medium text-white hover:bg-[#62432d]"
            >
              Explore Menu
            </Link>
          </div>
        )}

        {!loading && !error && orders.length > 0 && (
          <div className="space-y-6">
            {orders.map((order) => (
              <article
                key={order.id}
                className="rounded-xl border border-[#eadfd4] bg-white p-5 shadow-sm sm:p-7"
              >
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#eee5dc] pb-4">
                  <div>
                    <p className="text-xs text-[#8b786b]">
                      Order Number
                    </p>
                    <h2 className="mt-1 font-semibold">
                      {order.order_number}
                    </h2>
                    <p className="mt-1 text-xs text-[#8b786b]">
                      {formatDate(order.created_at)}
                    </p>
                  </div>

                  <span className="rounded-full bg-[#f2e9df] px-4 py-2 text-xs font-semibold capitalize text-[#795438]">
                    {formatStatus(order.status)}
                  </span>
                </div>

                <div className="grid gap-3 py-4 text-sm sm:grid-cols-2">
                  <p>
                    <span className="text-[#8b786b]">Order type: </span>
                    <span className="capitalize">
                      {order.order_type}
                    </span>
                  </p>

                  <p>
                    <span className="text-[#8b786b]">Payment: </span>
                    <span className="capitalize">
                      {order.payment_method?.replace(/_/g, " ")}
                    </span>
                  </p>

                  {order.address && (
                    <p className="sm:col-span-2">
                      <span className="text-[#8b786b]">Address: </span>
                      {order.address}
                    </p>
                  )}
                </div>

                <div className="border-t border-[#eee5dc] py-4">
                  <h3 className="mb-3 text-sm font-semibold">
                    Order Items
                  </h3>

                  <div className="space-y-3">
                    {order.items.map((item, index) => (
                      <div
                        key={`${order.id}-${index}`}
                        className="flex justify-between gap-4 text-sm"
                      >
                        <span>
                          {item.item_name} × {item.quantity}
                        </span>
                        <span className="whitespace-nowrap">
                          Rs.{" "}
                          {(item.unit_price * item.quantity).toLocaleString(
                            "en-PK"
                          )}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-2 border-t border-[#eee5dc] pt-4 text-sm">
                  <div className="flex justify-between">
                    <span className="text-[#786b62]">Subtotal</span>
                    <span>Rs. {order.subtotal.toLocaleString("en-PK")}</span>
                  </div>

                  {order.order_type === "delivery" && (
                    <div className="flex justify-between">
                      <span className="text-[#786b62]">Delivery Fee</span>
                      <span>
                        Rs. {order.delivery_fee.toLocaleString("en-PK")}
                      </span>
                    </div>
                  )}

                  <div className="flex justify-between border-t border-[#eee5dc] pt-3 text-base font-semibold">
                    <span>Total</span>
                    <span>
                      Rs. {order.total_amount.toLocaleString("en-PK")}
                    </span>
                  </div>
                </div>

                {order.instructions && (
                  <p className="mt-4 rounded-lg bg-[#faf7f2] p-3 text-sm text-[#786b62]">
                    <strong>Instructions:</strong> {order.instructions}
                  </p>
                )}
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
