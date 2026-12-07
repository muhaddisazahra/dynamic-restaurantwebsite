
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type CartItem = {
  id: number;
  name: string;
  price: number;
  image_url: string | null;
  quantity: number;
};

type OrderConfirmation = {
  order_number: string;
  total: number;
};

export default function CheckoutPage() {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [loaded, setLoaded] = useState(false);

  const [orderType, setOrderType] = useState("delivery");
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [instructions, setInstructions] = useState("");

  const [deliveryFee, setDeliveryFee] = useState<number | null>(null);
  const [feeLoading, setFeeLoading] = useState(true);
  const [feeError, setFeeError] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [orderConfirmation, setOrderConfirmation] =
    useState<OrderConfirmation | null>(null);

  // LOAD CART AND DELIVERY FEE
  useEffect(() => {
    const savedCart = localStorage.getItem("saffron-cart");

    if (savedCart) {
      try {
        const parsedCart = JSON.parse(savedCart);

        if (Array.isArray(parsedCart)) {
          setCart(parsedCart);
        }
      } catch {
        localStorage.removeItem("saffron-cart");
      }
    }

    setLoaded(true);

    async function loadDeliveryFee() {
      try {
        const response = await fetch("/api/admin/settings", {
          cache: "no-store",
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Could not load delivery fee.");
        }

        const fee = Number(data.delivery_fee);

        if (!Number.isFinite(fee) || fee < 0) {
          throw new Error("Invalid delivery fee received.");
        }

        setDeliveryFee(fee);
        setFeeError("");
      } catch (error) {
        console.error("Delivery fee error:", error);

        setFeeError(
          error instanceof Error
            ? error.message
            : "Could not load delivery fee."
        );
      } finally {
        setFeeLoading(false);
      }
    }

    loadDeliveryFee();
  }, []);

  // CALCULATE SUBTOTAL
  const subtotal = cart.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  // CALCULATE DELIVERY FEE
  const currentDeliveryFee =
    orderType === "delivery" ? deliveryFee : 0;

  // CALCULATE TOTAL
  const total =
    currentDeliveryFee !== null
      ? subtotal + currentDeliveryFee
      : null;

  // PLACE ORDER
  async function handleContinue(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (submitting) return;

    if (orderType === "delivery" && deliveryFee === null) {
      setSubmitError(
        "Delivery fee is unavailable. Please refresh the page."
      );
      return;
    }

    setSubmitting(true);
    setSubmitError("");

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          customerName: customerName.trim(),
          phone: phone.trim(),
          orderType,
          address: orderType === "delivery" ? address.trim() : "",
          instructions: instructions.trim(),
          items: cart.map((item) => ({
            id: item.id,
            quantity: item.quantity,
          })),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to place your order."
        );
      }

      setOrderConfirmation({
        order_number: data.order_number,
        total: Number(data.total),
      });

      localStorage.removeItem("saffron-cart");
      localStorage.removeItem("saffron-checkout");

      setCart([]);
    } catch (error) {
      console.error("Checkout error:", error);

      setSubmitError(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  // LOADING SCREEN
  if (!loaded) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f8f5ed]">
        Loading checkout...
      </main>
    );
  }

  // ORDER CONFIRMATION SCREEN
  if (orderConfirmation) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f8f5ed] px-6 py-12 text-[#29382d]">
        <div className="w-full max-w-lg rounded-3xl border border-[#e2dacb] bg-[#faf8f2] p-8 text-center shadow-sm sm:p-10">
          <div className="text-6xl">✓</div>

          <h1 className="mt-6 font-serif text-3xl font-bold">
            Order Placed Successfully!
          </h1>

          <p className="mt-4 text-[#687267]">
            Thank you for ordering from Saffron & Sage.
          </p>

          <div className="mt-8 rounded-2xl bg-[#eae7dc] p-6">
            <p className="text-sm text-[#687267]">
              Your Order Number
            </p>

            <p className="mt-2 break-all text-xl font-bold">
              {orderConfirmation.order_number}
            </p>

            <p className="mt-5 text-sm text-[#687267]">
              Order Total
            </p>

            <p className="mt-1 font-serif text-2xl font-bold text-[#b77b52]">
              Rs. {orderConfirmation.total.toLocaleString("en-PK")}
            </p>
          </div>

          <p className="mt-6 text-sm leading-7 text-[#687267]">
            Your order has been received. The restaurant will process
            it shortly.
          </p>

          {/* OPTIONAL CUSTOMER ACCOUNT */}
          <div className="mt-8 rounded-2xl border border-[#e2dacb] bg-white p-6">
            <h2 className="font-serif text-xl font-bold">
              Keep Track of Your Orders
            </h2>

            <p className="mt-3 text-sm leading-6 text-[#687267]">
              Create a free account or sign in to view your order
              history and keep track of your orders.
            </p>

            <div className="mt-6 grid gap-3">
              <Link
                href="/signup"
                className="rounded-full bg-[#314638] px-6 py-3.5 text-sm font-bold text-white transition hover:bg-[#b77b52]"
              >
                Create Account →
              </Link>

              <Link
                href="/login"
                className="rounded-full border border-[#314638] px-6 py-3.5 text-sm font-bold text-[#314638] transition hover:bg-[#eae7dc]"
              >
                Already Have an Account? Sign In
              </Link>
            </div>

            <p className="mt-5 text-xs text-[#85877D]">
              Creating an account is completely optional.
            </p>
          </div>

          <Link
            href="/"
            className="mt-7 inline-block text-sm font-semibold text-[#687267] underline underline-offset-4 transition hover:text-[#b77b52]"
          >
            Continue as Guest / Back to Home
          </Link>
        </div>
      </main>
    );
  }

  // EMPTY CART SCREEN
  if (cart.length === 0) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f8f5ed] px-6 text-[#29382d]">
        <div className="max-w-lg rounded-3xl bg-[#faf8f2] p-10 text-center shadow-sm">
          <h1 className="font-serif text-3xl font-bold">
            Your order is empty
          </h1>

          <p className="mt-4 text-[#687267]">
            Please select some delicious dishes before checkout.
          </p>

          <Link
            href="/#menu"
            className="mt-7 inline-block rounded-full bg-[#314638] px-8 py-4 font-bold text-white hover:bg-[#b77b52]"
          >
            Explore Our Menu →
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f8f5ed] text-[#29382d]">
      {/* NAVBAR */}
      <nav className="border-b border-[#ddd5c6]">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <Link href="/" className="font-serif text-2xl font-bold">
            Saffron <span className="text-[#b77b52]">&</span> Sage.
          </Link>

          <Link
            href="/cart"
            className="text-sm font-semibold text-[#314638] hover:text-[#b77b52]"
          >
            ← Back to Your Order
          </Link>
        </div>
      </nav>

      {/* HEADER */}
      <section className="bg-[#eae7dc] px-6 py-14 text-center">
        <p className="text-sm font-bold uppercase tracking-[0.3em] text-[#b77b52]">
          ALMOST THERE
        </p>

        <h1 className="mt-4 font-serif text-4xl font-bold md:text-5xl">
          Checkout
        </h1>

        <p className="mt-4 text-[#687267]">
          Just a few details before we prepare your order.
        </p>
      </section>

      {/* CHECKOUT FORM */}
      <section className="mx-auto grid max-w-7xl gap-10 px-6 py-16 lg:grid-cols-[1.5fr_1fr]">
        <form
          onSubmit={handleContinue}
          className="space-y-8"
        >
          {/* CUSTOMER DETAILS */}
          <div className="rounded-3xl border border-[#e2dacb] bg-[#faf8f2] p-7 shadow-sm">
            <h2 className="font-serif text-2xl font-bold">
              Customer Details
            </h2>

            <div className="mt-7 space-y-5">
              <div>
                <label
                  htmlFor="customerName"
                  className="mb-2 block text-sm font-semibold"
                >
                  Full Name *
                </label>

                <input
                  id="customerName"
                  type="text"
                  value={customerName}
                  onChange={(event) =>
                    setCustomerName(event.target.value)
                  }
                  placeholder="Enter your full name"
                  required
                  maxLength={100}
                  autoComplete="name"
                  className="w-full rounded-xl border border-[#ddd5c6] bg-white px-4 py-3 outline-none focus:border-[#314638]"
                />
              </div>

              <div>
                <label
                  htmlFor="phone"
                  className="mb-2 block text-sm font-semibold"
                >
                  Phone Number *
                </label>

                <input
                  id="phone"
                  type="tel"
                  value={phone}
                  onChange={(event) =>
                    setPhone(event.target.value)
                  }
                  placeholder="Enter your contact number"
                  required
                  maxLength={20}
                  autoComplete="tel"
                  className="w-full rounded-xl border border-[#ddd5c6] bg-white px-4 py-3 outline-none focus:border-[#314638]"
                />
              </div>
            </div>
          </div>

          {/* ORDER TYPE */}
          <div className="rounded-3xl border border-[#e2dacb] bg-[#faf8f2] p-7 shadow-sm">
            <h2 className="font-serif text-2xl font-bold">
              How Would You Like Your Order?
            </h2>

            <div className="mt-7 grid gap-4 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setOrderType("delivery")}
                aria-pressed={orderType === "delivery"}
                className={`rounded-2xl border p-5 text-left transition ${
                  orderType === "delivery"
                    ? "border-[#314638] bg-[#e8eadf]"
                    : "border-[#ddd5c6] bg-white hover:border-[#314638]"
                }`}
              >
                <span className="text-3xl">🛵</span>

                <h3 className="mt-3 font-bold">
                  Delivery
                </h3>

                <p className="mt-2 text-sm text-[#687267]">
                  Get your order delivered to your address.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setOrderType("pickup")}
                aria-pressed={orderType === "pickup"}
                className={`rounded-2xl border p-5 text-left transition ${
                  orderType === "pickup"
                    ? "border-[#314638] bg-[#e8eadf]"
                    : "border-[#ddd5c6] bg-white hover:border-[#314638]"
                }`}
              >
                <span className="text-3xl">🥡</span>

                <h3 className="mt-3 font-bold">
                  Pickup
                </h3>

                <p className="mt-2 text-sm text-[#687267]">
                  Collect your order from the restaurant.
                </p>
              </button>
            </div>

            {orderType === "delivery" && (
              <div className="mt-7">
                <label
                  htmlFor="address"
                  className="mb-2 block text-sm font-semibold"
                >
                  Delivery Address *
                </label>

                <textarea
                  id="address"
                  value={address}
                  onChange={(event) =>
                    setAddress(event.target.value)
                  }
                  placeholder="Enter your complete delivery address"
                  required
                  maxLength={500}
                  rows={4}
                  autoComplete="street-address"
                  className="w-full rounded-xl border border-[#ddd5c6] bg-white px-4 py-3 outline-none focus:border-[#314638]"
                />
              </div>
            )}
          </div>

          {/* SPECIAL INSTRUCTIONS */}
          <div className="rounded-3xl border border-[#e2dacb] bg-[#faf8f2] p-7 shadow-sm">
            <h2 className="font-serif text-2xl font-bold">
              Special Instructions
            </h2>

            <p className="mt-2 text-sm text-[#687267]">
              Any additional requests? (Optional)
            </p>

            <textarea
              value={instructions}
              onChange={(event) =>
                setInstructions(event.target.value)
              }
              placeholder="Add any special instructions for your order..."
              maxLength={500}
              rows={3}
              className="mt-5 w-full rounded-xl border border-[#ddd5c6] bg-white px-4 py-3 outline-none focus:border-[#314638]"
            />
          </div>

          {/* SUBMISSION ERROR */}
          {submitError && (
            <p className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
              {submitError}
            </p>
          )}

          {/* PLACE ORDER BUTTON */}
          <button
            type="submit"
            disabled={
              submitting ||
              (orderType === "delivery" &&
                (feeLoading || deliveryFee === null))
            }
            className="w-full rounded-full bg-[#314638] px-8 py-4 font-bold text-white transition hover:-translate-y-1 hover:bg-[#b77b52] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting
              ? "Placing Your Order..."
              : "Place Order →"}
          </button>
        </form>

        {/* ORDER SUMMARY */}
        <aside className="h-fit rounded-3xl border border-[#e2dacb] bg-[#faf8f2] p-7 shadow-sm lg:sticky lg:top-8">
          <h2 className="font-serif text-2xl font-bold">
            Order Summary
          </h2>

          <div className="mt-7 space-y-5">
            {cart.map((item) => (
              <div
                key={item.id}
                className="flex items-center gap-4"
              >
                <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-[#eae7dc]">
                  {item.image_url && (
                    <img
                      src={item.image_url}
                      alt={item.name}
                      className="h-full w-full object-cover"
                    />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="font-semibold">
                    {item.name}
                  </h3>

                  <p className="mt-1 text-sm text-[#687267]">
                    Quantity: {item.quantity}
                  </p>
                </div>

                <span className="text-sm font-bold">
                  Rs.{" "}
                  {(item.price * item.quantity).toLocaleString("en-PK")}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-7 border-t border-[#e2dacb] pt-6">
            <div className="flex justify-between gap-4 text-[#687267]">
              <span>Subtotal</span>

              <span>
                Rs. {subtotal.toLocaleString("en-PK")}
              </span>
            </div>

            <div className="mt-4 flex justify-between gap-4 text-sm text-[#687267]">
              <span>Delivery fee</span>

              <span>
                {orderType === "pickup"
                  ? "Rs. 0"
                  : feeLoading
                    ? "Loading..."
                    : deliveryFee !== null
                      ? `Rs. ${deliveryFee.toLocaleString("en-PK")}`
                      : "Unavailable"}
              </span>
            </div>

            {orderType === "delivery" && feeError && (
              <p className="mt-3 text-sm text-red-700">
                {feeError} Please refresh the page or try again later.
              </p>
            )}

            <div className="mt-6 flex justify-between gap-4 border-t border-[#e2dacb] pt-5">
              <span className="font-bold">
                Total
              </span>

              <span className="font-serif text-xl font-bold text-[#b77b52]">
                {total !== null
                  ? `Rs. ${total.toLocaleString("en-PK")}`
                  : "Unavailable"}
              </span>
            </div>
          </div>

          <p className="mt-6 text-xs leading-6 text-[#687267]">
            Delivery charges are based on the fee currently set by
            the restaurant. Your final order total will be verified
            when your order is submitted.
          </p>
        </aside>
      </section>

      {/* FOOTER */}
      <footer className="bg-[#1e3025] px-6 py-10 text-center text-white">
        <h2 className="font-serif text-2xl font-bold">
          Saffron <span className="text-[#e9bd91]">&</span> Sage.
        </h2>

        <p className="mt-3 text-sm text-white/60">
          Fresh flavours. Beautiful moments. Made with love.
        </p>
      </footer>
    </main>
  );
}
