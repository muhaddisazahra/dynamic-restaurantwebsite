
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

type MenuItem = {
  id: number;
  name: string;
  price: number;
  description: string;
  category: string;
  image_url: string | null;
  is_available: boolean;
};

type CartItem = {
  id: number;
  name: string;
  price: number;
  image_url: string | null;
  quantity: number;
};

const categories = ["All", "Starters", "Main Course", "Desserts", "Drinks"];
const CART_KEY = "saffron-cart";

export default function MenuPage() {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [category, setCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [cartItems, setCartItems] = useState<CartItem[]>([]);

  useEffect(() => {
    async function loadMenu() {
      try {
        const response = await fetch("/api/menu");
        const data = await response.json();

        if (!response.ok || !Array.isArray(data)) {
          throw new Error("Unable to load menu.");
        }

        setItems(data);
      } catch {
        setMessage("Unable to load menu. Please refresh the page.");
      } finally {
        setLoading(false);
      }
    }

    loadMenu();

    try {
      const savedCart = localStorage.getItem(CART_KEY);

      if (savedCart) {
        const cart: CartItem[] = JSON.parse(savedCart);
        setCartItems(Array.isArray(cart) ? cart : []);
      }
    } catch {
      setCartItems([]);
    }
  }, []);

  const filteredItems = useMemo(
    () =>
      category === "All"
        ? items
        : items.filter((item) => item.category === category),
    [items, category]
  );

  const cartCount = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const subtotal = cartItems.reduce(
    (total, item) => total + Number(item.price) * item.quantity,
    0
  );

  function saveCart(cart: CartItem[]) {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
      setCartItems(cart);
      setMessage("");
    } catch {
      setMessage("Unable to update cart.");
    }
  }

  function addToCart(item: MenuItem) {
    const existing = cartItems.find(
      (cartItem) => cartItem.id === item.id
    );

    let updatedCart: CartItem[];

    if (existing) {
      updatedCart = cartItems.map((cartItem) =>
        cartItem.id === item.id
          ? { ...cartItem, quantity: cartItem.quantity + 1 }
          : cartItem
      );
    } else {
      updatedCart = [
        ...cartItems,
        {
          id: item.id,
          name: item.name,
          price: Number(item.price),
          image_url: item.image_url,
          quantity: 1,
        },
      ];
    }

    saveCart(updatedCart);
  }

  function updateQuantity(id: number, change: number) {
    const updatedCart = cartItems
      .map((item) =>
        item.id === id
          ? { ...item, quantity: item.quantity + change }
          : item
      )
      .filter((item) => item.quantity > 0);

    saveCart(updatedCart);
  }

  function removeItem(id: number) {
    saveCart(cartItems.filter((item) => item.id !== id));
  }

  return (
    <main className="min-h-screen bg-[#F8F6F0] text-[#263D32] pb-36">
      <header className="sticky top-0 z-40 border-b border-[#263D32]/10 bg-[#F8F6F0]/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5">
          <Link
            href="/"
            className="font-serif text-2xl font-semibold tracking-wide"
          >
            Saffron & Sage
          </Link>

          <nav className="flex items-center gap-5 text-sm font-medium">
            <Link href="/" className="hover:text-[#B88756]">
              Home
            </Link>
            <Link
              href="/#about"
              className="hidden hover:text-[#B88756] sm:block"
            >
              Our Story
            </Link>
            <Link
              href="/#visit"
              className="hidden hover:text-[#B88756] sm:block"
            >
              Visit Us
            </Link>
            <Link
              href="/reserve"
              className="hidden hover:text-[#B88756] sm:block"
            >
              Reserve
            </Link>
            <Link
              href="/cart"
              className="rounded-full bg-[#263D32] px-4 py-2 text-white transition hover:bg-[#B88756]"
            >
              Cart ({cartCount})
            </Link>
          </nav>
        </div>
      </header>

      <section className="bg-[#263D32] px-5 py-20 text-center text-white">
        <p className="mb-4 text-xs uppercase tracking-[0.35em] text-[#D9B58D]">
          Freshly prepared with care
        </p>

        <h1 className="font-serif text-5xl md:text-6xl">Our Menu</h1>

        <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-white/75">
          Discover thoughtfully prepared dishes made with fresh ingredients
          and a passion for flavour.
        </p>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-14">
        <div className="mb-10 flex flex-wrap justify-center gap-3">
          {categories.map((item) => (
            <button
              key={item}
              onClick={() => setCategory(item)}
              className={`rounded-full border px-6 py-3 text-sm transition ${
                category === item
                  ? "border-[#263D32] bg-[#263D32] text-white"
                  : "border-[#263D32]/20 bg-white hover:border-[#B88756] hover:text-[#B88756]"
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        {loading ? (
          <p className="py-20 text-center text-[#263D32]/60">
            Preparing our menu...
          </p>
        ) : message && items.length === 0 ? (
          <p className="py-20 text-center text-red-700">{message}</p>
        ) : filteredItems.length === 0 ? (
          <p className="py-20 text-center text-[#263D32]/60">
            No dishes available in this category right now.
          </p>
        ) : (
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {filteredItems.map((item) => (
              <article
                key={item.id}
                className="overflow-hidden rounded-2xl border border-[#263D32]/10 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                {item.image_url ? (
                  <img
                    src={item.image_url}
                    alt={item.name}
                    loading="lazy"
                    decoding="async"
                    className="h-60 w-full object-cover"
                  />
                ) : (
                  <div className="flex h-60 items-center justify-center bg-[#EAE6DB] font-serif text-2xl text-[#263D32]/50">
                    Saffron & Sage
                  </div>
                )}

                <div className="p-6">
                  <p className="mb-2 text-xs uppercase tracking-widest text-[#B88756]">
                    {item.category}
                  </p>

                  <h2 className="font-serif text-2xl">{item.name}</h2>

                  <p className="mt-3 min-h-12 text-sm leading-6 text-gray-600">
                    {item.description}
                  </p>

                  <div className="mt-6 flex items-center justify-between gap-3">
                    <span className="text-lg font-semibold">
                      Rs. {Number(item.price).toLocaleString("en-PK")}
                    </span>

                    <button
                      onClick={() => addToCart(item)}
                      className="rounded-full bg-[#263D32] px-5 py-3 text-sm text-white transition hover:bg-[#B88756]"
                    >
                      Add to Cart
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {message && items.length > 0 && (
        <div className="fixed bottom-28 left-1/2 z-50 -translate-x-1/2 rounded-full bg-red-800 px-6 py-3 text-sm text-white shadow-lg">
          {message}
        </div>
      )}

      {/* Persistent Bottom Cart Bar */}
      {cartItems.length > 0 && (
        <div className="fixed bottom-0 left-0 z-50 w-full border-t border-[#263D32]/15 bg-white/95 shadow-[0_-8px_30px_rgba(0,0,0,0.12)] backdrop-blur">
          <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 sm:px-6 lg:flex-row lg:items-center">
            <div className="flex items-center justify-between lg:w-32 lg:shrink-0">
              <div>
                <p className="font-serif text-lg font-semibold">
                  Your Order
                </p>
                <p className="text-xs text-gray-500">
                  {cartCount} {cartCount === 1 ? "item" : "items"}
                </p>
              </div>
            </div>

            <div className="flex min-w-0 flex-1 gap-3 overflow-x-auto pb-1">
              {cartItems.map((item) => (
                <div
                  key={item.id}
                  className="flex min-w-[230px] shrink-0 items-center gap-3 rounded-xl border border-[#263D32]/10 bg-[#F8F6F0] p-2"
                >
                  {item.image_url ? (
                    <img
                      src={item.image_url}
                      alt={item.name}
                      className="h-12 w-12 shrink-0 rounded-lg object-cover"
                    />
                  ) : (
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-[#EAE6DB] text-[9px]">
                      Saffron
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">
                      {item.name}
                    </p>
                    <p className="text-xs text-gray-500">
                      Rs. {Number(item.price).toLocaleString("en-PK")}
                    </p>

                    <div className="mt-1 flex items-center gap-2">
                      <button
                        onClick={() => updateQuantity(item.id, -1)}
                        aria-label={`Decrease ${item.name} quantity`}
                        className="flex h-6 w-6 items-center justify-center rounded-full border border-[#263D32]/20 bg-white text-sm hover:bg-[#EAE6DB]"
                      >
                        −
                      </button>

                      <span className="min-w-4 text-center text-xs font-semibold">
                        {item.quantity}
                      </span>

                      <button
                        onClick={() => updateQuantity(item.id, 1)}
                        aria-label={`Increase ${item.name} quantity`}
                        className="flex h-6 w-6 items-center justify-center rounded-full border border-[#263D32]/20 bg-white text-sm hover:bg-[#EAE6DB]"
                      >
                        +
                      </button>

                      <button
                        onClick={() => removeItem(item.id)}
                        className="ml-auto text-[11px] text-red-700 hover:underline"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex shrink-0 items-center justify-between gap-4 border-t border-[#263D32]/10 pt-3 lg:w-auto lg:border-l lg:border-t-0 lg:pl-5 lg:pt-0">
              <div>
                <p className="text-xs text-gray-500">Subtotal</p>
                <p className="text-lg font-bold">
                  Rs. {subtotal.toLocaleString("en-PK")}
                </p>
              </div>

              <Link
                href="/cart"
                className="rounded-full bg-[#263D32] px-5 py-3 text-center text-xs font-semibold text-white transition hover:bg-[#B88756]"
              >
                View Cart →
              </Link>
            </div>
          </div>
        </div>
      )}

      <footer className="bg-[#263D32] px-5 py-8 text-center text-sm text-white/70">
        © {new Date().getFullYear()} Saffron & Sage. All rights reserved.
      </footer>
    </main>
  );
}
