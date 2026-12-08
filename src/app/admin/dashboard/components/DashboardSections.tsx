
"use client";

import type { ChangeEvent, FormEvent } from "react";
import type {
  MenuItem,
  Order,
  Reservation,
} from "./dashboard-types";

import {
  categories,
  orderStatuses,
  emptyForm,
  inputClass,
  cardClass,
  goldButtonClass,
  outlineButtonClass,
  formatPrice,
  getStatusStyle,
  SectionHeading,
  StatCard,
  Message,
} from "./DashboardUI";

type MenuForm = {
  name: string;
  price: string;
  description: string;
  category: string;
  image_url: string;
};

type DashboardSectionsProps = {
  activeSection: string;
  navigateTo: (id: string) => void;

  error: string;
  message: string;
  setMessage: (value: string) => void;
  setError: (value: string) => void;

  items: MenuItem[];
  orders: Order[];
  reservations: Reservation[];

  loadingOrders: boolean;
  ordersError: string;
  ordersMessage: string;
  updatingOrderId: string | null;
  deletingOrderId: string | null;
  loadOrders: () => Promise<void>;
  updateOrderStatus: (
    id: number | string,
    status: string
  ) => Promise<void>;
  deleteOrder: (order: Order) => Promise<void>;

  loadingReservations: boolean;
  reservationsError: string;
  reservationsMessage: string;
  updatingReservationId: string | null;
  deletingReservationId: string | null;
  loadReservations: () => Promise<void>;
  updateReservationStatus: (
    id: number | string,
    status: string
  ) => Promise<void>;
  deleteReservation: (
    reservation: Reservation
  ) => Promise<void>;

  form: MenuForm;
  setForm: React.Dispatch<React.SetStateAction<MenuForm>>;
  imageFile: File | null;
  setImageFile: (file: File | null) => void;
  editingId: number | null;
  saving: boolean;
  uploading: boolean;
  updatingAvailabilityId: number | null;
  handleChange: (
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => void;
  handleImageChange: (event: ChangeEvent<HTMLInputElement>) => void;
  handleSubmit: (event: FormEvent<HTMLFormElement>) => Promise<void>;
  resetForm: () => void;
  startEditing: (item: MenuItem) => void;
  toggleAvailability: (item: MenuItem) => Promise<void>;
  deleteItem: (id: number) => Promise<void>;

  deliveryFee: string;
  setDeliveryFee: (value: string) => void;
  savingDeliveryFee: boolean;
  deliveryMessage: string;
  deliveryError: string;
  saveDeliveryFee: (event: FormEvent<HTMLFormElement>) => Promise<void>;

  restaurantPhone: string;
  setRestaurantPhone: (value: string) => void;

  whatsappPhone: string;
  setWhatsappPhone: (value: string) => void;

  restaurantAddress: string;
  setRestaurantAddress: (value: string) => void;
  openingHours: string;
  setOpeningHours: (value: string) => void;
  savingRestaurantInfo: boolean;
  restaurantInfoMessage: string;
  restaurantInfoError: string;
  saveRestaurantInfo: (
    event: FormEvent<HTMLFormElement>
  ) => Promise<void>;
};

export default function DashboardSections({
  activeSection,
  navigateTo,
  error,
  message,
  items,
  orders,
  reservations,
  loadingOrders,
  ordersError,
  ordersMessage,
  updatingOrderId,
  deletingOrderId,
  loadOrders,
  updateOrderStatus,
  deleteOrder,
  loadingReservations,
  reservationsError,
  reservationsMessage,
  updatingReservationId,
  deletingReservationId,
  loadReservations,
  updateReservationStatus,
  deleteReservation,
  form,
  handleChange,
  handleImageChange,
  handleSubmit,
  resetForm,
  startEditing,
  toggleAvailability,
  deleteItem,
  imageFile,
  editingId,
  saving,
  uploading,
  updatingAvailabilityId,
  deliveryFee,
  setDeliveryFee,
  savingDeliveryFee,
  deliveryMessage,
  deliveryError,
  saveDeliveryFee,
  restaurantPhone,
  setRestaurantPhone,
  whatsappPhone,
  setWhatsappPhone,
  restaurantAddress,
  setRestaurantAddress,
  openingHours,
  setOpeningHours,
  savingRestaurantInfo,
  restaurantInfoMessage,
  restaurantInfoError,
  saveRestaurantInfo,
}: DashboardSectionsProps) {
  return (
    <>
      {error && (
        <div className="mb-5">
          <Message type="error">{error}</Message>
        </div>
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
                  <p className="text-xs text-[#858c85]">Pending</p>
                  <p className="mt-2 text-2xl font-bold text-amber-700">
                    {reservations.filter((r) => r.status === "pending").length}
                  </p>
                </div>

                <div className="rounded-xl bg-[#f7f7f3] p-4">
                  <p className="text-xs text-[#858c85]">Confirmed</p>
                  <p className="mt-2 text-2xl font-bold text-green-700">
                    {reservations.filter((r) => r.status === "confirmed").length}
                  </p>
                </div>
              </div>
            </div>
          </div>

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
                    <p className="text-sm font-semibold">{category}</p>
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

          <div className={`${cardClass} mt-6 p-6`}>
            <h3 className="text-lg font-bold">Quick Actions</h3>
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
            <StatCard label="Total Orders Loaded" value={orders.length} />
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
              <p className="text-lg font-semibold">No orders yet</p>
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
                    <div>
                      <h4 className="mb-4 text-sm font-bold text-[#344439]">
                        Customer Details
                      </h4>

                      <div className="space-y-4 text-sm">
                        <div>
                          <p className="text-xs text-[#929891]">Customer Name</p>
                          <p className="mt-1 font-semibold">
                            {order.customer_name}
                          </p>
                        </div>

                        <div>
                          <p className="text-xs text-[#929891]">Phone Number</p>
                          <a
                            href={`tel:${order.customer_phone}`}
                            className="mt-1 inline-block font-medium text-[#a7894e] hover:underline"
                          >
                            {order.customer_phone}
                          </a>
                        </div>

                        <div>
                          <p className="text-xs text-[#929891]">Address</p>
                          <p className="mt-1 leading-6 text-[#59645c]">
                            {order.order_type === "delivery"
                              ? order.delivery_address || "No address provided"
                              : "Customer will collect the order."}
                          </p>
                        </div>

                        <div>
                          <p className="text-xs text-[#929891]">Payment Method</p>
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
                              <p className="font-semibold">{item.item_name}</p>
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
                          <span>Rs. {formatPrice(order.subtotal)}</span>
                        </div>

                        <div className="flex justify-between text-[#777f78]">
                          <span>Delivery Fee</span>
                          <span>Rs. {formatPrice(order.delivery_fee)}</span>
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

                  <div className="flex flex-col gap-3 border-t border-[#ededeb] bg-[#fcfcfa] p-5 sm:flex-row sm:items-center sm:justify-between md:px-6">
                    <div>
                      <p className="text-sm font-bold">Update Order Status</p>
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
              <p className="text-lg font-semibold">No reservations yet</p>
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
                      <p className="text-xs text-[#929891]">Phone Number</p>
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
                      <p className="text-xs text-[#929891]">Number of Guests</p>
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
          </div>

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
                        {item.is_available ? "Available" : "Unavailable"}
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

          <div className={`${cardClass} p-5 sm:p-7`}>
            <div>
              <h3 className="text-lg font-bold">Delivery Fee</h3>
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
                {savingDeliveryFee ? "Saving..." : "Save Delivery Fee"}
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
                  WhatsApp Contact Number
                </label>
                <input
                  type="tel"
                  inputMode="numeric"
                  value={whatsappPhone}
                  onChange={(e) =>
                    setWhatsappPhone(
                      e.target.value.replace(/\D/g, "").slice(0, 15)
                    )
                  }
                  maxLength={15}
                  placeholder="923001234567"
                  className={inputClass}
                />
                <p className="mt-2 text-xs text-[#929891]">
                  Enter country code with number, without + sign, spaces or dashes.
                  Leave empty to remove WhatsApp support.
                </p>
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
    </>
  );
}
