
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

type CartItem = {
  id: number;
  name: string;
  price: number;
  image_url: string | null;
  quantity: number;
};

type RestaurantSettings = {
  phone: string | null;
  address: string | null;
  opening_hours: string | null;
};

export default function Home() {
  const router = useRouter();
  const { data: session, isPending: sessionPending } = authClient.useSession();

  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartLoaded, setCartLoaded] = useState(false);
  const [authError, setAuthError] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [restaurantPhone, setRestaurantPhone] = useState("");
  const [restaurantAddress, setRestaurantAddress] = useState("");
  const [openingHours, setOpeningHours] = useState("");

  // LOAD RESTAURANT SETTINGS
  useEffect(() => {
    async function fetchRestaurantSettings() {
      try {
        const response = await fetch("/api/admin/settings", {
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("Unable to load restaurant settings.");
        }

        const data = await response.json();
        const settings: RestaurantSettings = data.settings ?? data;

        setRestaurantPhone(settings.phone || "");
        setRestaurantAddress(settings.address || "");
        setOpeningHours(settings.opening_hours || "");
      } catch (error) {
        console.error("Restaurant settings error:", error);
      }
    }

    fetchRestaurantSettings();
  }, []);

  // LOAD CART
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

    setCartLoaded(true);
  }, []);

  // SAVE CART
  useEffect(() => {
    if (cartLoaded) {
      localStorage.setItem("saffron-cart", JSON.stringify(cart));
    }
  }, [cart, cartLoaded]);

  // CUSTOMER SIGN OUT
  async function handleSignOut() {
    setAuthError("");

    try {
      await authClient.signOut();
      setMobileMenuOpen(false);
      router.push("/login");
      router.refresh();
    } catch {
      setAuthError("Unable to sign out. Please try again.");
    }
  }

  function closeMobileMenu() {
    setMobileMenuOpen(false);
  }

  const cartCount = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const cartTotal = cart.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  const navLinks = [
    { label: "Home", href: "#home" },
    { label: "Our Story", href: "#about" },
    { label: "Menu", href: "/menu" },
    { label: "Visit Us", href: "#visit" },
  ];

  return (
    <main className="min-h-screen bg-[#f8f5ed] text-[#29382d]">

      {/* NAVBAR */}
      <nav className="sticky top-0 z-50 border-b border-[#ddd5c6] bg-[#f8f5ed]/95 backdrop-blur-lg">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4 lg:px-6">

          {/* LOGO */}
          <a
            href="#home"
            onClick={closeMobileMenu}
            className="shrink-0"
          >
            <span className="block font-serif text-2xl font-bold tracking-tight text-[#29382d] sm:text-3xl">
              Saffron <span className="text-[#b77b52]">&</span> Sage.
            </span>

            <span className="mt-1 block text-[9px] font-bold tracking-[0.28em] text-[#8b887e]">
              A TASTE TO REMEMBER
            </span>
          </a>

          {/* DESKTOP NAVIGATION */}
          <div className="hidden items-center gap-6 text-sm font-medium xl:flex">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="whitespace-nowrap transition hover:text-[#b77b52]"
              >
                {link.label}
              </a>
            ))}
          </div>

          {/* DESKTOP ACTIONS */}
          <div className="hidden items-center gap-2 xl:flex">

            {/* CART */}
            <a
              href="/cart"
              className="relative whitespace-nowrap rounded-full border border-[#b77b52] px-4 py-2.5 text-sm font-semibold text-[#314638] transition hover:bg-[#b77b52] hover:text-white"
            >
              Cart

              {cartCount > 0 && (
                <span className="ml-2 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#314638] px-1.5 text-xs text-white">
                  {cartCount}
                </span>
              )}
            </a>

            {/* LOGGED-IN CUSTOMER */}
            {!sessionPending && session?.user ? (
              <>
                <a
                  href="/my-orders"
                  className="whitespace-nowrap rounded-full border border-[#314638] px-3 py-2.5 text-sm font-semibold text-[#314638] transition hover:bg-[#314638] hover:text-white"
                >
                  My Orders
                </a>

                <a
                  href="/account"
                  className="whitespace-nowrap rounded-full border border-[#b77b52] px-3 py-2.5 text-sm font-semibold text-[#314638] transition hover:bg-[#b77b52] hover:text-white"
                >
                  My Account
                </a>

                <button
                  type="button"
                  onClick={handleSignOut}
                  className="whitespace-nowrap rounded-full px-3 py-2.5 text-sm font-semibold text-[#8b4c3c] transition hover:bg-[#f0e4dc]"
                >
                  Sign Out
                </button>
              </>
            ) : !sessionPending ? (
              <>
                {/* SIGN IN */}
                <a
                  href="/login"
                  className="whitespace-nowrap rounded-full border border-[#314638] px-4 py-2.5 text-sm font-semibold text-[#314638] transition hover:bg-[#314638] hover:text-white"
                >
                  Sign In
                </a>

                {/* SIGN UP */}
                <a
                  href="/signup"
                  className="whitespace-nowrap rounded-full border border-[#b77b52] bg-[#b77b52] px-4 py-2.5 text-sm font-semibold text-white transition hover:border-[#314638] hover:bg-[#314638]"
                >
                  Sign Up
                </a>
              </>
            ) : null}

            {/* RESERVATION */}
            <a
              href="/reserve"
              className="whitespace-nowrap rounded-full bg-[#314638] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#b77b52]"
            >
              Reserve a Table
            </a>
          </div>

          {/* TABLET / MOBILE MENU BUTTON */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
            className="shrink-0 rounded-full border border-[#d8d1c4] px-4 py-2.5 text-sm font-semibold xl:hidden"
          >
            {mobileMenuOpen ? "Close ✕" : "Menu ☰"}
          </button>
        </div>

        {/* TABLET / MOBILE NAVIGATION */}
        {mobileMenuOpen && (
          <div className="border-t border-[#ddd5c6] bg-[#f8f5ed] px-6 py-5 xl:hidden">
            <div className="flex flex-col gap-4">

              {navLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  onClick={closeMobileMenu}
                  className="font-medium transition hover:text-[#b77b52]"
                >
                  {link.label}
                </a>
              ))}

              <a
                href="/cart"
                onClick={closeMobileMenu}
                className="font-medium"
              >
                Cart {cartCount > 0 ? `(${cartCount})` : ""}
              </a>

              {/* LOGGED-IN CUSTOMER */}
              {!sessionPending && session?.user ? (
                <>
                  <a
                    href="/my-orders"
                    onClick={closeMobileMenu}
                  >
                    My Orders
                  </a>

                  <a
                    href="/account"
                    onClick={closeMobileMenu}
                  >
                    My Account
                  </a>

                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="text-left font-semibold text-[#8b4c3c]"
                  >
                    Sign Out
                  </button>
                </>
              ) : !sessionPending ? (
                <>
                  <a
                    href="/login"
                    onClick={closeMobileMenu}
                  >
                    Sign In
                  </a>

                  <a
                    href="/signup"
                    onClick={closeMobileMenu}
                    className="font-semibold text-[#b77b52]"
                  >
                    Sign Up
                  </a>
                </>
              ) : null}

              <a
                href="/reserve"
                onClick={closeMobileMenu}
                className="w-fit rounded-full bg-[#314638] px-6 py-3 font-semibold text-white"
              >
                Reserve a Table
              </a>
            </div>
          </div>
        )}

        {/* AUTH ERROR */}
        {authError && (
          <p
            role="alert"
            className="mx-auto max-w-7xl px-6 pb-3 text-right text-sm text-red-700"
          >
            {authError}
          </p>
        )}
      </nav>

      {/* HERO */}
      <section
        id="home"
        className="hero-section relative flex min-h-[680px] items-center overflow-hidden px-6"
      >
        <div className="absolute inset-0 bg-black/60" />

        <div className="relative z-10 mx-auto w-full max-w-7xl py-28">
          <p className="mb-6 text-sm font-bold uppercase tracking-[0.3em] text-[#e9bd91]">
            WELCOME TO SAFFRON & SAGE
          </p>

          <h1 className="max-w-5xl font-serif text-5xl font-bold leading-tight text-white md:text-7xl lg:text-8xl">
            Good Food.
            <br />
            <span className="italic text-[#e9bd91]">
              Beautiful Moments.
            </span>
          </h1>

          <p className="mt-8 max-w-2xl text-lg leading-8 text-white/85">
            Discover thoughtfully prepared dishes, inviting flavours
            and a dining experience made for sharing.
          </p>

          <div className="mt-10 flex flex-wrap gap-4">
            <a
              href="/menu"
              className="rounded-full bg-[#e9bd91] px-9 py-4 font-bold text-[#26352b] transition hover:-translate-y-1 hover:bg-white"
            >
              EXPLORE OUR MENU →
            </a>

            <a
              href="#about"
              className="rounded-full border border-white px-9 py-4 font-bold text-white transition hover:bg-white hover:text-[#26352b]"
            >
              OUR STORY
            </a>
          </div>
        </div>
      </section>

      {/* OUR STORY */}
      <section
        id="about"
        className="mx-auto grid max-w-7xl items-center gap-14 px-6 py-24 md:grid-cols-2"
      >
        <div>
          <p className="mb-4 text-sm font-bold uppercase tracking-[0.3em] text-[#b77b52]">
            OUR STORY
          </p>

          <h2 className="font-serif text-4xl font-bold leading-tight md:text-5xl">
            More Than Just a Meal.
          </h2>

          <p className="mt-7 leading-8 text-[#687267]">
            At Saffron & Sage, we believe great food creates
            beautiful memories. Our philosophy is simple:
            celebrate fresh ingredients, thoughtful preparation
            and flavours that bring people together.
          </p>

          <p className="mt-4 leading-8 text-[#687267]">
            From comforting favourites to delightful desserts,
            every dish represents our love for good food and
            meaningful dining experiences.
          </p>

          <a
            href="/menu"
            className="mt-8 inline-block border-b-2 border-[#314638] pb-2 font-semibold"
          >
            Discover our menu →
          </a>
        </div>

        <div className="overflow-hidden rounded-3xl shadow-xl">
          <img
            src="https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=1000&q=85"
            alt="Elegant restaurant dining experience"
            loading="lazy"
            className="h-[440px] w-full object-cover transition duration-700 hover:scale-105"
          />
        </div>
      </section>

      {/* WHY CHOOSE US */}
      <section id="why-us" className="bg-[#eae7dc] px-6 py-24">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto mb-14 max-w-2xl text-center">
            <p className="mb-4 text-sm font-bold uppercase tracking-[0.3em] text-[#b77b52]">
              THE SAFFRON EXPERIENCE
            </p>

            <h2 className="font-serif text-4xl font-bold md:text-5xl">
              What Makes Us Special
            </h2>

            <p className="mt-5 text-[#687267]">
              Every detail matters when it comes to creating
              an experience worth remembering.
            </p>
          </div>

          <div className="grid gap-7 md:grid-cols-3">
            {[
              {
                number: "01",
                icon: "✦",
                title: "Fresh Ingredients",
                description:
                  "Thoughtfully selected ingredients and carefully prepared dishes.",
              },
              {
                number: "02",
                icon: "♨",
                title: "Crafted with Passion",
                description:
                  "A love for flavours, creativity and beautiful food presentation.",
              },
              {
                number: "03",
                icon: "♡",
                title: "Memorable Moments",
                description:
                  "A welcoming atmosphere designed for sharing special moments.",
              },
            ].map((feature) => (
              <div
                key={feature.number}
                className="group rounded-3xl bg-[#faf8f2] p-9 shadow-sm transition duration-300 hover:-translate-y-2 hover:shadow-xl"
              >
                <span className="text-4xl text-[#b77b52]">
                  {feature.icon}
                </span>

                <p className="mt-6 text-xs font-bold tracking-widest text-[#b77b52]">
                  {feature.number}
                </p>

                <h3 className="mt-3 font-serif text-2xl font-bold">
                  {feature.title}
                </h3>

                <p className="mt-4 leading-7 text-[#687267]">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* MENU PROMOTION */}
      <section className="bg-[#f3f0e7] px-6 py-24">
        <div className="mx-auto max-w-5xl rounded-3xl bg-[#314638] px-7 py-16 text-center text-white shadow-xl md:px-16">
          <p className="mb-4 text-sm font-bold uppercase tracking-[0.3em] text-[#e9bd91]">
            FROM OUR KITCHEN
          </p>

          <h2 className="font-serif text-4xl font-bold md:text-5xl">
            Discover Our Delicious Menu
          </h2>

          <p className="mx-auto mt-6 max-w-xl leading-8 text-white/75">
            Explore our selection of freshly prepared dishes
            and find something delicious for every occasion.
          </p>

          <a
            href="/menu"
            className="mt-9 inline-block rounded-full bg-[#e9bd91] px-9 py-4 font-bold text-[#26352b] transition hover:-translate-y-1 hover:bg-white"
          >
            VIEW FULL MENU →
          </a>
        </div>
      </section>

      {/* VISIT US */}
      <section
        id="visit"
        className="mx-auto max-w-7xl px-6 py-24"
      >
        <div className="grid gap-12 md:grid-cols-2">
          <div>
            <p className="mb-4 text-sm font-bold uppercase tracking-[0.3em] text-[#b77b52]">
              COME FIND US
            </p>

            <h2 className="font-serif text-4xl font-bold md:text-5xl">
              Your Table Is Waiting.
            </h2>

            <p className="mt-6 leading-8 text-[#687267]">
              Whether it's a relaxed lunch, a special celebration
              or an evening with friends, we'd love to welcome you.
            </p>

            <div className="mt-9 space-y-7">
              <div>
                <h3 className="font-bold">Our Location</h3>

                <p className="mt-2 whitespace-pre-line text-[#687267]">
                  {restaurantAddress || "Address will be updated soon."}
                </p>
              </div>

              <div>
                <h3 className="font-bold">Opening Hours</h3>

                <p className="mt-2 whitespace-pre-line text-[#687267]">
                  {openingHours || "Opening hours will be updated soon."}
                </p>
              </div>

              <div>
                <h3 className="font-bold">Contact</h3>

                {restaurantPhone ? (
                  <a
                    href={`tel:${restaurantPhone.replace(/[^\d+]/g, "")}`}
                    className="mt-2 inline-block text-[#687267] transition hover:text-[#b77b52]"
                  >
                    {restaurantPhone}
                  </a>
                ) : (
                  <p className="mt-2 text-[#687267]">
                    Contact information will be updated soon.
                  </p>
                )}
              </div>
            </div>

            <a
              href="/reserve"
              className="mt-9 inline-block rounded-full bg-[#314638] px-8 py-4 font-bold text-white transition hover:-translate-y-1 hover:bg-[#b77b52]"
            >
              RESERVE YOUR TABLE →
            </a>
          </div>

          <div className="overflow-hidden rounded-3xl shadow-xl">
            <img
              src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1000&q=85"
              alt="Beautiful restaurant interior"
              loading="lazy"
              className="h-full min-h-[400px] w-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* RESERVATION PROMOTION */}
      <section className="bg-[#314638] px-6 py-20 text-center text-white">
        <div className="mx-auto max-w-3xl">
          <p className="mb-4 text-sm font-bold uppercase tracking-[0.3em] text-[#e9bd91]">
            A PLACE AT OUR TABLE
          </p>

          <h2 className="font-serif text-4xl font-bold md:text-5xl">
            Make Your Visit Special.
          </h2>

          <p className="mx-auto mt-6 max-w-xl leading-8 text-white/75">
            Reserve your table and let us make your dining
            experience memorable.
          </p>

          <a
            href="/reserve"
            className="mt-9 inline-block rounded-full bg-[#e9bd91] px-9 py-4 font-bold text-[#26352b] transition hover:-translate-y-1 hover:bg-white"
          >
            RESERVE A TABLE →
          </a>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-[#1e3025] px-6 py-12 text-center text-white">
        <h2 className="font-serif text-3xl font-bold">
          Saffron <span className="text-[#e9bd91]">&</span> Sage.
        </h2>

        <p className="mt-4 text-sm text-white/60">
          Fresh flavours. Beautiful moments. Made with love.
        </p>

        <div className="mt-7 flex flex-wrap justify-center gap-6 text-sm text-white/75">
          <a href="#home" className="hover:text-[#e9bd91]">
            Home
          </a>

          <a href="#about" className="hover:text-[#e9bd91]">
            Our Story
          </a>

          <a href="/menu" className="hover:text-[#e9bd91]">
            Menu
          </a>

          <a href="#visit" className="hover:text-[#e9bd91]">
            Visit Us
          </a>

          <a href="/reserve" className="hover:text-[#e9bd91]">
            Reserve a Table
          </a>

          <a href="/cart" className="hover:text-[#e9bd91]">
            Cart
          </a>

          <a href="/login" className="hover:text-[#e9bd91]">
            Sign In
          </a>

          <a href="/signup" className="hover:text-[#e9bd91]">
            Sign Up
          </a>
        </div>

        <p className="mt-8 text-xs text-white/40">
          © {new Date().getFullYear()} Saffron & Sage. All rights reserved.
        </p>

        {/* ADMIN LOGIN */}
        <div className="mt-5 border-t border-white/10 pt-5">
          <a
            href="/admin/login"
            className="text-xs text-white/35 transition hover:text-[#e9bd91]"
          >
            Admin Login
          </a>
        </div>
      </footer>

      {/* FLOATING CART BAR */}
      {cartLoaded && cartCount > 0 && (
        <div className="fixed bottom-4 left-4 right-4 z-40 mx-auto max-w-3xl">
          <a
            href="/cart"
            className="flex items-center justify-between gap-4 rounded-2xl bg-[#314638] px-5 py-4 text-white shadow-2xl transition hover:bg-[#26352b] sm:px-7"
          >
            <div>
              <p className="text-sm font-bold">
                {cartCount} {cartCount === 1 ? "Item" : "Items"} in your cart
              </p>

              <p className="mt-1 text-xs text-white/70">
                View your order and checkout
              </p>
            </div>

            <div className="shrink-0 text-right">
              <p className="text-xs text-white/70">Total</p>

              <p className="font-serif text-lg font-bold">
                Rs. {cartTotal.toLocaleString("en-PK")}
              </p>
            </div>
          </a>
        </div>
      )}
    </main>
  );
}
