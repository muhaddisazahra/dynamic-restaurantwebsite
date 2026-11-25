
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

export default function CartPage() {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [loaded, setLoaded] = useState(false);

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
  }, []);

  useEffect(() => {
    if (loaded) {
      localStorage.setItem("saffron-cart", JSON.stringify(cart));
    }
  }, [cart, loaded]);

  function increaseQuantity(id: number) {
    setCart((previousCart) =>
      previousCart.map((item) =>
        item.id === id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      )
    );
  }

  function decreaseQuantity(id: number) {
    setCart((previousCart) =>
      previousCart
        .map((item) =>
          item.id === id
            ? { ...item, quantity: item.quantity - 1 }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }

  function removeItem(id: number) {
    setCart((previousCart) =>
      previousCart.filter((item) => item.id !== id)
    );
  }

  const totalItems = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const subtotal = cart.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  if (!loaded) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f8f5ed] text-[#314638]">
        Loading your order...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f8f5ed] text-[#29382d]">

      {/* NAVBAR */}
      <nav className="border-b border-[#ddd5c6] bg-[#f8f5ed]">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <Link href="/" className="font-serif text-2xl font-bold">
            Saffron <span className="text-[#b77b52]">&</span> Sage.
          </Link>

          <Link
            href="/"
            className="rounded-full border border-[#314638] px-5 py-3 text-sm font-semibold transition hover:bg-[#314638] hover:text-white"
          >
            Continue Browsing
          </Link>
        </div>
      </nav>

      {/* PAGE HEADER */}
      <section className="bg-[#eae7dc] px-6 py-16 text-center">
        <p className="mb-4 text-sm font-bold uppercase tracking-[0.3em] text-[#b77b52]">
          YOUR SELECTION
        </p>

        <h1 className="font-serif text-4xl font-bold md:text-5xl">
          Your Order
        </h1>

        <p className="mt-4 text-[#687267]">
          Review your favourite dishes before checkout.
        </p>
      </section>

      {/* ORDER CONTENT */}
      <section className="mx-auto max-w-7xl px-6 py-16">

        {cart.length === 0 ? (
          <div className="rounded-3xl border border-[#e2dacb] bg-[#faf8f2] px-6 py-16 text-center shadow-sm">
            <div className="text-5xl">🍽️</div>

            <h2 className="mt-6 font-serif text-3xl font-bold">
              Your order is empty
            </h2>

            <p className="mt-4 text-[#687267]">
              You haven't selected any dishes yet.
              Explore our menu and find something delicious.
            </p>

            <Link
              href="/#menu"
              className="mt-8 inline-block rounded-full bg-[#314638] px-9 py-4 font-bold text-white transition hover:bg-[#b77b52]"
            >
              Explore Our Menu →
            </Link>
          </div>
        ) : (
          <div className="grid items-start gap-10 lg:grid-cols-[1.7fr_1fr]">

            {/* SELECTED DISHES */}
            <div>
              <div className="mb-7 flex items-center justify-between">
                <h2 className="font-serif text-2xl font-bold">
                  Selected Dishes
                </h2>

                <span className="text-sm text-[#687267]">
                  {totalItems} {totalItems === 1 ? "item" : "items"}
                </span>
              </div>

              <div className="space-y-5">
                {cart.map((item) => (
                  <article
                    key={item.id}
                    className="flex flex-col gap-5 rounded-2xl border border-[#e2dacb] bg-[#faf8f2] p-5 shadow-sm sm:flex-row"
                  >
                    <div className="h-32 w-full shrink-0 overflow-hidden rounded-xl bg-[#eae7dc] sm:w-36">
                      {item.image_url ? (
                        <img
                          src={item.image_url}
                          alt={item.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-sm text-[#687267]">
                          No image
                        </div>
                      )}
                    </div>

                    <div className="flex flex-1 flex-col justify-between gap-4">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <h3 className="font-serif text-xl font-bold">
                            {item.name}
                          </h3>

                          <p className="mt-2 text-sm text-[#687267]">
                            Rs. {item.price.toLocaleString("en-PK")} each
                          </p>
                        </div>

                        <p className="font-serif text-lg font-bold text-[#b77b52]">
                          Rs. {(item.price * item.quantity).toLocaleString("en-PK")}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-4">
                        <div className="flex items-center gap-3 rounded-full border border-[#ddd5c6] bg-white px-3 py-2">
                          <button
                            onClick={() => decreaseQuantity(item.id)}
                            aria-label={`Decrease ${item.name} quantity`}
                            className="flex h-7 w-7 items-center justify-center rounded-full text-lg font-bold hover:bg-[#eae7dc]"
                          >
                            −
                          </button>

                          <span className="min-w-5 text-center font-semibold">
                            {item.quantity}
                          </span>

                          <button
                            onClick={() => increaseQuantity(item.id)}
                            aria-label={`Increase ${item.name} quantity`}
                            className="flex h-7 w-7 items-center justify-center rounded-full text-lg font-bold hover:bg-[#eae7dc]"
                          >
                            +
                          </button>
                        </div>

                        <button
                          onClick={() => removeItem(item.id)}
                          className="text-sm font-semibold text-red-700 transition hover:text-red-900"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>

              <Link
                href="/#menu"
                className="mt-8 inline-block font-semibold text-[#314638] underline underline-offset-4 hover:text-[#b77b52]"
              >
                ← Add more dishes
              </Link>
            </div>

            {/* ORDER SUMMARY */}
            <aside className="rounded-3xl border border-[#e2dacb] bg-[#faf8f2] p-7 shadow-sm lg:sticky lg:top-8">
              <h2 className="font-serif text-2xl font-bold">
                Order Summary
              </h2>

              <div className="mt-7 space-y-5 border-b border-[#e2dacb] pb-6">
                <div className="flex justify-between gap-4 text-[#687267]">
                  <span>Items ({totalItems})</span>
                  <span>Rs. {subtotal.toLocaleString("en-PK")}</span>
                </div>

                <div className="flex justify-between gap-4 text-[#687267]">
                  <span>Delivery fee</span>
                  <span>Calculated at checkout</span>
                </div>
              </div>

              <div className="mt-6 flex items-center justify-between gap-4">
                <span className="font-bold">Subtotal</span>

                <span className="font-serif text-2xl font-bold text-[#b77b52]">
                  Rs. {subtotal.toLocaleString("en-PK")}
                </span>
              </div>

              <Link
                href="/checkout"
                className="mt-8 block rounded-full bg-[#314638] px-6 py-4 text-center font-bold text-white transition hover:-translate-y-1 hover:bg-[#b77b52]"
              >
                Proceed to Checkout →
              </Link>

              <p className="mt-5 text-center text-xs leading-6 text-[#687267]">
                Delivery or pickup options will be available during checkout.
              </p>
            </aside>
          </div>
        )}
      </section>

      {/* FOOTER */}
      <footer className="bg-[#1e3025] px-6 py-10 text-center text-white">
        <h2 className="font-serif text-2xl font-bold">
          Saffron <span className="text-[#e9bd91]">&</span> Sage.
        </h2>

        <p className="mt-3 text-sm text-white/60">
          Fresh flavours. Beautiful moments. Made with love.
        </p>

        <Link
          href="/"
          className="mt-5 inline-block text-sm text-white/75 hover:text-[#e9bd91]"
        >
          Back to Home
        </Link>
      </footer>

    </main>
  );
}
