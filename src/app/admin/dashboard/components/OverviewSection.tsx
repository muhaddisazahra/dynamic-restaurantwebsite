
import type { MenuItem, Order, Reservation } from "./dashboard-types";
import {
  cardClass,
  goldButtonClass,
  outlineButtonClass,
  SectionHeading,
  StatCard,
  categories,
} from "./DashboardUI";

type OverviewSectionProps = {
  items: MenuItem[];
  orders: Order[];
  reservations: Reservation[];
  onNavigate: (section: string) => void;
};

export default function OverviewSection({
  items,
  orders,
  reservations,
  onNavigate,
}: OverviewSectionProps) {
  const orderCounts = [
    {
      label: "Pending",
      count: orders.filter((order) => order.status === "pending").length,
    },
    {
      label: "Preparing",
      count: orders.filter((order) => order.status === "preparing").length,
    },
    {
      label: "Ready",
      count: orders.filter((order) => order.status === "ready").length,
    },
    {
      label: "Completed",
      count: orders.filter((order) => order.status === "completed").length,
    },
  ];

  const pendingReservations = reservations.filter(
    (reservation) => reservation.status === "pending"
  ).length;

  const confirmedReservations = reservations.filter(
    (reservation) => reservation.status === "confirmed"
  ).length;

  return (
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
          value={orderCounts[0].count}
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
              onClick={() => onNavigate("orders")}
              className="text-xs font-semibold text-[#a7894e] hover:underline"
            >
              View all →
            </button>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {orderCounts.map((stat) => (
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
              onClick={() => onNavigate("reservations")}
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
                {pendingReservations}
              </p>
            </div>

            <div className="rounded-xl bg-[#f7f7f3] p-4">
              <p className="text-xs text-[#858c85]">
                Confirmed
              </p>

              <p className="mt-2 text-2xl font-bold text-green-700">
                {confirmedReservations}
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
            onClick={() => onNavigate("orders")}
            className={goldButtonClass}
          >
            Manage Orders
          </button>

          <button
            type="button"
            onClick={() => onNavigate("reservations")}
            className={outlineButtonClass}
          >
            View Reservations
          </button>

          <button
            type="button"
            onClick={() => onNavigate("menu")}
            className={outlineButtonClass}
          >
            Manage Menu
          </button>

          <button
            type="button"
            onClick={() => onNavigate("settings")}
            className={outlineButtonClass}
          >
            Restaurant Settings
          </button>
        </div>
      </div>
    </section>
  );
}
