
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
  is_available: boolean;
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

const categories = ["Starters", "Main Course", "Desserts", "Drinks"];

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

const inputClass =
  "w-full rounded-xl border border-[#e5e7eb] bg-white px-4 py-3 text-sm text-[#25352b] outline-none transition placeholder:text-gray-400 focus:border-[#b99758] focus:ring-2 focus:ring-[#b99758]/15";

const cardClass =
  "rounded-2xl border border-[#e8e8e3] bg-white shadow-sm";

const goldButtonClass =
  "rounded-xl bg-[#c5a66a] px-5 py-3 text-sm font-semibold text-[#172019] transition hover:bg-[#d8bd87] disabled:cursor-not-allowed disabled:opacity-50";

const outlineButtonClass =
  "rounded-xl border border-[#dedfd8] bg-white px-4 py-3 text-sm font-medium text-[#344439] transition hover:border-[#c5a66a] hover:bg-[#faf9f5] disabled:opacity-50";

const navItems = [
  { id: "overview", label: "Overview", icon: "▦" },
  { id: "orders", label: "Orders", icon: "▤" },
  { id: "reservations", label: "Reservations", icon: "▣" },
  { id: "menu", label: "Menu Management", icon: "☷" },
  { id: "settings", label: "Restaurant Settings", icon: "⚙" },
];

function formatPrice(value: number | string) {
  return Number(value).toLocaleString("en-PK", {
    maximumFractionDigits: 2,
  });
}

function getStatusStyle(status: string) {
  switch (status) {
    case "pending":
      return "border-amber-200 bg-amber-50 text-amber-700";
    case "preparing":
      return "border-blue-200 bg-blue-50 text-blue-700";
    case "ready":
      return "border-purple-200 bg-purple-50 text-purple-700";
    case "completed":
    case "confirmed":
      return "border-green-200 bg-green-50 text-green-700";
    case "cancelled":
      return "border-red-200 bg-red-50 text-red-700";
    default:
      return "border-gray-200 bg-gray-50 text-gray-600";
  }
}

function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div>
      <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#a7894e]">
        {eyebrow}
      </p>
      <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#25352b]">
        {title}
      </h2>
      <p className="mt-1 text-sm leading-6 text-[#7b817b]">
        {description}
      </p>
    </div>
  );
}

function StatCard({
  label,
  value,
  detail,
  accent = "gold",
}: {
  label: string;
  value: number | string;
  detail?: string;
  accent?: "gold" | "green" | "yellow" | "blue";
}) {
  const accentClass = {
    gold: "text-[#a7894e]",
    green: "text-green-700",
    yellow: "text-amber-700",
    blue: "text-blue-700",
  }[accent];

  return (
    <div
      className={`${cardClass} p-5 transition hover:-translate-y-0.5 hover:shadow-md`}
    >
      <p className="text-sm font-medium text-[#777f78]">{label}</p>
      <p className={`mt-3 text-3xl font-bold ${accentClass}`}>{value}</p>
      {detail && (
        <p className="mt-1 text-xs text-[#929891]">{detail}</p>
      )}
    </div>
  );
}

function Message({
  children,
  type = "success",
}: {
  children: React.ReactNode;
  type?: "success" | "error";
}) {
  return (
    <div
      className={`rounded-xl border p-4 text-sm ${
        type === "success"
          ? "border-green-200 bg-green-50 text-green-700"
          : "border-red-200 bg-red-50 text-red-700"
      }`}
    >
      {children}
    </div>
  );
}

export default function AdminDashboard() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [items, setItems] = useState<MenuItem[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [updatingAvailabilityId, setUpdatingAvailabilityId] =
    useState<number | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [deliveryFee, setDeliveryFee] = useState("0");
  const [savingDeliveryFee, setSavingDeliveryFee] = useState(false);
  const [deliveryMessage, setDeliveryMessage] = useState("");
  const [deliveryError, setDeliveryError] = useState("");

  const [restaurantPhone, setRestaurantPhone] = useState("");
  const [restaurantAddress, setRestaurantAddress] = useState("");
  const [openingHours, setOpeningHours] = useState("");
  const [savingRestaurantInfo, setSavingRestaurantInfo] = useState(false);
  const [restaurantInfoMessage, setRestaurantInfoMessage] = useState("");
  const [restaurantInfoError, setRestaurantInfoError] = useState("");

  const [orders, setOrders] = useState<Order[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [ordersError, setOrdersError] = useState("");
  const [ordersMessage, setOrdersMessage] = useState("");
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);
  const [deletingOrderId, setDeletingOrderId] = useState<string | null>(null);

  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loadingReservations, setLoadingReservations] = useState(false);
  const [reservationsError, setReservationsError] = useState("");
  const [reservationsMessage, setReservationsMessage] = useState("");
  const [updatingReservationId, setUpdatingReservationId] =
    useState<string | null>(null);
  const [deletingReservationId, setDeletingReservationId] =
    useState<string | null>(null);

  const [activeSection, setActiveSection] = useState("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const loadMenu = useCallback(async () => {
    const response = await fetch("/api/menu", { cache: "no-store" });

    if (!response.ok) {
      throw new Error("Unable to load menu items.");
    }

    setItems(await response.json());
  }, []);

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

  useEffect(() => {
    let active = true;

    async function initialize() {
      try {
        const response = await fetch("/api/admin/me", {
          cache: "no-store",
        });

        if (!response.ok) {
          router.replace("/login");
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
          throw new Error(ordersData.message || "Unable to load orders.");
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
        if (active) setLoading(false);
      }
    }

    initialize();

    return () => {
      active = false;
    };
  }, [router]);

  function navigateTo(id: string) {
    setActiveSection(id);
    setSidebarOpen(false);
  }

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
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status: newStatus }),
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
        err instanceof Error ? err.message : "Could not update order status."
      );
    } finally {
      setUpdatingOrderId(null);
    }
  }

  async function deleteOrder(order: Order) {
    if (
      !window.confirm(
        `Are you sure you want to permanently delete order ${order.order_number}?\n\nThis will also delete its associated order items.`
      )
    ) {
      return;
    }

    const id = String(order.id);

    setDeletingOrderId(id);
    setOrdersError("");
    setOrdersMessage("");

    try {
      const response = await fetch("/api/admin/orders", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not delete order.");
      }

      setOrders((previous) =>
        previous.filter((item) => String(item.id) !== id)
      );

      setOrdersMessage(`Order ${order.order_number} deleted successfully.`);
    } catch (err) {
      setOrdersError(
        err instanceof Error ? err.message : "Could not delete order."
      );
    } finally {
      setDeletingOrderId(null);
    }
  }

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
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status: newStatus }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Could not update reservation status."
        );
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

  async function deleteReservation(reservation: Reservation) {
    if (
      !window.confirm(
        `Are you sure you want to permanently delete the reservation for ${reservation.customer_name}?`
      )
    ) {
      return;
    }

    const id = String(reservation.id);

    setDeletingReservationId(id);
    setReservationsError("");
    setReservationsMessage("");

    try {
      const response = await fetch("/api/admin/reservations", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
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

  function handleChange(
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) {
    setForm((previous) => ({
      ...previous,
      [e.target.name]: e.target.value,
    }));
  }

  function handleImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    setImageFile(e.target.files?.[0] || null);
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
        headers: { "Content-Type": "application/json" },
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
      setError(err instanceof Error ? err.message : "Something went wrong.");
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

    navigateTo("menu");
  }

  async function toggleAvailability(item: MenuItem) {
    setUpdatingAvailabilityId(item.id);
    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/menu", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: item.id,
          is_available: !item.is_available,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Could not update dish availability."
        );
      }

      const updatedAvailability =
        data.item?.is_available ?? !item.is_available;

      setItems((previous) =>
        previous.map((previousItem) =>
          previousItem.id === item.id
            ? { ...previousItem, is_available: updatedAvailability }
            : previousItem
        )
      );

      setMessage(
        `${item.name} is now ${
          updatedAvailability ? "Available" : "Unavailable"
        }.`
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not update dish availability."
      );
    } finally {
      setUpdatingAvailabilityId(null);
    }
  }

  async function deleteItem(id: number) {
    if (!window.confirm("Are you sure you want to delete this menu item?")) {
      return;
    }

    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/menu", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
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
      setError(err instanceof Error ? err.message : "Something went wrong.");
    }
  }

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
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ delivery_fee: fee }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not update delivery fee.");
      }

      setDeliveryFee(String(data.delivery_fee));
      setDeliveryMessage("Delivery fee updated successfully!");
    } catch (err) {
      setDeliveryError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setSavingDeliveryFee(false);
    }
  }

  async function saveRestaurantInfo(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setSavingRestaurantInfo(true);
    setRestaurantInfoMessage("");
    setRestaurantInfoError("");

    try {
      const response = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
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
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setSavingRestaurantInfo(false);
    }
  }

  async function logout() {
    try {
      await fetch("/api/admin/logout", { method: "POST" });
    } finally {
      router.replace("/login");
      router.refresh();
    }
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f5f6f2] text-[#344439]">
        <div className="text-center">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-2 border-[#dedfd8] border-t-[#b99758]" />
          <p className="text-sm font-medium">
            Loading your dashboard...
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="flex h-screen flex-col overflow-hidden bg-[#f5f6f2] text-[#25352b]">
      {/* MOBILE TOP BAR */}
      <div className="z-40 flex shrink-0 items-center justify-between border-b border-[#e7e8e1] bg-white px-4 py-3 lg:hidden">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#a7894e]">
            Saffron & Sage
          </p>
          <p className="text-sm font-semibold text-[#25352b]">
            Admin Panel
          </p>
        </div>

        <button
          type="button"
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="rounded-xl border border-[#e5e7e0] px-4 py-2 text-sm font-semibold text-[#344439]"
          aria-label="Toggle navigation"
          aria-expanded={sidebarOpen}
        >
          {sidebarOpen ? "Close ✕" : "☰ Menu"}
        </button>
      </div>

      <div className="flex min-h-0 flex-1 overflow-hidden">
        {/* SIDEBAR */}
        <aside
          className={`fixed inset-y-0 left-0 z-50 flex h-screen w-[270px] shrink-0 flex-col overflow-y-auto bg-[#1c2a22] text-white shadow-xl transition-transform duration-300 lg:static lg:translate-x-0 ${
            sidebarOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          {/* BRAND */}
          <div className="shrink-0 border-b border-white/10 px-6 py-7">
            <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#d6b77a]">
              Saffron & Sage
            </p>

            <h1 className="mt-2 text-xl font-semibold tracking-tight">
              Admin Panel
            </h1>

            <p className="mt-1 text-xs text-white/45">
              Restaurant management
            </p>
          </div>

          {/* WORKSPACE NAVIGATION */}
          <div className="px-5 pt-7">
            <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-white/35">
              Workspace
            </p>

            <nav className="space-y-1">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateTo(item.id)}
                  aria-current={
                    activeSection === item.id ? "page" : undefined
                  }
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium transition ${
                    activeSection === item.id
                      ? "bg-[#d6b77a] text-[#1c2a22] shadow-sm"
                      : "text-white/65 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <span className="w-6 text-center text-base">
                    {item.icon}
                  </span>
                  {item.label}
                </button>
              ))}
            </nav>
          </div>

          {/* ACCOUNT LINKS */}
          <div className="mt-7 border-t border-white/10 px-5 pt-6">
            <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-white/35">
              Account
            </p>

            <a
              href="/admin/staff"
              className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-white/65 transition hover:bg-white/5 hover:text-white"
            >
              <span className="w-6 text-center">♙</span>
              Manage Employees
            </a>

            <a
              href="/admin/password"
              className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-white/65 transition hover:bg-white/5 hover:text-white"
            >
              <span className="w-6 text-center">⚿</span>
              Change Password
            </a>

            <a
              href="/"
              className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-white/65 transition hover:bg-white/5 hover:text-white"
            >
              <span className="w-6 text-center">↗</span>
              View Website
            </a>
          </div>

          {/* ADMIN ACCOUNT */}
          <div className="mt-auto shrink-0 border-t border-white/10 p-5">
            <div className="mb-4 rounded-xl bg-white/5 p-3">
              <p className="text-[10px] uppercase tracking-wider text-white/40">
                Signed in as
              </p>

              <p className="mt-1 break-all text-xs font-medium text-white/85">
                {email}
              </p>

              <span className="mt-2 inline-flex rounded-full bg-green-400/10 px-2.5 py-1 text-[10px] font-semibold text-green-300">
                Administrator
              </span>
            </div>

            <button
              type="button"
              onClick={logout}
              className="w-full rounded-xl border border-red-300/20 px-4 py-3 text-sm font-semibold text-red-200 transition hover:bg-red-400/10"
            >
              Sign Out
            </button>

            <p className="mt-4 text-center text-[10px] text-white/30">
              Saffron & Sage · Admin
            </p>
          </div>
        </aside>

        {/* MOBILE SIDEBAR OVERLAY */}
        {sidebarOpen && (
          <button
            type="button"
            aria-label="Close navigation"
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          />
        )}

        {/* MAIN CONTENT AREA */}
        <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
          {/* DESKTOP HEADER */}
          <header className="z-30 hidden shrink-0 items-center justify-between border-b border-[#e7e8e1] bg-white/95 px-8 py-4 backdrop-blur lg:flex">
            <div>
              <p className="text-xs text-[#929891]">
                Saffron & Sage / Administration
              </p>

              <h2 className="mt-1 text-lg font-bold text-[#25352b]">
                Restaurant Dashboard
              </h2>
            </div>

            <div className="flex items-center gap-3">
              <span className="max-w-[220px] truncate text-xs text-[#858c85]">
                {email}
              </span>

              <a href="/" className={outlineButtonClass}>
                View Website ↗
              </a>
            </div>
          </header>

          {/* INDEPENDENTLY SCROLLABLE CONTENT */}
          <div className="min-h-0 flex-1 overflow-y-auto">
            <div className="mx-auto max-w-[1500px] space-y-8 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">

              {error && (
                <Message type="error">{error}</Message>
              )}

              {/* OVERVIEW */}
              {activeSection === "overview" && (
                <section>
                  <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
                    <SectionHeading
                      eyebrow="Overview"
                      title="Welcome back"
                      description="Here is a quick look at your restaurant's activity and menu."
                    />

                    <span className="rounded-full border border-[#e5e5dc] bg-white px-4 py-2 text-xs font-medium text-[#7b817b]">
                      Administration
                    </span>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <StatCard
                      label="Total Menu Items"
                      value={items.length}
                      detail="All dishes in your menu"
                    />

                    <StatCard
                      label="Total Orders"
                      value={orders.length}
                      detail="Orders currently loaded"
                      accent="blue"
                    />

                    <StatCard
                      label="Pending Orders"
                      value={orders.filter((o) => o.status === "pending").length}
                      detail="Awaiting action"
                      accent="yellow"
                    />

                    <StatCard
                      label="Reservations"
                      value={reservations.length}
                      detail="Total booking requests"
                      accent="green"
                    />
                  </div>

                  <div className="mt-6 grid gap-5 xl:grid-cols-2">
                    {/* ORDERS SNAPSHOT */}
                    <div className={`${cardClass} p-6`}>
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-wider text-[#a7894e]">
                            Orders snapshot
                          </p>

                          <h3 className="mt-1 text-lg font-bold">
                            Order activity
                          </h3>
                        </div>

                        <button
                          type="button"
                          onClick={() => navigateTo("orders")}
                          className="text-xs font-semibold text-[#a7894e] hover:underline"
                        >
                          View all →
                        </button>
                      </div>

                      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
                        {[
                          {
                            label: "Pending",
                            count: orders.filter((o) => o.status === "pending").length,
                          },
                          {
                            label: "Preparing",
                            count: orders.filter((o) => o.status === "preparing").length,
                          },
                          {
                            label: "Ready",
                            count: orders.filter((o) => o.status === "ready").length,
                          },
                          {
                            label: "Completed",
                            count: orders.filter((o) => o.status === "completed").length,
                          },
                        ].map((stat) => (
                          <div
                            key={stat.label}
                            className="rounded-xl bg-[#f7f7f3] p-4"
                          >
                            <p className="text-xs text-[#858c85]">
                              {stat.label}
                            </p>

                            <p className="mt-2 text-2xl font-bold text-[#344439]">
                              {stat.count}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* RESERVATION SNAPSHOT */}
                    <div className={`${cardClass} p-6`}>
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-wider text-[#a7894e]">
                            Bookings snapshot
                          </p>

                          <h3 className="mt-1 text-lg font-bold">
                            Reservation activity
                          </h3>
                        </div>

                        <button
                          type="button"
                          onClick={() => navigateTo("reservations")}
                          className="text-xs font-semibold text-[#a7894e] hover:underline"
                        >
                          View all →
                        </button>
                      </div>

                      <div className="mt-6 grid grid-cols-2 gap-3">
                        <div className="rounded-xl bg-[#f7f7f3] p-4">
                          <p className="text-xs text-[#858c85]">
                            Pending
                          </p>

                          <p className="mt-2 text-2xl font-bold text-amber-700">
                            {reservations.filter((r) => r.status === "pending").length}
                          </p>
                        </div>

                        <div className="rounded-xl bg-[#f7f7f3] p-4">
                          <p className="text-xs text-[#858c85]">
                            Confirmed
                          </p>

                          <p className="mt-2 text-2xl font-bold text-green-700">
                            {reservations.filter((r) => r.status === "confirmed").length}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* MENU CATEGORIES */}
                  <div className="mt-6">
                    <h3 className="mb-3 text-sm font-bold text-[#344439]">
                      Menu categories
                    </h3>

                    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                      {categories.map((category) => (
                        <div
                          key={category}
                          className={`${cardClass} flex items-center justify-between p-5`}
                        >
                          <div>
                            <p className="text-sm font-semibold">
                              {category}
                            </p>

                            <p className="mt-1 text-xs text-[#929891]">
                              Menu items
                            </p>
                          </div>

                          <span className="text-2xl font-bold text-[#a7894e]">
                            {items.filter((item) => item.category === category).length}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* QUICK ACTIONS */}
                  <div className={`${cardClass} mt-6 p-6`}>
                    <h3 className="text-lg font-bold">
                      Quick Actions
                    </h3>

                    <p className="mt-1 text-sm text-[#858c85]">
                      Quickly access the main areas of your restaurant.
                    </p>

                    <div className="mt-5 flex flex-wrap gap-3">
                      <button
                        type="button"
                        onClick={() => navigateTo("orders")}
                        className={goldButtonClass}
                      >
                        Manage Orders
                      </button>

                      <button
                        type="button"
                        onClick={() => navigateTo("reservations")}
                        className={outlineButtonClass}
                      >
                        View Reservations
                      </button>

                      <button
                        type="button"
                        onClick={() => navigateTo("menu")}
                        className={outlineButtonClass}
                      >
                        Manage Menu
                      </button>

                      <button
                        type="button"
                        onClick={() => navigateTo("settings")}
                        className={outlineButtonClass}
                      >
                        Restaurant Settings
                      </button>
                    </div>
                  </div>
                </section>
              )}

              {/* ORDERS */}
              {activeSection === "orders" && (
                <section>
                  <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
                    <SectionHeading
                      eyebrow="Customer orders"
                      title="Orders Management"
                      description="Review incoming orders and update their progress."
                    />

                    <button
                      type="button"
                      onClick={loadOrders}
                      disabled={loadingOrders}
                      className={outlineButtonClass}
                    >
                      {loadingOrders ? "Refreshing..." : "↻ Refresh Orders"}
                    </button>
                  </div>

                  <div className="mb-5 grid gap-4 sm:grid-cols-3">
                    <StatCard
                      label="Total Orders Loaded"
                      value={orders.length}
                    />

                    <StatCard
                      label="Pending Orders"
                      value={orders.filter((o) => o.status === "pending").length}
                      accent="yellow"
                    />

                    <StatCard
                      label="Completed Orders"
                      value={orders.filter((o) => o.status === "completed").length}
                      accent="green"
                    />
                  </div>

                  {ordersMessage && (
                    <div className="mb-4">
                      <Message>{ordersMessage}</Message>
                    </div>
                  )}

                  {ordersError && (
                    <div className="mb-4">
                      <Message type="error">{ordersError}</Message>
                    </div>
                  )}

                  {loadingOrders && orders.length === 0 ? (
                    <div className={`${cardClass} p-10 text-center text-sm text-[#858c85]`}>
                      Loading customer orders...
                    </div>
                  ) : orders.length === 0 ? (
                    <div className={`${cardClass} p-10 text-center`}>
                      <p className="text-lg font-semibold">
                        No orders yet
                      </p>

                      <p className="mt-2 text-sm text-[#858c85]">
                        New customer orders will appear here.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-5">
                      {orders.map((order) => (
                        <article
                          key={order.id}
                          className={`${cardClass} overflow-hidden`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#ededeb] bg-[#fcfcfa] p-5 md:px-6">
                            <div>
                              <p className="text-[11px] font-bold uppercase tracking-wider text-[#a7894e]">
                                Order number
                              </p>

                              <h3 className="mt-1 text-lg font-bold text-[#25352b]">
                                {order.order_number}
                              </h3>

                              <p className="mt-1 text-xs text-[#929891]">
                                {new Date(order.created_at).toLocaleString("en-PK", {
                                  dateStyle: "medium",
                                  timeStyle: "short",
                                })}
                              </p>
                            </div>

                            <div className="flex flex-wrap gap-2">
                              <span className={`rounded-full border px-3 py-1 text-xs font-semibold capitalize ${getStatusStyle(order.status)}`}>
                                {order.status}
                              </span>

                              <span className="rounded-full border border-[#e5e5dc] bg-white px-3 py-1 text-xs capitalize text-[#69736b]">
                                {order.order_type}
                              </span>
                            </div>
                          </div>

                          <div className="grid gap-7 p-5 md:grid-cols-2 md:p-6">
                            {/* CUSTOMER DETAILS */}
                            <div>
                              <h4 className="mb-4 text-sm font-bold text-[#344439]">
                                Customer Details
                              </h4>

                              <div className="space-y-4 text-sm">
                                <div>
                                  <p className="text-xs text-[#929891]">
                                    Customer Name
                                  </p>

                                  <p className="mt-1 font-semibold">
                                    {order.customer_name}
                                  </p>
                                </div>

                                <div>
                                  <p className="text-xs text-[#929891]">
                                    Phone Number
                                  </p>

                                  <a
                                    href={`tel:${order.customer_phone}`}
                                    className="mt-1 inline-block font-medium text-[#a7894e] hover:underline"
                                  >
                                    {order.customer_phone}
                                  </a>
                                </div>

                                <div>
                                  <p className="text-xs text-[#929891]">
                                    Address
                                  </p>

                                  <p className="mt-1 leading-6 text-[#59645c]">
                                    {order.order_type === "delivery"
                                      ? order.delivery_address || "No address provided"
                                      : "Customer will collect the order."}
                                  </p>
                                </div>

                                <div>
                                  <p className="text-xs text-[#929891]">
                                    Payment Method
                                  </p>

                                  <p className="mt-1 capitalize text-[#59645c]">
                                    {order.payment_method || "Not specified"}
                                  </p>
                                </div>

                                {order.instructions && (
                                  <div>
                                    <p className="text-xs text-[#929891]">
                                      Special Instructions
                                    </p>

                                    <p className="mt-1 leading-6 text-[#59645c]">
                                      {order.instructions}
                                    </p>
                                  </div>
                                )}
                              </div>
                            </div>

                            {/* ORDERED ITEMS */}
                            <div>
                              <h4 className="mb-4 text-sm font-bold text-[#344439]">
                                Ordered Items
                              </h4>

                              <div className="space-y-3">
                                {order.items?.map((item) => (
                                  <div
                                    key={item.id}
                                    className="flex items-center justify-between gap-3 border-b border-[#eeeeeb] pb-3 text-sm"
                                  >
                                    <div>
                                      <p className="font-semibold">
                                        {item.item_name}
                                      </p>

                                      <p className="mt-1 text-xs text-[#929891]">
                                        Rs. {formatPrice(item.unit_price)} × {item.quantity}
                                      </p>
                                    </div>

                                    <p className="whitespace-nowrap font-semibold text-[#344439]">
                                      Rs. {formatPrice(Number(item.unit_price) * item.quantity)}
                                    </p>
                                  </div>
                                ))}

                                {(!order.items || order.items.length === 0) && (
                                  <p className="text-sm text-[#929891]">
                                    No item details available.
                                  </p>
                                )}
                              </div>

                              <div className="mt-5 space-y-3 rounded-xl bg-[#f7f7f3] p-4 text-sm">
                                <div className="flex justify-between text-[#777f78]">
                                  <span>Subtotal</span>
                                  <span>
                                    Rs. {formatPrice(order.subtotal)}
                                  </span>
                                </div>

                                <div className="flex justify-between text-[#777f78]">
                                  <span>Delivery Fee</span>
                                  <span>
                                    Rs. {formatPrice(order.delivery_fee)}
                                  </span>
                                </div>

                                <div className="flex justify-between border-t border-[#e5e5dc] pt-3 font-bold">
                                  <span>Total Amount</span>

                                  <span className="text-lg text-[#a7894e]">
                                    Rs. {formatPrice(order.total_amount)}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* ORDER ACTIONS */}
                          <div className="flex flex-col gap-3 border-t border-[#ededeb] bg-[#fcfcfa] p-5 sm:flex-row sm:items-center sm:justify-between md:px-6">
                            <div>
                              <p className="text-sm font-bold">
                                Update Order Status
                              </p>

                              <p className="mt-1 text-xs text-[#929891]">
                                Select the latest progress of this order.
                              </p>
                            </div>

                            <select
                              value={order.status}
                              onChange={(e) =>
                                updateOrderStatus(order.id, e.target.value)
                              }
                              disabled={updatingOrderId === String(order.id)}
                              className={`${inputClass} sm:w-52`}
                            >
                              {orderStatuses.map((status) => (
                                <option key={status} value={status}>
                                  {status.charAt(0).toUpperCase() + status.slice(1)}
                                </option>
                              ))}
                            </select>

                            {updatingOrderId === String(order.id) && (
                              <span className="text-xs text-[#a7894e]">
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
                              className="rounded-xl border border-red-200 px-5 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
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
              )}

              {/* RESERVATIONS */}
              {activeSection === "reservations" && (
                <section>
                  <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
                    <SectionHeading
                      eyebrow="Table bookings"
                      title="Reservations Management"
                      description="View customer reservation requests and manage bookings."
                    />

                    <button
                      type="button"
                      onClick={loadReservations}
                      disabled={loadingReservations}
                      className={outlineButtonClass}
                    >
                      {loadingReservations
                        ? "Refreshing..."
                        : "↻ Refresh Reservations"}
                    </button>
                  </div>

                  <div className="mb-5 grid gap-4 sm:grid-cols-3">
                    <StatCard
                      label="Total Reservations"
                      value={reservations.length}
                    />

                    <StatCard
                      label="Pending Reservations"
                      value={reservations.filter((r) => r.status === "pending").length}
                      accent="yellow"
                    />

                    <StatCard
                      label="Confirmed Reservations"
                      value={reservations.filter((r) => r.status === "confirmed").length}
                      accent="green"
                    />
                  </div>

                  {reservationsMessage && (
                    <div className="mb-4">
                      <Message>{reservationsMessage}</Message>
                    </div>
                  )}

                  {reservationsError && (
                    <div className="mb-4">
                      <Message type="error">{reservationsError}</Message>
                    </div>
                  )}

                  {loadingReservations && reservations.length === 0 ? (
                    <div className={`${cardClass} p-10 text-center text-sm text-[#858c85]`}>
                      Loading reservations...
                    </div>
                  ) : reservations.length === 0 ? (
                    <div className={`${cardClass} p-10 text-center`}>
                      <p className="text-lg font-semibold">
                        No reservations yet
                      </p>

                      <p className="mt-2 text-sm text-[#858c85]">
                        New customer reservation requests will appear here.
                      </p>
                    </div>
                  ) : (
                    <div className="grid gap-5 md:grid-cols-2">
                      {reservations.map((reservation) => (
                        <article
                          key={reservation.id}
                          className={`${cardClass} overflow-hidden`}
                        >
                          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#ededeb] bg-[#fcfcfa] p-5">
                            <div>
                              <p className="text-[11px] font-bold uppercase tracking-wider text-[#a7894e]">
                                Reservation Request
                              </p>

                              <h3 className="mt-2 text-lg font-bold">
                                {reservation.customer_name}
                              </h3>

                              <p className="mt-1 text-xs text-[#929891]">
                                Submitted{" "}
                                {new Date(reservation.created_at).toLocaleString("en-PK", {
                                  dateStyle: "medium",
                                  timeStyle: "short",
                                })}
                              </p>
                            </div>

                            <span className={`rounded-full border px-3 py-1 text-xs font-semibold capitalize ${getStatusStyle(reservation.status)}`}>
                              {reservation.status}
                            </span>
                          </div>

                          <div className="space-y-4 p-5 text-sm">
                            <div>
                              <p className="text-xs text-[#929891]">
                                Phone Number
                              </p>

                              <a
                                href={`tel:${reservation.customer_phone}`}
                                className="mt-1 inline-block font-medium text-[#a7894e] hover:underline"
                              >
                                {reservation.customer_phone}
                              </a>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <p className="text-xs text-[#929891]">
                                  Reservation Date
                                </p>

                                <p className="mt-1 font-semibold">
                                  {String(reservation.reservation_date).slice(0, 10)}
                                </p>
                              </div>

                              <div>
                                <p className="text-xs text-[#929891]">
                                  Reservation Time
                                </p>

                                <p className="mt-1 font-semibold">
                                  {new Date(
                                    `1970-01-01T${String(reservation.reservation_time).slice(0, 5)}:00`
                                  ).toLocaleTimeString("en-PK", {
                                    hour: "numeric",
                                    minute: "2-digit",
                                  })}
                                </p>
                              </div>
                            </div>

                            <div>
                              <p className="text-xs text-[#929891]">
                                Number of Guests
                              </p>

                              <p className="mt-1 font-semibold">
                                {reservation.guests}{" "}
                                {reservation.guests === 1 ? "Guest" : "Guests"}
                              </p>
                            </div>

                            {reservation.special_request && (
                              <div>
                                <p className="text-xs text-[#929891]">
                                  Special Request
                                </p>

                                <p className="mt-1 leading-6 text-[#59645c]">
                                  {reservation.special_request}
                                </p>
                              </div>
                            )}
                          </div>

                          <div className="border-t border-[#ededeb] bg-[#fcfcfa] p-5">
                            <label className="mb-2 block text-sm font-semibold">
                              Update Reservation Status
                            </label>

                            <select
                              value={reservation.status}
                              onChange={(event) =>
                                updateReservationStatus(
                                  reservation.id,
                                  event.target.value
                                )
                              }
                              disabled={
                                updatingReservationId === String(reservation.id)
                              }
                              className={inputClass}
                            >
                              <option value="pending">Pending</option>
                              <option value="confirmed">Confirmed</option>
                              <option value="cancelled">Cancelled</option>
                            </select>

                            {updatingReservationId === String(reservation.id) && (
                              <p className="mt-2 text-xs text-[#a7894e]">
                                Updating...
                              </p>
                            )}

                            <button
                              type="button"
                              onClick={() => deleteReservation(reservation)}
                              disabled={
                                deletingReservationId === String(reservation.id) ||
                                updatingReservationId === String(reservation.id)
                              }
                              className="mt-4 w-full rounded-xl border border-red-200 px-5 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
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
              )}

              {/* MENU MANAGEMENT */}
              {activeSection === "menu" && (
                <section>
                  <div className="mb-6">
                    <SectionHeading
                      eyebrow="Menu control"
                      title="Menu Management"
                      description="Add new dishes, update existing items and control availability."
                    />
                  </div>

                  {/* ADD / EDIT FORM */}
                  <div className={`${cardClass} p-5 sm:p-7`}>
                    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h3 className="text-lg font-bold">
                          {editingId ? "Edit Menu Item" : "Add New Menu Item"}
                        </h3>

                        <p className="mt-1 text-xs text-[#929891]">
                          Fill in the dish details below.
                        </p>
                      </div>

                      {editingId !== null && (
                        <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
                          Editing item
                        </span>
                      )}
                    </div>

                    <form
                      onSubmit={handleSubmit}
                      className="grid gap-5 md:grid-cols-2"
                    >
                      <div>
                        <label className="mb-2 block text-sm font-semibold text-[#59645c]">
                          Dish Name
                        </label>

                        <input
                          name="name"
                          value={form.name}
                          onChange={handleChange}
                          required
                          placeholder="Enter dish name"
                          className={inputClass}
                        />
                      </div>

                      <div>
                        <label className="mb-2 block text-sm font-semibold text-[#59645c]">
                          Price (Rs.)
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
                          className={inputClass}
                        />
                      </div>

                      <div>
                        <label className="mb-2 block text-sm font-semibold text-[#59645c]">
                          Category
                        </label>

                        <select
                          name="category"
                          value={form.category}
                          onChange={handleChange}
                          className={inputClass}
                        >
                          {categories.map((category) => (
                            <option key={category} value={category}>
                              {category}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="mb-2 block text-sm font-semibold text-[#59645c]">
                          Dish Image
                        </label>

                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          onChange={handleImageChange}
                          className="w-full rounded-xl border border-[#e5e7eb] bg-white px-3 py-3 text-sm text-[#59645c] file:mr-3 file:rounded-lg file:border-0 file:bg-[#f1eadb] file:px-3 file:py-2 file:font-semibold file:text-[#705b32]"
                        />

                        <p className="mt-2 text-xs text-[#929891]">
                          JPG, PNG or WEBP. Maximum size: 5MB.
                        </p>

                        {imageFile && (
                          <p className="mt-2 text-xs text-[#a7894e]">
                            Selected: {imageFile.name}
                          </p>
                        )}

                        {!imageFile && form.image_url && (
                          <div className="mt-3">
                            <p className="mb-2 text-xs text-[#929891]">
                              Current image
                            </p>

                            <img
                              src={form.image_url}
                              alt="Current dish"
                              className="h-28 w-36 rounded-xl border border-[#e5e5dc] object-cover"
                            />
                          </div>
                        )}
                      </div>

                      <div className="md:col-span-2">
                        <label className="mb-2 block text-sm font-semibold text-[#59645c]">
                          Description
                        </label>

                        <textarea
                          name="description"
                          value={form.description}
                          onChange={handleChange}
                          required
                          rows={3}
                          placeholder="Describe the dish..."
                          className={inputClass}
                        />
                      </div>

                      <div className="flex flex-wrap gap-3 md:col-span-2">
                        <button
                          type="submit"
                          disabled={saving || uploading}
                          className={goldButtonClass}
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
                            className={outlineButtonClass}
                          >
                            Cancel Edit
                          </button>
                        )}
                      </div>
                    </form>

                    {message && (
                      <div className="mt-5">
                        <Message>{message}</Message>
                      </div>
                    )}

                    {error && (
                      <div className="mt-5">
                        <Message type="error">{error}</Message>
                      </div>
                    )}
                  </div>

                  {/* EXISTING MENU ITEMS */}
                  <div className="mb-5 mt-10 flex flex-wrap items-end justify-between gap-3">
                    <div>
                      <h3 className="text-xl font-bold text-[#25352b]">
                        Manage Existing Dishes
                      </h3>

                      <p className="mt-1 text-sm text-[#858c85]">
                        Edit, remove or change availability of your menu items.
                      </p>
                    </div>

                    <span className="rounded-full bg-white px-4 py-2 text-xs font-semibold text-[#69736b] shadow-sm">
                      {items.length} menu items
                    </span>
                  </div>

                  {items.length === 0 ? (
                    <div className={`${cardClass} p-10 text-center text-sm text-[#858c85]`}>
                      No menu items found. Add your first dish above.
                    </div>
                  ) : (
                    <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                      {items.map((item) => (
                        <article
                          key={item.id}
                          className={`${cardClass} overflow-hidden transition hover:-translate-y-0.5 hover:shadow-md`}
                        >
                          {item.image_url ? (
                            <div className="h-48 w-full overflow-hidden bg-[#f1f1ec]">
                              <img
                                src={item.image_url}
                                alt={item.name}
                                loading="lazy"
                                className="h-full w-full object-cover transition duration-500 hover:scale-105"
                              />
                            </div>
                          ) : (
                            <div className="flex h-40 items-center justify-center bg-[#f7f7f3] text-sm text-[#929891]">
                              No image available
                            </div>
                          )}

                          <div className="p-5">
                            <div className="flex flex-wrap items-start justify-between gap-3">
                              <div>
                                <span className="rounded-full bg-[#f4efe4] px-3 py-1 text-xs font-semibold text-[#947640]">
                                  {item.category}
                                </span>

                                <h3 className="mt-3 text-lg font-bold text-[#25352b]">
                                  {item.name}
                                </h3>
                              </div>

                              <p className="font-bold text-[#a7894e]">
                                Rs. {Number(item.price).toLocaleString("en-PK")}
                              </p>
                            </div>

                            <p className="mt-3 min-h-12 text-sm leading-6 text-[#858c85]">
                              {item.description}
                            </p>

                            <div className="mt-4">
                              <span
                                className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${
                                  item.is_available
                                    ? "border-green-200 bg-green-50 text-green-700"
                                    : "border-red-200 bg-red-50 text-red-700"
                                }`}
                              >
                                {item.is_available
                                  ? "Available"
                                  : "Unavailable"}
                              </span>
                            </div>

                            <div className="mt-5 flex flex-wrap gap-2 border-t border-[#eeeeeb] pt-4">
                              <button
                                type="button"
                                onClick={() => toggleAvailability(item)}
                                disabled={updatingAvailabilityId === item.id}
                                className={`rounded-lg border px-3 py-2 text-xs font-semibold disabled:opacity-50 ${
                                  item.is_available
                                    ? "border-amber-200 text-amber-700 hover:bg-amber-50"
                                    : "border-green-200 text-green-700 hover:bg-green-50"
                                }`}
                              >
                                {updatingAvailabilityId === item.id
                                  ? "Updating..."
                                  : item.is_available
                                    ? "Mark Unavailable"
                                    : "Mark Available"}
                              </button>

                              <button
                                type="button"
                                onClick={() => startEditing(item)}
                                className="rounded-lg border border-[#dedfd8] px-4 py-2 text-xs font-semibold text-[#344439] transition hover:bg-[#f7f7f3]"
                              >
                                Edit
                              </button>

                              <button
                                type="button"
                                onClick={() => deleteItem(item.id)}
                                className="rounded-lg border border-red-200 px-4 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50"
                              >
                                Delete
                              </button>
                            </div>
                          </div>
                        </article>
                      ))}
                    </div>
                  )}
                </section>
              )}

              {/* RESTAURANT SETTINGS */}
              {activeSection === "settings" && (
                <section>
                  <div className="mb-6">
                    <SectionHeading
                      eyebrow="Restaurant configuration"
                      title="Restaurant Settings"
                      description="Manage delivery charges, contact information and opening hours."
                    />
                  </div>

                  {/* DELIVERY FEE */}
                  <div className={`${cardClass} p-5 sm:p-7`}>
                    <div>
                      <h3 className="text-lg font-bold">
                        Delivery Fee
                      </h3>

                      <p className="mt-1 text-sm text-[#858c85]">
                        Set the fixed delivery charge for customer orders.
                      </p>
                    </div>

                    <form
                      onSubmit={saveDeliveryFee}
                      className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-end"
                    >
                      <div className="w-full sm:max-w-xs">
                        <label className="mb-2 block text-sm font-semibold text-[#59645c]">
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
                          className={inputClass}
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={savingDeliveryFee}
                        className={goldButtonClass}
                      >
                        {savingDeliveryFee
                          ? "Saving..."
                          : "Save Delivery Fee"}
                      </button>
                    </form>

                    <p className="mt-4 text-sm text-[#858c85]">
                      Current saved fee:{" "}
                      <span className="font-bold text-[#a7894e]">
                        Rs. {Number(deliveryFee || 0).toLocaleString("en-PK")}
                      </span>
                    </p>

                    {deliveryMessage && (
                      <div className="mt-4">
                        <Message>{deliveryMessage}</Message>
                      </div>
                    )}

                    {deliveryError && (
                      <div className="mt-4">
                        <Message type="error">{deliveryError}</Message>
                      </div>
                    )}
                  </div>

                  {/* RESTAURANT INFORMATION */}
                  <div className={`${cardClass} mt-5 p-5 sm:p-7`}>
                    <h3 className="text-lg font-bold">
                      Contact & Opening Information
                    </h3>

                    <p className="mt-1 text-sm text-[#858c85]">
                      Update your restaurant contact details, location and opening hours.
                    </p>

                    <form
                      onSubmit={saveRestaurantInfo}
                      className="mt-6 grid gap-5 md:grid-cols-2"
                    >
                      <div>
                        <label className="mb-2 block text-sm font-semibold text-[#59645c]">
                          Restaurant Phone Number
                        </label>

                        <input
                          type="tel"
                          value={restaurantPhone}
                          onChange={(e) => setRestaurantPhone(e.target.value)}
                          maxLength={50}
                          placeholder="Enter restaurant phone number"
                          className={inputClass}
                        />
                      </div>

                      <div>
                        <label className="mb-2 block text-sm font-semibold text-[#59645c]">
                          Restaurant Location / Address
                        </label>

                        <input
                          type="text"
                          value={restaurantAddress}
                          onChange={(e) => setRestaurantAddress(e.target.value)}
                          maxLength={1000}
                          placeholder="Enter restaurant address"
                          className={inputClass}
                        />
                      </div>

                      <div className="md:col-span-2">
                        <label className="mb-2 block text-sm font-semibold text-[#59645c]">
                          Opening Hours
                        </label>

                        <textarea
                          value={openingHours}
                          onChange={(e) => setOpeningHours(e.target.value)}
                          maxLength={500}
                          rows={4}
                          placeholder={"Monday - Sunday: 12:00 PM - 11:00 PM"}
                          className={inputClass}
                        />

                        <p className="mt-2 text-xs text-[#929891]">
                          You can enter multiple lines for different days and timings.
                        </p>
                      </div>

                      <div className="md:col-span-2">
                        <button
                          type="submit"
                          disabled={savingRestaurantInfo}
                          className={goldButtonClass}
                        >
                          {savingRestaurantInfo
                            ? "Saving..."
                            : "Save Restaurant Information"}
                        </button>
                      </div>
                    </form>

                    {restaurantInfoMessage && (
                      <div className="mt-5">
                        <Message>{restaurantInfoMessage}</Message>
                      </div>
                    )}

                    {restaurantInfoError && (
                      <div className="mt-5">
                        <Message type="error">{restaurantInfoError}</Message>
                      </div>
                    )}
                  </div>
                </section>
              )}

              {/* FOOTER */}
              <footer className="border-t border-[#e4e5de] py-7 text-center">
                <p className="text-xs text-[#929891]">
                  Saffron & Sage · Restaurant Administration
                </p>

                <p className="mt-2 text-[11px] text-[#a4aaa3]">
                  Manage your restaurant operations from one place.
                </p>
              </footer>

            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
