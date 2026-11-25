
"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type MenuItem = {
  id: number;
  name: string;
  price: number;
  description: string;
  category: string;
  image_url: string | null;
};

type OrderItem = {
  id: number | string;
  menu_item_id: number | null;
  item_name: string;
  quantity: number;
  unit_price: number | string;
};

type Reservation = {
  id: number | string;
  customer_name: string;
  customer_phone: string;
  reservation_date: string;
  reservation_time: string;
  guests: number;
  special_request: string | null;
  status: string;
  created_at: string;
};

type Order = {
  id: number | string;
  order_number: string;
  customer_name: string;
  customer_phone: string;
  delivery_address: string | null;
  order_type: "delivery" | "pickup";
  instructions: string | null;
  subtotal: number | string;
  delivery_fee: number | string;
  total_amount: number | string;
  status: string;
  payment_method: string;
  created_at: string;
  items: OrderItem[];
};

const categories = [
  "Starters",
  "Main Course",
  "Desserts",
  "Drinks",
];

const orderStatuses = [
  "pending",
  "preparing",
  "ready",
  "completed",
  "cancelled",
];

const emptyForm = {
  name: "",
  price: "",
  description: "",
  category: "Main Course",
  image_url: "",
};

function formatPrice(value: number | string) {
  return Number(value).toLocaleString("en-PK", {
    maximumFractionDigits: 2,
  });
}

function getStatusStyle(status: string) {
  switch (status) {
    case "pending":
      return "bg-yellow-500/10 text-yellow-400 border-yellow-500/20";
    case "preparing":
      return "bg-blue-500/10 text-blue-400 border-blue-500/20";
    case "ready":
      return "bg-purple-500/10 text-purple-400 border-purple-500/20";
    case "completed":
      return "bg-green-500/10 text-green-400 border-green-500/20";
    case "cancelled":
      return "bg-red-500/10 text-red-400 border-red-500/20";
    default:
      return "bg-gray-500/10 text-gray-400 border-gray-500/20";
  }
}

export default function AdminDashboard() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [items, setItems] = useState<MenuItem[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // DELIVERY FEE STATES
  const [deliveryFee, setDeliveryFee] = useState("0");
  const [savingDeliveryFee, setSavingDeliveryFee] = useState(false);
  const [deliveryMessage, setDeliveryMessage] = useState("");
  const [deliveryError, setDeliveryError] = useState("");

  // RESTAURANT INFORMATION STATES
  const [restaurantPhone, setRestaurantPhone] = useState("");
  const [restaurantAddress, setRestaurantAddress] = useState("");
  const [openingHours, setOpeningHours] = useState("");

  const [savingRestaurantInfo, setSavingRestaurantInfo] = useState(false);
  const [restaurantInfoMessage, setRestaurantInfoMessage] = useState("");
  const [restaurantInfoError, setRestaurantInfoError] = useState("");

  // ORDERS STATES
  const [orders, setOrders] = useState<Order[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [ordersError, setOrdersError] = useState("");
  const [ordersMessage, setOrdersMessage] = useState("");
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);
  const [deletingOrderId, setDeletingOrderId] = useState<string | null>(null);

  // RESERVATIONS STATES
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loadingReservations, setLoadingReservations] = useState(false);
  const [reservationsError, setReservationsError] = useState("");
  const [reservationsMessage, setReservationsMessage] = useState("");
  const [updatingReservationId, setUpdatingReservationId] = useState<string | null>(null);
  const [deletingReservationId, setDeletingReservationId] = useState<string | null>(null);

  // LOAD MENU
  const loadMenu = useCallback(async () => {
    const response = await fetch("/api/menu", {
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error("Unable to load menu items.");
    }

    const data = await response.json();
    setItems(data);
  }, []);

  // LOAD ORDERS
  const loadOrders = useCallback(async () => {
    setLoadingOrders(true);
    setOrdersError("");

    try {
      const response = await fetch("/api/admin/orders", {
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load orders.");
      }

      setOrders(data.orders || []);
    } catch (err) {
      setOrdersError(
        err instanceof Error ? err.message : "Could not load orders."
      );
    } finally {
      setLoadingOrders(false);
    }
  }, []);

  // LOAD RESERVATIONS
  const loadReservations = useCallback(async () => {
    setLoadingReservations(true);
    setReservationsError("");

    try {
      const response = await fetch("/api/admin/reservations", {
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load reservations.");
      }

      setReservations(data.reservations || []);
    } catch (err) {
      setReservationsError(
        err instanceof Error ? err.message : "Could not load reservations."
      );
    } finally {
      setLoadingReservations(false);
    }
  }, []);

  // INITIALIZE DASHBOARD
  useEffect(() => {
    let active = true;

    async function initialize() {
      try {
        const response = await fetch("/api/admin/me", {
          cache: "no-store",
        });

        if (!response.ok) {
          router.replace("/admin/login");
          return;
        }

        const admin = await response.json();

        if (!active) return;

        setEmail(admin.email);

        const [
          menuResponse,
          settingsResponse,
          ordersResponse,
          reservationsResponse,
        ] = await Promise.all([
          fetch("/api/menu", { cache: "no-store" }),
          fetch("/api/admin/settings", { cache: "no-store" }),
          fetch("/api/admin/orders", { cache: "no-store" }),
          fetch("/api/admin/reservations", { cache: "no-store" }),
        ]);

        if (!menuResponse.ok) {
          throw new Error("Unable to load menu.");
        }

        if (!settingsResponse.ok) {
          throw new Error("Unable to load restaurant settings.");
        }

        const menuData = await menuResponse.json();
        const settingsData = await settingsResponse.json();
        const ordersData = await ordersResponse.json();
        const reservationsData = await reservationsResponse.json();

        if (!ordersResponse.ok) {
          throw new Error(
            ordersData.message || "Unable to load orders."
          );
        }

        if (!reservationsResponse.ok) {
          throw new Error(
            reservationsData.message || "Unable to load reservations."
          );
        }

        if (active) {
          setItems(menuData);

          setDeliveryFee(String(settingsData.delivery_fee ?? 0));

          setRestaurantPhone(settingsData.phone || "");
          setRestaurantAddress(settingsData.address || "");
          setOpeningHours(settingsData.opening_hours || "");

          setOrders(ordersData.orders || []);
          setReservations(reservationsData.reservations || []);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Could not load dashboard data."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    initialize();

    return () => {
      active = false;
    };
  }, [router]);

  // UPDATE ORDER STATUS
  async function updateOrderStatus(
    orderId: number | string,
    newStatus: string
  ) {
    const id = String(orderId);

    setUpdatingOrderId(id);
    setOrdersError("");
    setOrdersMessage("");

    try {
      const response = await fetch("/api/admin/orders", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id,
          status: newStatus,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not update order status.");
      }

      setOrders((previous) =>
        previous.map((order) =>
          String(order.id) === id
            ? { ...order, status: data.order.status }
            : order
        )
      );

      setOrdersMessage(
        `Order ${data.order.order_number} updated to ${newStatus}.`
      );
    } catch (err) {
      setOrdersError(
        err instanceof Error
          ? err.message
          : "Could not update order status."
      );
    } finally {
      setUpdatingOrderId(null);
    }
  }

  // DELETE CUSTOMER ORDER
  async function deleteOrder(order: Order) {
    const confirmed = window.confirm(
      `Are you sure you want to permanently delete order ${order.order_number}?\n\nThis will also delete its associated order items. Your restaurant menu will not be affected.`
    );

    if (!confirmed) return;

    const id = String(order.id);

    setDeletingOrderId(id);
    setOrdersError("");
    setOrdersMessage("");

    try {
      const response = await fetch("/api/admin/orders", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ id }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not delete order.");
      }

      setOrders((previous) =>
        previous.filter((item) => String(item.id) !== id)
      );

      setOrdersMessage(
        `Order ${order.order_number} deleted successfully.`
      );
    } catch (err) {
      setOrdersError(
        err instanceof Error ? err.message : "Could not delete order."
      );
    } finally {
      setDeletingOrderId(null);
    }
  }

  // UPDATE RESERVATION STATUS
  async function updateReservationStatus(
    reservationId: number | string,
    newStatus: string
  ) {
    const id = String(reservationId);

    setUpdatingReservationId(id);
    setReservationsError("");
    setReservationsMessage("");

    try {
      const response = await fetch("/api/admin/reservations", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ id, status: newStatus }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not update reservation status.");
      }

      setReservations((previous) =>
        previous.map((reservation) =>
          String(reservation.id) === id
            ? { ...reservation, status: data.reservation.status }
            : reservation
        )
      );

      setReservationsMessage(
        `Reservation for ${data.reservation.customer_name} updated to ${newStatus}.`
      );
    } catch (err) {
      setReservationsError(
        err instanceof Error
          ? err.message
          : "Could not update reservation status."
      );
    } finally {
      setUpdatingReservationId(null);
    }
  }

  // DELETE RESERVATION
  async function deleteReservation(reservation: Reservation) {
    const confirmed = window.confirm(
      `Are you sure you want to permanently delete the reservation for ${reservation.customer_name}?`
    );

    if (!confirmed) return;

    const id = String(reservation.id);

    setDeletingReservationId(id);
    setReservationsError("");
    setReservationsMessage("");

    try {
      const response = await fetch("/api/admin/reservations", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ id }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not delete reservation.");
      }

      setReservations((previous) =>
        previous.filter((item) => String(item.id) !== id)
      );

      setReservationsMessage(
        `Reservation for ${reservation.customer_name} deleted successfully.`
      );
    } catch (err) {
      setReservationsError(
        err instanceof Error
          ? err.message
          : "Could not delete reservation."
      );
    } finally {
      setDeletingReservationId(null);
    }
  }

  // MENU FORM
  function handleChange(
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  }

  function handleImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] || null;

    setImageFile(file);
    setError("");
  }

  function resetForm() {
    setForm(emptyForm);
    setImageFile(null);
    setEditingId(null);
  }

  async function uploadImage(): Promise<string | null> {
    if (!imageFile) return form.image_url || null;

    const formData = new FormData();
    formData.append("image", imageFile);

    setUploading(true);

    try {
      const response = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Image upload failed.");
      }

      return data.imageUrl;
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setSaving(true);
    setError("");
    setMessage("");

    try {
      const imageUrl = await uploadImage();

      const response = await fetch("/api/menu", {
        method: editingId ? "PATCH" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: editingId,
          name: form.name,
          price: Number(form.price),
          description: form.description,
          category: form.category,
          image_url: imageUrl,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not save menu item.");
      }

      await loadMenu();

      setMessage(
        editingId
          ? "Menu item updated successfully!"
          : "New menu item added successfully!"
      );

      resetForm();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setSaving(false);
    }
  }

  function startEditing(item: MenuItem) {
    setEditingId(item.id);

    setForm({
      name: item.name,
      price: String(item.price),
      description: item.description,
      category: item.category,
      image_url: item.image_url || "",
    });

    setImageFile(null);
    setMessage("");
    setError("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  async function deleteItem(id: number) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this menu item?"
    );

    if (!confirmed) return;

    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/menu", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ id }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not delete item.");
      }

      setItems((previous) => previous.filter((item) => item.id !== id));

      if (editingId === id) {
        resetForm();
      }

      setMessage("Menu item deleted successfully!");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    }
  }

  // SAVE DELIVERY FEE
  async function saveDeliveryFee(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setSavingDeliveryFee(true);
    setDeliveryMessage("");
    setDeliveryError("");

    const fee = Number(deliveryFee);

    if (!Number.isFinite(fee) || fee < 0 || fee > 100000) {
      setDeliveryError("Please enter a valid delivery fee.");
      setSavingDeliveryFee(false);
      return;
    }

    try {
      const response = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          delivery_fee: fee,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not update delivery fee.");
      }

      setDeliveryFee(String(data.delivery_fee));
      setDeliveryMessage("Delivery fee updated successfully!");
    } catch (err) {
      setDeliveryError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setSavingDeliveryFee(false);
    }
  }

  // SAVE RESTAURANT INFORMATION
  async function saveRestaurantInfo(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setSavingRestaurantInfo(true);
    setRestaurantInfoMessage("");
    setRestaurantInfoError("");

    try {
      const response = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          phone: restaurantPhone,
          address: restaurantAddress,
          opening_hours: openingHours,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Could not update restaurant information."
        );
      }

      setRestaurantPhone(data.phone || "");
      setRestaurantAddress(data.address || "");
      setOpeningHours(data.opening_hours || "");

      setRestaurantInfoMessage(
        "Restaurant information updated successfully!"
      );
    } catch (err) {
      setRestaurantInfoError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setSavingRestaurantInfo(false);
    }
  }

  // LOGOUT
  async function logout() {
    await fetch("/api/admin/logout", {
      method: "POST",
    });

    router.replace("/admin/login");
    router.refresh();
  }

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-[#111714] text-white">
        Loading your dashboard...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#111714] px-4 py-8 text-white md:px-8">
      <div className="mx-auto max-w-6xl">

        {/* HEADER */}

        <header className="flex flex-wrap items-center justify-between gap-5 border-b border-white/10 pb-7">
          <div>
            <p className="text-xs uppercase tracking-[0.35em] text-[#d6b77a]">
              Saffron & Sage
            </p>

            <h1 className="mt-3 text-3xl font-semibold">
              Admin Dashboard
            </h1>

            <p className="mt-2 text-sm text-gray-400">
              Signed in as {email}
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <a
              href="/"
              className="rounded-xl border border-white/15 px-4 py-3 text-sm hover:bg-white/10"
            >
              View Website
            </a>

            <a
              href="/admin/password"
              className="rounded-xl border border-[#d6b77a]/40 px-4 py-3 text-sm text-[#d6b77a] hover:bg-white/10"
            >
              Change Password
            </a>

            <button
              onClick={logout}
              className="rounded-xl bg-[#d6b77a] px-5 py-3 text-sm font-semibold text-[#172019] hover:bg-[#e8ca91]"
            >
              Logout
            </button>
          </div>
        </header>

        {/* DASHBOARD STATISTICS */}

        <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-2xl border border-white/10 bg-[#1b241f] p-6">
            <p className="text-sm text-gray-400">Total Menu Items</p>
            <p className="mt-3 text-4xl font-semibold text-[#d6b77a]">
              {items.length}
            </p>
          </div>

          {categories.map((category) => (
            <div
              key={category}
              className="rounded-2xl border border-white/10 bg-[#1b241f] p-6"
            >
              <p className="text-sm text-gray-400">{category}</p>
              <p className="mt-3 text-3xl font-semibold">
                {items.filter((item) => item.category === category).length}
              </p>
            </div>
          ))}
        </section>

        {/* ORDERS MANAGEMENT */}

        <section className="mt-10" id="orders">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.25em] text-[#d6b77a]">
                Customer Orders
              </p>

              <h2 className="mt-2 text-2xl font-semibold">
                Orders Management
              </h2>

              <p className="mt-2 text-sm text-gray-400">
                View customer orders and manage their status.
              </p>
            </div>

            <button
              type="button"
              onClick={loadOrders}
              disabled={loadingOrders}
              className="rounded-xl border border-[#d6b77a]/40 px-5 py-3 text-sm text-[#d6b77a] hover:bg-[#d6b77a]/10 disabled:opacity-50"
            >
              {loadingOrders ? "Refreshing..." : "Refresh Orders"}
            </button>
          </div>

          <div className="mb-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-2xl border border-white/10 bg-[#1b241f] p-5">
              <p className="text-sm text-gray-400">Total Orders Loaded</p>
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
              <p className="text-sm text-gray-400">Completed Orders</p>
              <p className="mt-2 text-3xl font-semibold text-green-400">
                {orders.filter((order) => order.status === "completed").length}
              </p>
            </div>
          </div>

          {ordersMessage && (
            <p className="mb-5 rounded-xl bg-green-500/10 p-4 text-sm text-green-400">
              {ordersMessage}
            </p>
          )}

          {ordersError && (
            <p className="mb-5 rounded-xl bg-red-500/10 p-4 text-sm text-red-400">
              {ordersError}
            </p>
          )}

          {loadingOrders && orders.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-[#1b241f] p-10 text-center text-gray-400">
              Loading customer orders...
            </div>
          ) : orders.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-[#1b241f] p-10 text-center">
              <p className="text-lg font-medium">
                No orders yet
              </p>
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
                  {/* ORDER HEADER */}

                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 p-5 md:p-6">
                    <div>
                      <p className="text-xs uppercase tracking-wider text-[#d6b77a]">
                        Order Number
                      </p>

                      <h3 className="mt-2 break-all text-lg font-semibold">
                        {order.order_number}
                      </h3>

                      <p className="mt-2 text-xs text-gray-500">
                        {new Date(order.created_at).toLocaleString("en-PK", {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}
                      </p>
                    </div>

                    <div className="flex flex-col items-start gap-2 sm:items-end">
                      <span
                        className={`rounded-full border px-3 py-1 text-xs font-semibold capitalize ${getStatusStyle(
                          order.status
                        )}`}
                      >
                        {order.status}
                      </span>

                      <span className="rounded-full bg-white/5 px-3 py-1 text-xs capitalize text-gray-300">
                        {order.order_type}
                      </span>
                    </div>
                  </div>

                  <div className="grid gap-6 p-5 md:grid-cols-2 md:p-6">

                    {/* CUSTOMER DETAILS */}

                    <div>
                      <h4 className="mb-4 text-sm font-semibold text-[#d6b77a]">
                        Customer Details
                      </h4>

                      <div className="space-y-3 text-sm">
                        <div>
                          <p className="text-xs text-gray-500">Customer Name</p>
                          <p className="mt-1 font-medium">
                            {order.customer_name}
                          </p>
                        </div>

                        <div>
                          <p className="text-xs text-gray-500">Phone Number</p>
                          <a
                            href={`tel:${order.customer_phone}`}
                            className="mt-1 inline-block text-[#d6b77a] hover:underline"
                          >
                            {order.customer_phone}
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
                          <p className="text-xs text-gray-500">Payment Method</p>
                          <p className="mt-1 capitalize text-gray-300">
                            {order.payment_method || "Not specified"}
                          </p>
                        </div>

                        {order.instructions && (
                          <div>
                            <p className="text-xs text-gray-500">
                              Special Instructions
                            </p>
                            <p className="mt-1 text-gray-300">
                              {order.instructions}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* ORDERED ITEMS */}

                    <div>
                      <h4 className="mb-4 text-sm font-semibold text-[#d6b77a]">
                        Ordered Items
                      </h4>

                      <div className="space-y-3">
                        {order.items?.map((item) => (
                          <div
                            key={item.id}
                            className="flex items-center justify-between gap-3 border-b border-white/10 pb-3 text-sm"
                          >
                            <div>
                              <p className="font-medium">
                                {item.item_name}
                              </p>
                              <p className="mt-1 text-xs text-gray-500">
                                Rs. {formatPrice(item.unit_price)} × {item.quantity}
                              </p>
                            </div>

                            <p className="whitespace-nowrap font-medium text-gray-200">
                              Rs.{" "}
                              {formatPrice(
                                Number(item.unit_price) * item.quantity
                              )}
                            </p>
                          </div>
                        ))}

                        {(!order.items || order.items.length === 0) && (
                          <p className="text-sm text-gray-500">
                            No item details available.
                          </p>
                        )}
                      </div>

                      {/* PRICE BREAKDOWN */}

                      <div className="mt-5 space-y-3 rounded-xl bg-[#111714] p-4 text-sm">
                        <div className="flex justify-between text-gray-400">
                          <span>Subtotal</span>
                          <span>Rs. {formatPrice(order.subtotal)}</span>
                        </div>

                        <div className="flex justify-between text-gray-400">
                          <span>Delivery Fee</span>
                          <span>Rs. {formatPrice(order.delivery_fee)}</span>
                        </div>

                        <div className="flex justify-between border-t border-white/10 pt-3 font-semibold">
                          <span>Total Amount</span>
                          <span className="text-lg text-[#d6b77a]">
                            Rs. {formatPrice(order.total_amount)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* UPDATE STATUS */}

                  <div className="flex flex-col gap-3 border-t border-white/10 bg-[#151d18] p-5 sm:flex-row sm:items-center sm:justify-between md:px-6">
                    <div>
                      <p className="text-sm font-medium">
                        Update Order Status
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        Select the latest progress of this order.
                      </p>
                    </div>

                    <select
                      value={order.status}
                      onChange={(e) =>
                        updateOrderStatus(order.id, e.target.value)
                      }
                      disabled={updatingOrderId === String(order.id)}
                      className="w-full rounded-xl border border-white/10 bg-[#111714] px-4 py-3 text-sm capitalize text-white outline-none focus:border-[#d6b77a] disabled:opacity-50 sm:w-52"
                    >
                      {orderStatuses.map((status) => (
                        <option key={status} value={status}>
                          {status.charAt(0).toUpperCase() + status.slice(1)}
                        </option>
                      ))}
                    </select>

                    {updatingOrderId === String(order.id) && (
                      <span className="text-xs text-[#d6b77a]">
                        Updating...
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={() => deleteOrder(order)}
                      disabled={
                        deletingOrderId === String(order.id) ||
                        updatingOrderId === String(order.id)
                      }
                      className="rounded-xl border border-red-400/30 px-5 py-3 text-sm font-medium text-red-400 hover:bg-red-400/10 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {deletingOrderId === String(order.id)
                        ? "Deleting..."
                        : "Delete Order"}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* RESERVATIONS MANAGEMENT */}

        <section className="mt-10" id="reservations">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.25em] text-[#d6b77a]">
                Table Bookings
              </p>
              <h2 className="mt-2 text-2xl font-semibold">
                Reservations Management
              </h2>
              <p className="mt-2 text-sm text-gray-400">
                View customer reservation requests and confirm or cancel bookings.
              </p>
            </div>

            <button
              type="button"
              onClick={loadReservations}
              disabled={loadingReservations}
              className="rounded-xl border border-[#d6b77a]/40 px-5 py-3 text-sm text-[#d6b77a] hover:bg-[#d6b77a]/10 disabled:opacity-50"
            >
              {loadingReservations ? "Refreshing..." : "Refresh Reservations"}
            </button>
          </div>

          <div className="mb-5 grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-white/10 bg-[#1b241f] p-5">
              <p className="text-sm text-gray-400">Total Reservations Loaded</p>
              <p className="mt-2 text-3xl font-semibold text-[#d6b77a]">
                {reservations.length}
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-[#1b241f] p-5">
              <p className="text-sm text-gray-400">Pending Reservations</p>
              <p className="mt-2 text-3xl font-semibold text-yellow-400">
                {reservations.filter((reservation) => reservation.status === "pending").length}
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-[#1b241f] p-5">
              <p className="text-sm text-gray-400">Confirmed Reservations</p>
              <p className="mt-2 text-3xl font-semibold text-green-400">
                {reservations.filter((reservation) => reservation.status === "confirmed").length}
              </p>
            </div>
          </div>

          {reservationsMessage && (
            <p className="mb-5 rounded-xl bg-green-500/10 p-4 text-sm text-green-400">
              {reservationsMessage}
            </p>
          )}

          {reservationsError && (
            <p className="mb-5 rounded-xl bg-red-500/10 p-4 text-sm text-red-400">
              {reservationsError}
            </p>
          )}

          {loadingReservations && reservations.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-[#1b241f] p-10 text-center text-gray-400">
              Loading reservations...
            </div>
          ) : reservations.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-[#1b241f] p-10 text-center">
              <p className="text-lg font-medium">No reservations yet</p>
              <p className="mt-2 text-sm text-gray-400">
                New customer reservation requests will appear here.
              </p>
            </div>
          ) : (
            <div className="grid gap-5 md:grid-cols-2">
              {reservations.map((reservation) => (
                <article
                  key={reservation.id}
                  className="overflow-hidden rounded-2xl border border-white/10 bg-[#1b241f]"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/10 p-5">
                    <div>
                      <p className="text-xs uppercase tracking-wider text-[#d6b77a]">
                        Reservation Request
                      </p>
                      <h3 className="mt-2 text-lg font-semibold">
                        {reservation.customer_name}
                      </h3>
                      <p className="mt-1 text-xs text-gray-500">
                        Submitted {new Date(reservation.created_at).toLocaleString("en-PK", {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}
                      </p>
                    </div>
                    <span
                      className={`rounded-full border px-3 py-1 text-xs font-semibold capitalize ${
                        reservation.status === "confirmed"
                          ? "border-green-500/20 bg-green-500/10 text-green-400"
                          : reservation.status === "cancelled"
                            ? "border-red-500/20 bg-red-500/10 text-red-400"
                            : "border-yellow-500/20 bg-yellow-500/10 text-yellow-400"
                      }`}
                    >
                      {reservation.status}
                    </span>
                  </div>

                  <div className="space-y-4 p-5 text-sm">
                    <div>
                      <p className="text-xs text-gray-500">Phone Number</p>
                      <a
                        href={`tel:${reservation.customer_phone}`}
                        className="mt-1 inline-block text-[#d6b77a] hover:underline"
                      >
                        {reservation.customer_phone}
                      </a>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-xs text-gray-500">Reservation Date</p>
                        <p className="mt-1 font-medium text-gray-200">
                          {String(reservation.reservation_date).slice(0, 10)}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">Reservation Time</p>
                        <p className="mt-1 font-medium text-gray-200">
                          {new Date(`1970-01-01T${String(reservation.reservation_time).slice(0, 5)}:00`).toLocaleTimeString("en-PK", {
                            hour: "numeric",
                            minute: "2-digit",
                          })}
                        </p>
                      </div>
                    </div>

                    <div>
                      <p className="text-xs text-gray-500">Number of Guests</p>
                      <p className="mt-1 font-medium text-gray-200">
                        {reservation.guests} {reservation.guests === 1 ? "Guest" : "Guests"}
                      </p>
                    </div>

                    {reservation.special_request && (
                      <div>
                        <p className="text-xs text-gray-500">Special Request</p>
                        <p className="mt-1 leading-6 text-gray-300">
                          {reservation.special_request}
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="border-t border-white/10 bg-[#151d18] p-5">
                    <label className="mb-2 block text-sm font-medium">
                      Update Reservation Status
                    </label>
                    <select
                      value={reservation.status}
                      onChange={(event) =>
                        updateReservationStatus(reservation.id, event.target.value)
                      }
                      disabled={updatingReservationId === String(reservation.id)}
                      className="w-full rounded-xl border border-white/10 bg-[#111714] px-4 py-3 text-sm capitalize text-white outline-none focus:border-[#d6b77a] disabled:opacity-50"
                    >
                      <option value="pending">Pending</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                    {updatingReservationId === String(reservation.id) && (
                      <p className="mt-2 text-xs text-[#d6b77a]">Updating...</p>
                    )}
                    <button
                      type="button"
                      onClick={() => deleteReservation(reservation)}
                      disabled={
                        deletingReservationId === String(reservation.id) ||
                        updatingReservationId === String(reservation.id)
                      }
                      className="mt-4 w-full rounded-xl border border-red-400/30 px-5 py-3 text-sm font-medium text-red-400 transition hover:bg-red-400/10 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {deletingReservationId === String(reservation.id)
                        ? "Deleting..."
                        : "Delete Reservation"}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* DELIVERY FEE SETTINGS */}

        <section className="mt-10 rounded-2xl border border-white/10 bg-[#1b241f] p-6 md:p-8">
          <div className="mb-6">
            <p className="text-xs uppercase tracking-[0.25em] text-[#d6b77a]">
              Restaurant Settings
            </p>

            <h2 className="mt-2 text-2xl font-semibold">
              Delivery Fee
            </h2>

            <p className="mt-2 text-sm text-gray-400">
              Set the fixed delivery charge for customer orders.
            </p>
          </div>

          <form
            onSubmit={saveDeliveryFee}
            className="flex flex-col gap-4 sm:flex-row sm:items-end"
          >
            <div className="w-full sm:max-w-xs">
              <label className="mb-2 block text-sm text-gray-300">
                Delivery Fee (Rs.)
              </label>

              <input
                type="number"
                min="0"
                max="100000"
                step="0.01"
                value={deliveryFee}
                onChange={(e) => setDeliveryFee(e.target.value)}
                required
                placeholder="Enter delivery fee"
                className="w-full rounded-xl border border-white/10 bg-[#111714] px-4 py-3 text-white outline-none focus:border-[#d6b77a]"
              />
            </div>

            <button
              type="submit"
              disabled={savingDeliveryFee}
              className="rounded-xl bg-[#d6b77a] px-7 py-3 font-semibold text-[#172019] hover:bg-[#e8ca91] disabled:opacity-50"
            >
              {savingDeliveryFee ? "Saving..." : "Save Delivery Fee"}
            </button>
          </form>

          <p className="mt-4 text-sm text-gray-400">
            Current saved fee:{" "}
            <span className="font-semibold text-[#d6b77a]">
              Rs. {Number(deliveryFee || 0).toLocaleString("en-PK")}
            </span>
          </p>

          {deliveryMessage && (
            <p className="mt-4 rounded-xl bg-green-500/10 p-4 text-sm text-green-400">
              {deliveryMessage}
            </p>
          )}

          {deliveryError && (
            <p className="mt-4 rounded-xl bg-red-500/10 p-4 text-sm text-red-400">
              {deliveryError}
            </p>
          )}
        </section>

        {/* RESTAURANT INFORMATION SETTINGS */}

        <section className="mt-10 rounded-2xl border border-white/10 bg-[#1b241f] p-6 md:p-8">
          <div className="mb-6">
            <p className="text-xs uppercase tracking-[0.25em] text-[#d6b77a]">
              Restaurant Details
            </p>

            <h2 className="mt-2 text-2xl font-semibold">
              Contact & Opening Information
            </h2>

            <p className="mt-2 text-sm text-gray-400">
              Update your restaurant contact details, location and opening hours.
            </p>
          </div>

          <form
            onSubmit={saveRestaurantInfo}
            className="grid gap-5 md:grid-cols-2"
          >
            <div>
              <label className="mb-2 block text-sm text-gray-300">
                Restaurant Phone Number
              </label>

              <input
                type="tel"
                value={restaurantPhone}
                onChange={(e) => setRestaurantPhone(e.target.value)}
                maxLength={50}
                placeholder="Enter restaurant phone number"
                className="w-full rounded-xl border border-white/10 bg-[#111714] px-4 py-3 text-white outline-none focus:border-[#d6b77a]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-gray-300">
                Restaurant Location / Address
              </label>

              <input
                type="text"
                value={restaurantAddress}
                onChange={(e) => setRestaurantAddress(e.target.value)}
                maxLength={1000}
                placeholder="Enter restaurant address"
                className="w-full rounded-xl border border-white/10 bg-[#111714] px-4 py-3 text-white outline-none focus:border-[#d6b77a]"
              />
            </div>

            <div className="md:col-span-2">
              <label className="mb-2 block text-sm text-gray-300">
                Opening Hours
              </label>

              <textarea
                value={openingHours}
                onChange={(e) => setOpeningHours(e.target.value)}
                maxLength={500}
                rows={4}
                placeholder={"Monday - Sunday: 12:00 PM - 11:00 PM"}
                className="w-full rounded-xl border border-white/10 bg-[#111714] px-4 py-3 text-white outline-none focus:border-[#d6b77a]"
              />

              <p className="mt-2 text-xs text-gray-500">
                You can enter multiple lines for different days and timings.
              </p>
            </div>

            <div className="md:col-span-2">
              <button
                type="submit"
                disabled={savingRestaurantInfo}
                className="rounded-xl bg-[#d6b77a] px-7 py-3 font-semibold text-[#172019] hover:bg-[#e8ca91] disabled:opacity-50"
              >
                {savingRestaurantInfo
                  ? "Saving..."
                  : "Save Restaurant Information"}
              </button>
            </div>
          </form>

          {restaurantInfoMessage && (
            <p className="mt-5 rounded-xl bg-green-500/10 p-4 text-sm text-green-400">
              {restaurantInfoMessage}
            </p>
          )}

          {restaurantInfoError && (
            <p className="mt-5 rounded-xl bg-red-500/10 p-4 text-sm text-red-400">
              {restaurantInfoError}
            </p>
          )}
        </section>

        {/* MENU FORM */}

        <section className="mt-10 rounded-2xl border border-white/10 bg-[#1b241f] p-6 md:p-8">
          <div className="mb-7">
            <p className="text-xs uppercase tracking-[0.25em] text-[#d6b77a]">
              Menu Control
            </p>

            <h2 className="mt-2 text-2xl font-semibold">
              {editingId ? "Edit Menu Item" : "Add New Menu Item"}
            </h2>

            <p className="mt-2 text-sm text-gray-400">
              Add or update dishes displayed on your restaurant website.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="grid gap-5 md:grid-cols-2">

            <div>
              <label className="mb-2 block text-sm text-gray-300">
                Dish Name
              </label>

              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                required
                placeholder="e.g. Creamy Alfredo Pasta"
                className="w-full rounded-xl border border-white/10 bg-[#111714] px-4 py-3 text-white outline-none focus:border-[#d6b77a]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-gray-300">
                Price
              </label>

              <input
                name="price"
                type="number"
                min="0.01"
                step="0.01"
                value={form.price}
                onChange={handleChange}
                required
                placeholder="Enter price"
                className="w-full rounded-xl border border-white/10 bg-[#111714] px-4 py-3 text-white outline-none focus:border-[#d6b77a]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-gray-300">
                Category
              </label>

              <select
                name="category"
                value={form.category}
                onChange={handleChange}
                className="w-full rounded-xl border border-white/10 bg-[#111714] px-4 py-3 text-white outline-none focus:border-[#d6b77a]"
              >
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="mb-2 block text-sm text-gray-300">
                Dish Image
              </label>

              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleImageChange}
                className="w-full rounded-xl border border-white/10 bg-[#111714] px-4 py-3 text-sm text-gray-300 file:mr-4 file:rounded-lg file:border-0 file:bg-[#d6b77a] file:px-4 file:py-2 file:font-semibold file:text-[#172019]"
              />

              <p className="mt-2 text-xs text-gray-500">
                JPG, PNG or WEBP. Maximum size: 5MB.
              </p>

              {imageFile && (
                <p className="mt-2 text-sm text-[#d6b77a]">
                  Selected: {imageFile.name}
                </p>
              )}

              {!imageFile && form.image_url && (
                <div className="mt-4">
                  <p className="mb-2 text-xs text-gray-400">
                    Current image
                  </p>
                  <img
                    src={form.image_url}
                    alt="Current dish"
                    className="h-32 w-40 rounded-xl border border-white/10 object-cover"
                  />
                </div>
              )}
            </div>

            <div className="md:col-span-2">
              <label className="mb-2 block text-sm text-gray-300">
                Description
              </label>

              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                required
                rows={3}
                placeholder="Describe the dish..."
                className="w-full rounded-xl border border-white/10 bg-[#111714] px-4 py-3 text-white outline-none focus:border-[#d6b77a]"
              />
            </div>

            <div className="flex flex-wrap gap-3 md:col-span-2">
              <button
                type="submit"
                disabled={saving || uploading}
                className="rounded-xl bg-[#d6b77a] px-7 py-3 font-semibold text-[#172019] hover:bg-[#e8ca91] disabled:opacity-50"
              >
                {uploading
                  ? "Uploading image..."
                  : saving
                    ? "Saving..."
                    : editingId
                      ? "Update Dish"
                      : "Add Dish"}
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

        {/* MENU ITEMS */}

        <section className="mt-10">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-[0.25em] text-[#d6b77a]">
                Your Restaurant Menu
              </p>

              <h2 className="mt-2 text-2xl font-semibold">
                Manage Dishes
              </h2>
            </div>

            <p className="text-sm text-gray-400">
              {items.length} items in database
            </p>
          </div>

          {items.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-[#1b241f] p-10 text-center text-gray-400">
              No menu items found. Add your first dish above.
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl border border-white/10 bg-[#1b241f] p-6"
                >
                  {item.image_url && (
                    <div className="mb-5 h-40 w-full overflow-hidden rounded-xl">
                      <img
                        src={item.image_url}
                        alt={item.name}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    </div>
                  )}

                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <span className="rounded-full bg-[#d6b77a]/10 px-3 py-1 text-xs text-[#d6b77a]">
                        {item.category}
                      </span>

                      <h3 className="mt-4 text-xl font-semibold">
                        {item.name}
                      </h3>
                    </div>

                    <p className="font-semibold text-[#d6b77a]">
                      Rs. {Number(item.price).toLocaleString("en-PK")}
                    </p>
                  </div>

                  <p className="mt-3 text-sm leading-6 text-gray-400">
                    {item.description}
                  </p>

                  <div className="mt-6 flex gap-3">
                    <button
                      onClick={() => startEditing(item)}
                      className="rounded-lg border border-white/20 px-4 py-2 text-sm hover:bg-white/10"
                    >
                      Edit
                    </button>

                    <button
                      onClick={() => deleteItem(item.id)}
                      className="rounded-lg border border-red-400/30 px-4 py-2 text-sm text-red-400 hover:bg-red-400/10"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* FOOTER */}

        <footer className="mt-12 border-t border-white/10 py-6 text-center text-xs text-gray-500">
          Saffron & Sage Admin Panel
        </footer>
      </div>
    </main>
  );
}
