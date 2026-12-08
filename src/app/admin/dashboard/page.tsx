
"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import DashboardSidebar from "./components/DashboardSidebar";
import DashboardSections from "./components/DashboardSections";

import type {
  MenuItem,
  Order,
  Reservation,
} from "./components/dashboard-types";

type MenuForm = {
  name: string;
  price: string;
  description: string;
  category: string;
  image_url: string;
};

const initialForm: MenuForm = {
  name: "",
  price: "",
  description: "",
  category: "Starters",
  image_url: "",
};

async function getErrorMessage(response: Response) {
  try {
    const data = await response.json();
    return data.error || data.message || "Something went wrong.";
  } catch {
    return "Something went wrong. Please try again.";
  }
}

export default function AdminDashboardPage() {
  const router = useRouter();

  // General dashboard state
  const [adminEmail, setAdminEmail] = useState("");
  const [activeSection, setActiveSection] = useState("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // Menu state
  const [items, setItems] = useState<MenuItem[]>([]);
  const [form, setForm] = useState<MenuForm>(initialForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [updatingAvailabilityId, setUpdatingAvailabilityId] =
    useState<number | null>(null);

  // Orders state
  const [orders, setOrders] = useState<Order[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [ordersError, setOrdersError] = useState("");
  const [ordersMessage, setOrdersMessage] = useState("");
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(
    null
  );
  const [deletingOrderId, setDeletingOrderId] = useState<string | null>(
    null
  );

  // Reservations state
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loadingReservations, setLoadingReservations] = useState(false);
  const [reservationsError, setReservationsError] = useState("");
  const [reservationsMessage, setReservationsMessage] = useState("");
  const [updatingReservationId, setUpdatingReservationId] =
    useState<string | null>(null);
  const [deletingReservationId, setDeletingReservationId] =
    useState<string | null>(null);

  // Restaurant settings state
  const [deliveryFee, setDeliveryFee] = useState("0");
  const [savingDeliveryFee, setSavingDeliveryFee] = useState(false);
  const [deliveryMessage, setDeliveryMessage] = useState("");
  const [deliveryError, setDeliveryError] = useState("");

  const [restaurantPhone, setRestaurantPhone] = useState("");
  const [whatsappPhone, setWhatsappPhone] = useState("");
  const [restaurantAddress, setRestaurantAddress] = useState("");
  const [openingHours, setOpeningHours] = useState("");
  const [savingRestaurantInfo, setSavingRestaurantInfo] = useState(false);
  const [restaurantInfoMessage, setRestaurantInfoMessage] = useState("");
  const [restaurantInfoError, setRestaurantInfoError] = useState("");

  // Load menu
  const loadMenu = useCallback(async () => {
    try {
      const response = await fetch("/api/menu", {
        cache: "no-store",
      });

      if (!response.ok) {
        throw new Error(await getErrorMessage(response));
      }

      const data = await response.json();
      setItems(Array.isArray(data) ? data : data.items ?? []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load menu items."
      );
    }
  }, []);

  // Load orders
  const loadOrders = useCallback(async () => {
    setLoadingOrders(true);
    setOrdersError("");

    try {
      const response = await fetch("/api/admin/orders", {
        cache: "no-store",
      });

      if (!response.ok) {
        throw new Error(await getErrorMessage(response));
      }

      const data = await response.json();

      setOrders(
        Array.isArray(data)
          ? data
          : data.orders ?? data.data ?? []
      );
    } catch (err) {
      setOrdersError(
        err instanceof Error ? err.message : "Unable to load orders."
      );
    } finally {
      setLoadingOrders(false);
    }
  }, []);

  // Load reservations
  const loadReservations = useCallback(async () => {
    setLoadingReservations(true);
    setReservationsError("");

    try {
      const response = await fetch("/api/admin/reservations", {
        cache: "no-store",
      });

      if (!response.ok) {
        throw new Error(await getErrorMessage(response));
      }

      const data = await response.json();

      setReservations(
        Array.isArray(data)
          ? data
          : data.reservations ?? data.data ?? []
      );
    } catch (err) {
      setReservationsError(
        err instanceof Error
          ? err.message
          : "Unable to load reservations."
      );
    } finally {
      setLoadingReservations(false);
    }
  }, []);

  // Load restaurant settings
  const loadSettings = useCallback(async () => {
    try {
      const response = await fetch("/api/admin/settings", {
        cache: "no-store",
      });

      if (!response.ok) {
        throw new Error(await getErrorMessage(response));
      }

      const data = await response.json();
      const settings = data.settings ?? data;

      setDeliveryFee(String(settings.delivery_fee ?? 0));
      setRestaurantPhone(settings.phone ?? "");
      setWhatsappPhone(settings.whatsapp_phone ?? "");
      setRestaurantAddress(settings.address ?? "");
      setOpeningHours(settings.opening_hours ?? "");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load restaurant settings."
      );
    }
  }, []);

  // Initial authentication and dashboard loading
  useEffect(() => {
    let cancelled = false;

    async function initialize() {
      setInitialLoading(true);

      try {
        const response = await fetch("/api/admin/me", {
          cache: "no-store",
        });

        if (!response.ok) {
          router.replace("/login");
          return;
        }

        const data = await response.json();

        if (cancelled) return;

        const admin = data.admin ?? data.user ?? data;
        setAdminEmail(admin.email ?? "");

        await Promise.all([
          loadMenu(),
          loadSettings(),
          loadOrders(),
          loadReservations(),
        ]);
      } catch {
        if (!cancelled) {
          router.replace("/login");
        }
      } finally {
        if (!cancelled) {
          setInitialLoading(false);
        }
      }
    }

    initialize();

    return () => {
      cancelled = true;
    };
  }, [router, loadMenu, loadSettings, loadOrders, loadReservations]);

  // Navigate between dashboard sections
  const navigateTo = (id: string) => {
    setActiveSection(id);
    setSidebarOpen(false);
    setError("");
    setMessage("");

    if (id === "orders") {
      loadOrders();
    }

    if (id === "reservations") {
      loadReservations();
    }
  };

  // Logout
  const handleLogout = async () => {
    try {
      await fetch("/api/admin/logout", {
        method: "POST",
      });
    } finally {
      router.replace("/login");
      router.refresh();
    }
  };

  // Menu form input changes
  const handleChange = (
    event: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Menu image validation
  const handleImageChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    if (!file) {
      setImageFile(null);
      return;
    }

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      setError("Please select a JPG, PNG or WEBP image.");
      event.target.value = "";
      setImageFile(null);
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must not exceed 5MB.");
      event.target.value = "";
      setImageFile(null);
      return;
    }

    setError("");
    setImageFile(file);
  };

  // Reset menu form
  const resetForm = () => {
    setForm(initialForm);
    setEditingId(null);
    setImageFile(null);
    setMessage("");

    const fileInput = document.querySelector<HTMLInputElement>(
      'input[type="file"]'
    );

    if (fileInput) {
      fileInput.value = "";
    }
  };

  // Start editing menu item
  const startEditing = (item: MenuItem) => {
    setEditingId(item.id);

    setForm({
      name: item.name,
      price: String(item.price),
      description: item.description,
      category: item.category,
      image_url: item.image_url ?? "",
    });

    setImageFile(null);
    setMessage("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // Upload selected image
  const uploadMenuImage = async (): Promise<string | null> => {
    if (!imageFile) return null;

    setUploading(true);

    try {
      const formData = new FormData();
      formData.append("file", imageFile);

      const response = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error(await getErrorMessage(response));
      }

      const data = await response.json();

      const imageUrl =
        data.image_url ?? data.url ?? data.secure_url;

      if (!imageUrl) {
        throw new Error("Image upload did not return an image URL.");
      }

      return imageUrl;
    } finally {
      setUploading(false);
    }
  };

  // Add or update menu item
  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setError("");
    setMessage("");

    if (!form.name.trim() || !form.description.trim()) {
      setError("Please complete all required menu fields.");
      return;
    }

    const price = Number(form.price);

    if (!Number.isFinite(price) || price <= 0) {
      setError("Please enter a valid price greater than zero.");
      return;
    }

    setSaving(true);

    try {
      let imageUrl = form.image_url;

      if (imageFile) {
        const uploadedUrl = await uploadMenuImage();

        if (!uploadedUrl) {
          throw new Error("Unable to upload the selected image.");
        }

        imageUrl = uploadedUrl;
      }

      const payload = {
        ...(editingId !== null ? { id: editingId } : {}),
        name: form.name.trim(),
        price,
        description: form.description.trim(),
        category: form.category,
        image_url: imageUrl || null,
      };

      const response = await fetch("/api/menu", {
        method: editingId !== null ? "PATCH" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(await getErrorMessage(response));
      }

      setMessage(
        editingId !== null
          ? "Menu item updated successfully."
          : "Menu item added successfully."
      );

      resetForm();
      await loadMenu();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to save menu item."
      );
    } finally {
      setSaving(false);
    }
  };

  // Toggle menu item availability
  const toggleAvailability = async (item: MenuItem) => {
    setError("");
    setMessage("");
    setUpdatingAvailabilityId(item.id);

    try {
      const response = await fetch("/api/menu", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: item.id,
          is_available: !item.is_available,
        }),
      });

      if (!response.ok) {
        throw new Error(await getErrorMessage(response));
      }

      setMessage(
        item.is_available
          ? "Menu item marked unavailable."
          : "Menu item marked available."
      );

      await loadMenu();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update availability."
      );
    } finally {
      setUpdatingAvailabilityId(null);
    }
  };

  // Delete menu item
  const deleteItem = async (id: number) => {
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

      if (!response.ok) {
        throw new Error(await getErrorMessage(response));
      }

      if (editingId === id) {
        resetForm();
      }

      setMessage("Menu item deleted successfully.");
      await loadMenu();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to delete menu item."
      );
    }
  };

  // Update order status
  const updateOrderStatus = async (
    id: number | string,
    status: string
  ) => {
    const key = String(id);

    setUpdatingOrderId(key);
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
          status,
        }),
      });

      if (!response.ok) {
        throw new Error(await getErrorMessage(response));
      }

      setOrdersMessage("Order status updated successfully.");
      await loadOrders();
    } catch (err) {
      setOrdersError(
        err instanceof Error
          ? err.message
          : "Unable to update order status."
      );
    } finally {
      setUpdatingOrderId(null);
    }
  };

  // Delete order
  const deleteOrder = async (order: Order) => {
    const confirmed = window.confirm(
      `Delete order ${order.order_number} and its associated items? This action cannot be undone.`
    );

    if (!confirmed) return;

    const key = String(order.id);

    setDeletingOrderId(key);
    setOrdersError("");
    setOrdersMessage("");

    try {
      const response = await fetch("/api/admin/orders", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ id: order.id }),
      });

      if (!response.ok) {
        throw new Error(await getErrorMessage(response));
      }

      setOrdersMessage("Order deleted successfully.");
      await loadOrders();
    } catch (err) {
      setOrdersError(
        err instanceof Error
          ? err.message
          : "Unable to delete order."
      );
    } finally {
      setDeletingOrderId(null);
    }
  };

  // Update reservation status
  const updateReservationStatus = async (
    id: number | string,
    status: string
  ) => {
    const key = String(id);

    setUpdatingReservationId(key);
    setReservationsError("");
    setReservationsMessage("");

    try {
      const response = await fetch("/api/admin/reservations", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id,
          status,
        }),
      });

      if (!response.ok) {
        throw new Error(await getErrorMessage(response));
      }

      setReservationsMessage(
        "Reservation status updated successfully."
      );

      await loadReservations();
    } catch (err) {
      setReservationsError(
        err instanceof Error
          ? err.message
          : "Unable to update reservation status."
      );
    } finally {
      setUpdatingReservationId(null);
    }
  };

  // Delete reservation
  const deleteReservation = async (
    reservation: Reservation
  ) => {
    const confirmed = window.confirm(
      `Delete the reservation for ${reservation.customer_name}?`
    );

    if (!confirmed) return;

    const key = String(reservation.id);

    setDeletingReservationId(key);
    setReservationsError("");
    setReservationsMessage("");

    try {
      const response = await fetch("/api/admin/reservations", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: reservation.id,
        }),
      });

      if (!response.ok) {
        throw new Error(await getErrorMessage(response));
      }

      setReservationsMessage("Reservation deleted successfully.");
      await loadReservations();
    } catch (err) {
      setReservationsError(
        err instanceof Error
          ? err.message
          : "Unable to delete reservation."
      );
    } finally {
      setDeletingReservationId(null);
    }
  };

  // Save delivery fee
  const saveDeliveryFee = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setDeliveryMessage("");
    setDeliveryError("");

    const fee = Number(deliveryFee);

    if (
      !Number.isFinite(fee) ||
      fee < 0 ||
      fee > 100000
    ) {
      setDeliveryError(
        "Delivery fee must be between Rs. 0 and Rs. 100,000."
      );
      return;
    }

    setSavingDeliveryFee(true);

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

      if (!response.ok) {
        throw new Error(await getErrorMessage(response));
      }

      setDeliveryMessage("Delivery fee saved successfully.");
    } catch (err) {
      setDeliveryError(
        err instanceof Error
          ? err.message
          : "Unable to save delivery fee."
      );
    } finally {
      setSavingDeliveryFee(false);
    }
  };

  // Save restaurant contact information
  const saveRestaurantInfo = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setRestaurantInfoMessage("");
    setRestaurantInfoError("");

    if (restaurantPhone.length > 50) {
      setRestaurantInfoError(
        "Phone number cannot exceed 50 characters."
      );
      return;
    }

    if (whatsappPhone.trim() !== "" && !/^\d{10,15}$/.test(whatsappPhone.trim())) {
      setRestaurantInfoError(
        "Enter a valid WhatsApp number with country code, digits only. Example: 923001234567"
      );
      return;
    }

    if (restaurantAddress.length > 1000) {
      setRestaurantInfoError(
        "Address cannot exceed 1000 characters."
      );
      return;
    }

    if (openingHours.length > 500) {
      setRestaurantInfoError(
        "Opening hours cannot exceed 500 characters."
      );
      return;
    }

    setSavingRestaurantInfo(true);

    try {
      const response = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          phone: restaurantPhone,
          whatsapp_phone: whatsappPhone.trim(),
          address: restaurantAddress,
          opening_hours: openingHours,
        }),
      });

      if (!response.ok) {
        throw new Error(await getErrorMessage(response));
      }

      setRestaurantInfoMessage(
        "Restaurant information saved successfully."
      );
    } catch (err) {
      setRestaurantInfoError(
        err instanceof Error
          ? err.message
          : "Unable to save restaurant information."
      );
    } finally {
      setSavingRestaurantInfo(false);
    }
  };

  // Initial loading screen
  if (initialLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f7f7f3]">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-[#e7dfcf] border-t-[#a7894e]" />
          <p className="mt-4 text-sm font-medium text-[#69736b]">
            Loading Saffron & Sage Dashboard...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f7f7f3] text-[#344439]">
      <DashboardSidebar
        email={adminEmail}
        activeSection={activeSection}
        sidebarOpen={sidebarOpen}
        onNavigate={navigateTo}
        onClose={() => setSidebarOpen(false)}
        onLogout={handleLogout}
      />

      <div className="min-h-screen lg:pl-72">
        {/* Dashboard top bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#e9e9e2] bg-white/95 px-4 backdrop-blur sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg border border-[#e5e5dc] p-2 text-[#344439] transition hover:bg-[#f7f7f3] lg:hidden"
              aria-label="Open navigation"
            >
              <svg
                viewBox="0 0 24 24"
                className="h-5 w-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <path
                  strokeLinecap="round"
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
            </button>

            <div>
              <p className="text-sm font-bold text-[#344439]">
                Saffron & Sage
              </p>
              <p className="text-[11px] text-[#929891]">
                Restaurant Administration
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => router.push("/")}
            className="rounded-lg border border-[#e5e5dc] px-3 py-2 text-xs font-semibold text-[#69736b] transition hover:bg-[#f7f7f3] sm:px-4 sm:text-sm"
          >
            View Website
          </button>
        </header>

        {/* Dashboard content */}
        <main className="mx-auto w-full max-w-[1600px] p-4 sm:p-6 lg:p-8">
          <DashboardSections
            activeSection={activeSection}
            navigateTo={navigateTo}
            error={error}
            message={message}
            setMessage={setMessage}
            setError={setError}
            items={items}
            orders={orders}
            reservations={reservations}
            loadingOrders={loadingOrders}
            ordersError={ordersError}
            ordersMessage={ordersMessage}
            updatingOrderId={updatingOrderId}
            deletingOrderId={deletingOrderId}
            loadOrders={loadOrders}
            updateOrderStatus={updateOrderStatus}
            deleteOrder={deleteOrder}
            loadingReservations={loadingReservations}
            reservationsError={reservationsError}
            reservationsMessage={reservationsMessage}
            updatingReservationId={updatingReservationId}
            deletingReservationId={deletingReservationId}
            loadReservations={loadReservations}
            updateReservationStatus={updateReservationStatus}
            deleteReservation={deleteReservation}
            form={form}
            setForm={setForm}
            imageFile={imageFile}
            setImageFile={setImageFile}
            editingId={editingId}
            saving={saving}
            uploading={uploading}
            updatingAvailabilityId={updatingAvailabilityId}
            handleChange={handleChange}
            handleImageChange={handleImageChange}
            handleSubmit={handleSubmit}
            resetForm={resetForm}
            startEditing={startEditing}
            toggleAvailability={toggleAvailability}
            deleteItem={deleteItem}
            deliveryFee={deliveryFee}
            setDeliveryFee={setDeliveryFee}
            savingDeliveryFee={savingDeliveryFee}
            deliveryMessage={deliveryMessage}
            deliveryError={deliveryError}
            saveDeliveryFee={saveDeliveryFee}
            restaurantPhone={restaurantPhone}
            setRestaurantPhone={setRestaurantPhone}
            whatsappPhone={whatsappPhone}
            setWhatsappPhone={setWhatsappPhone}
            restaurantAddress={restaurantAddress}
            setRestaurantAddress={setRestaurantAddress}
            openingHours={openingHours}
            setOpeningHours={setOpeningHours}
            savingRestaurantInfo={savingRestaurantInfo}
            restaurantInfoMessage={restaurantInfoMessage}
            restaurantInfoError={restaurantInfoError}
            saveRestaurantInfo={saveRestaurantInfo}
          />
        </main>

        <footer className="border-t border-[#e9e9e2] bg-white px-6 py-5 text-center text-xs text-[#929891]">
          © {new Date().getFullYear()} Saffron & Sage. Admin Dashboard.
        </footer>
      </div>
    </div>
  );
}
