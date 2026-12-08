
import type { Order } from "./dashboard-types";
import {
  cardClass,
  getStatusStyle,
  SectionHeading,
} from "./DashboardUI";

type OrdersSectionProps = {
  orders: Order[];
  onStatusChange: (id: number | string, status: string) => void;
  onDelete: (order: Order) => void;
};

const orderStatuses = [
  "pending",
  "preparing",
  "ready",
  "completed",
  "cancelled",
];

function formatPrice(value: number | string) {
  return `Rs. ${Number(value || 0).toLocaleString("en-PK")}`;
}

function formatDate(value: string) {
  return new Date(value).toLocaleString("en-PK", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export default function OrdersSection({
  orders,
  onStatusChange,
  onDelete,
}: OrdersSectionProps) {
  return (
    <section>
      <SectionHeading
        eyebrow="Order Management"
        title="Customer Orders"
        description="View customer orders and manage their progress."
      />

      <div className="mt-6 space-y-5">
        {orders.length === 0 ? (
          <div className={`${cardClass} p-10 text-center`}>
            <p className="text-lg font-semibold text-[#344439]">
              No orders yet
            </p>
            <p className="mt-2 text-sm text-[#858c85]">
              New customer orders will appear here.
            </p>
          </div>
        ) : (
          orders.map((order) => (
            <article key={order.id} className={`${cardClass} overflow-hidden`}>
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#eeeeea] p-5">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#a7894e]">
                    Order #{order.order_number}
                  </p>

                  <h3 className="mt-1 text-lg font-bold text-[#344439]">
                    {order.customer_name}
                  </h3>

                  <p className="mt-1 text-xs text-[#858c85]">
                    {formatDate(order.created_at)}
                  </p>
                </div>

                <span
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${getStatusStyle(
                    order.status
                  )}`}
                >
                  {order.status}
                </span>
              </div>

              <div className="grid gap-5 p-5 md:grid-cols-2">
                <div>
                  <h4 className="mb-3 text-sm font-bold text-[#344439]">
                    Customer Information
                  </h4>

                  <div className="space-y-2 text-sm text-[#626b63]">
                    <p>
                      <span className="font-semibold text-[#344439]">
                        Phone:
                      </span>{" "}
                      {order.customer_phone}
                    </p>

                    <p>
                      <span className="font-semibold text-[#344439]">
                        Order type:
                      </span>{" "}
                      <span className="capitalize">{order.order_type}</span>
                    </p>

                    {order.delivery_address && (
                      <p>
                        <span className="font-semibold text-[#344439]">
                          Address:
                        </span>{" "}
                        {order.delivery_address}
                      </p>
                    )}

                    {order.instructions && (
                      <p>
                        <span className="font-semibold text-[#344439]">
                          Instructions:
                        </span>{" "}
                        {order.instructions}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <h4 className="mb-3 text-sm font-bold text-[#344439]">
                    Payment Information
                  </h4>

                  <div className="space-y-2 text-sm text-[#626b63]">
                    <p>
                      <span className="font-semibold text-[#344439]">
                        Method:
                      </span>{" "}
                      <span className="capitalize">
                        {order.payment_method.replaceAll("_", " ")}
                      </span>
                    </p>

                    <p>
                      <span className="font-semibold text-[#344439]">
                        Subtotal:
                      </span>{" "}
                      {formatPrice(order.subtotal)}
                    </p>

                    <p>
                      <span className="font-semibold text-[#344439]">
                        Delivery fee:
                      </span>{" "}
                      {formatPrice(order.delivery_fee)}
                    </p>

                    <p className="border-t border-[#eeeeea] pt-2 font-bold text-[#344439]">
                      Total: {formatPrice(order.total_amount)}
                    </p>
                  </div>
                </div>
              </div>

              <div className="border-t border-[#eeeeea] px-5 py-4">
                <h4 className="mb-3 text-sm font-bold text-[#344439]">
                  Ordered Items
                </h4>

                <div className="space-y-2">
                  {order.items.map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[#f7f7f3] px-4 py-3 text-sm"
                    >
                      <div>
                        <p className="font-semibold text-[#344439]">
                          {item.item_name}
                        </p>

                        <p className="mt-1 text-xs text-[#858c85]">
                          Quantity: {item.quantity} ×{" "}
                          {formatPrice(item.unit_price)}
                        </p>
                      </div>

                      <p className="font-semibold text-[#344439]">
                        {formatPrice(
                          Number(item.unit_price) * item.quantity
                        )}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#eeeeea] bg-[#fafaf7] p-5">
                <div className="min-w-[180px] flex-1">
                  <label
                    htmlFor={`order-status-${order.id}`}
                    className="mb-2 block text-xs font-semibold text-[#626b63]"
                  >
                    Update Order Status
                  </label>

                  <select
                    id={`order-status-${order.id}`}
                    value={order.status}
                    onChange={(event) =>
                      onStatusChange(order.id, event.target.value)
                    }
                    className="w-full rounded-lg border border-[#deded5] bg-white px-3 py-2.5 text-sm capitalize text-[#344439] outline-none focus:border-[#a7894e]"
                  >
                    {orderStatuses.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="button"
                  onClick={() => onDelete(order)}
                  className="rounded-lg border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50"
                >
                  Delete Order
                </button>
              </div>
            </article>
          ))
        )}
      </div>
    </section>
  );
}
