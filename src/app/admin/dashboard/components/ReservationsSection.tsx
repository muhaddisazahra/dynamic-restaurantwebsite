
import type { Reservation } from "./dashboard-types";
import {
  cardClass,
  getStatusStyle,
  SectionHeading,
} from "./DashboardUI";

type ReservationsSectionProps = {
  reservations: Reservation[];
  onStatusChange: (id: number | string, status: string) => void;
  onDelete: (reservation: Reservation) => void;
};

const reservationStatuses = ["pending", "confirmed", "cancelled"];

function formatReservationDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleDateString("en-PK", {
    dateStyle: "long",
  });
}

function formatReservationTime(value: string) {
  const time = String(value).slice(0, 5);
  const [hours, minutes] = time.split(":").map(Number);

  if (Number.isNaN(hours) || Number.isNaN(minutes)) {
    return value;
  }

  return new Date(1970, 0, 1, hours, minutes).toLocaleTimeString("en-PK", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

export default function ReservationsSection({
  reservations,
  onStatusChange,
  onDelete,
}: ReservationsSectionProps) {
  return (
    <section>
      <SectionHeading
        eyebrow="Reservation Management"
        title="Table Reservations"
        description="Review customer bookings and manage reservation statuses."
      />

      <div className="mt-6 space-y-4">
        {reservations.length === 0 ? (
          <div className={`${cardClass} p-10 text-center`}>
            <p className="text-lg font-semibold text-[#344439]">
              No reservations yet
            </p>

            <p className="mt-2 text-sm text-[#858c85]">
              Customer reservations will appear here.
            </p>
          </div>
        ) : (
          reservations.map((reservation) => (
            <article
              key={reservation.id}
              className={`${cardClass} overflow-hidden`}
            >
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#eeeeea] p-5">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#a7894e]">
                    Reservation
                  </p>

                  <h3 className="mt-1 text-lg font-bold text-[#344439]">
                    {reservation.customer_name}
                  </h3>

                  <p className="mt-1 text-xs text-[#858c85]">
                    Submitted{" "}
                    {new Date(reservation.created_at).toLocaleString("en-PK", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </p>
                </div>

                <span
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${getStatusStyle(
                    reservation.status
                  )}`}
                >
                  {reservation.status}
                </span>
              </div>

              <div className="grid gap-5 p-5 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <p className="text-xs text-[#858c85]">Phone Number</p>
                  <p className="mt-1 text-sm font-semibold text-[#344439]">
                    {reservation.customer_phone}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-[#858c85]">Reservation Date</p>
                  <p className="mt-1 text-sm font-semibold text-[#344439]">
                    {formatReservationDate(reservation.reservation_date)}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-[#858c85]">Reservation Time</p>
                  <p className="mt-1 text-sm font-semibold text-[#344439]">
                    {formatReservationTime(reservation.reservation_time)}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-[#858c85]">Guests</p>
                  <p className="mt-1 text-sm font-semibold text-[#344439]">
                    {reservation.guests}{" "}
                    {reservation.guests === 1 ? "Guest" : "Guests"}
                  </p>
                </div>
              </div>

              {reservation.special_request && (
                <div className="mx-5 mb-5 rounded-xl bg-[#f7f7f3] p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#a7894e]">
                    Special Request
                  </p>

                  <p className="mt-2 text-sm leading-relaxed text-[#626b63]">
                    {reservation.special_request}
                  </p>
                </div>
              )}

              <div className="flex flex-wrap items-end justify-between gap-3 border-t border-[#eeeeea] bg-[#fafaf7] p-5">
                <div className="min-w-[180px] flex-1">
                  <label
                    htmlFor={`reservation-status-${reservation.id}`}
                    className="mb-2 block text-xs font-semibold text-[#626b63]"
                  >
                    Update Reservation Status
                  </label>

                  <select
                    id={`reservation-status-${reservation.id}`}
                    value={reservation.status}
                    onChange={(event) =>
                      onStatusChange(reservation.id, event.target.value)
                    }
                    className="w-full rounded-lg border border-[#deded5] bg-white px-3 py-2.5 text-sm capitalize text-[#344439] outline-none focus:border-[#a7894e]"
                  >
                    {reservationStatuses.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="button"
                  onClick={() => onDelete(reservation)}
                  className="rounded-lg border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50"
                >
                  Delete Reservation
                </button>
              </div>
            </article>
          ))
        )}
      </div>
    </section>
  );
}
