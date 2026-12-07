
"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

type MenuItem = {
  id: number;
  name: string;
  price: number | string;
  description: string;
  category: string;
  image_url: string | null;
};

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

const categories = ["All", "Starters", "Main Course", "Desserts", "Drinks"];

export default function Home() {
  const router = useRouter();
  const { data: session, isPending: sessionPending } =
    authClient.useSession();

  const [items, setItems] = useState<MenuItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartLoaded, setCartLoaded] = useState(false);
  const [cartMessage, setCartMessage] = useState("");

  const [authError, setAuthError] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [restaurantPhone, setRestaurantPhone] = useState("");
  const [restaurantAddress, setRestaurantAddress] = useState("");
  const [openingHours, setOpeningHours] = useState("");

  const [reservationSubmitting, setReservationSubmitting] = useState(false);
  const [reservationMessage, setReservationMessage] = useState("");
  const [reservationError, setReservationError] = useState("");

  // FETCH MENU
  useEffect(() => {
    async function fetchMenu() {
      try {
        const response = await fetch("/api/menu", {
          cache: "no-store",
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error("Unable to load menu.");
        }

        setItems(data);
      } catch {
        setMessage("Unable to load menu. Please refresh the page.");
      } finally {
        setLoading(false);
      }
    }

    fetchMenu();
  }, []);

  // FETCH RESTAURANT SETTINGS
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

  // ADD ITEM TO CART
  function addToOrder(item: MenuItem) {
    setCart((previousCart) => {
      const existingItem = previousCart.find(
        (cartItem) => cartItem.id === item.id
      );

      if (existingItem) {
        return previousCart.map((cartItem) =>
          cartItem.id === item.id
            ? { ...cartItem, quantity: cartItem.quantity + 1 }
            : cartItem
        );
      }

      return [
        ...previousCart,
        {
          id: item.id,
          name: item.name,
          price: Number(item.price),
          image_url: item.image_url,
          quantity: 1,
        },
      ];
    });

    setCartMessage(`${item.name} added to your cart!`);

    window.setTimeout(() => {
      setCartMessage("");
    }, 2500);
  }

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

  // CLOSE MOBILE MENU WHEN NAVIGATING
  function closeMobileMenu() {
    setMobileMenuOpen(false);
  }

  // SUBMIT RESERVATION
  async function handleReservationSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setReservationSubmitting(true);
    setReservationMessage("");
    setReservationError("");

    const form = event.currentTarget;
    const formData = new FormData(form);

    const reservationData = {
      customer_name: formData.get("customer_name"),
      customer_phone: formData.get("customer_phone"),
      reservation_date: formData.get("reservation_date"),
      reservation_time: formData.get("reservation_time"),
      guests: Number(formData.get("guests")),
      special_request: formData.get("special_request"),
    };

    try {
      const response = await fetch("/api/reservations", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(reservationData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to submit reservation."
        );
      }

      setReservationMessage(data.message);
      form.reset();
    } catch (error) {
      setReservationError(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setReservationSubmitting(false);
    }
  }

  const cartCount = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const cartTotal = cart.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  const filteredItems =
    selectedCategory === "All"
      ? items
      : items.filter((item) => item.category === selectedCategory);

  const navLinks = [
    { label: "Home", href: "#home" },
    { label: "Our Story", href: "#about" },
    { label: "Menu", href: "#menu" },
    { label: "Visit Us", href: "#visit" },
  ];

  return (
    <main className="overflow-hidden bg-[#F8F6F0] text-[#263D32]">
      {/* NAVBAR */}
      <header className="sticky top-0 z-50 border-b border-[#e8e2d7] bg-[#F8F6F0]/95 shadow-sm backdrop-blur-xl">
        <nav className="mx-auto flex max-w-[1440px] items-center justify-between gap-5 px-5 py-4 sm:px-8 lg:px-12">
          {/* BRAND */}
          <a
            href="#home"
            onClick={closeMobileMenu}
            className="shrink-0"
          >
            <span className="block font-serif text-2xl font-bold tracking-tight sm:text-3xl">
              Saffron <span className="italic text-[#B88756]">&</span> Sage
            </span>
            <span className="mt-0.5 block text-[9px] font-semibold uppercase tracking-[0.32em] text-[#777B70]">
              A Taste to Remember
            </span>
          </a>

          {/* DESKTOP NAVIGATION */}
          <div className="hidden items-center gap-8 lg:flex">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="text-sm font-medium text-[#526056] transition hover:text-[#B88756]"
              >
                {link.label}
              </a>
            ))}
          </div>

          {/* DESKTOP ACTIONS */}
          <div className="hidden items-center gap-3 lg:flex">
            <a
              href="/cart"
              className="relative rounded-full border border-[#d8d2c6] px-5 py-2.5 text-sm font-semibold transition hover:border-[#263D32] hover:bg-[#263D32] hover:text-white"
            >
              Cart
              {cartCount > 0 && (
                <span className="ml-2 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#B88756] px-1 text-[11px] text-white">
                  {cartCount}
                </span>
              )}
            </a>

            {sessionPending ? (
              <span className="h-10 w-24 animate-pulse rounded-full bg-[#e9e5dc]" />
            ) : session?.user ? (
              <>
                <a
                  href="/my-orders"
                  className="px-2 py-2 text-sm font-medium text-[#526056] transition hover:text-[#B88756]"
                >
                  My Orders
                </a>

                <a
                  href="/account"
                  className="px-2 py-2 text-sm font-medium text-[#526056] transition hover:text-[#B88756]"
                >
                  My Account
                </a>

                <button
                  type="button"
                  onClick={handleSignOut}
                  className="text-sm font-semibold text-[#9B604B] transition hover:text-[#263D32]"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <div className="flex items-center rounded-full border border-[#263D32] p-1">
                <a
                  href="/login"
                  className="rounded-full bg-[#263D32] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#B88756]"
                >
                  Sign In
                </a>

                <a
                  href="/signup"
                  className="rounded-full px-4 py-2 text-sm font-semibold text-[#263D32] transition hover:bg-[#EEECE3]"
                >
                  Sign Up
                </a>
              </div>
            )}

            <a
              href="#reservations"
              className="rounded-full bg-[#263D32] px-6 py-3 text-sm font-semibold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-[#B88756]"
            >
              Reserve a Table
            </a>
          </div>

          {/* MOBILE ACTIONS */}
          <div className="flex items-center gap-2 lg:hidden">
            <a
              href="/cart"
              aria-label="Shopping cart"
              className="relative rounded-full border border-[#d8d2c6] px-3 py-2 text-sm font-semibold"
            >
              Cart
              {cartCount > 0 && (
                <span className="ml-1 rounded-full bg-[#B88756] px-1.5 py-0.5 text-[10px] text-white">
                  {cartCount}
                </span>
              )}
            </a>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#d8d2c6] text-xl"
            >
              {mobileMenuOpen ? "×" : "☰"}
            </button>
          </div>
        </nav>

        {/* MOBILE MENU */}
        {mobileMenuOpen && (
          <div className="border-t border-[#e8e2d7] bg-[#F8F6F0] px-6 py-6 shadow-lg lg:hidden">
            <div className="mx-auto flex max-w-xl flex-col gap-5">
              {navLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  onClick={closeMobileMenu}
                  className="text-sm font-semibold text-[#526056]"
                >
                  {link.label}
                </a>
              ))}

              <a
                href="#reservations"
                onClick={closeMobileMenu}
                className="rounded-full bg-[#263D32] px-5 py-3 text-center text-sm font-semibold text-white"
              >
                Reserve a Table
              </a>

              {sessionPending ? (
                <span className="text-sm text-[#777B70]">
                  Loading account...
                </span>
              ) : session?.user ? (
                <>
                  <a
                    href="/my-orders"
                    onClick={closeMobileMenu}
                    className="text-sm font-semibold text-[#526056]"
                  >
                    My Orders
                  </a>

                  <a
                    href="/account"
                    onClick={closeMobileMenu}
                    className="text-sm font-semibold text-[#526056]"
                  >
                    My Account
                  </a>

                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="text-left text-sm font-semibold text-[#9B604B]"
                  >
                    Sign Out
                  </button>
                </>
              ) : (
                <div className="flex w-fit items-center rounded-full border border-[#263D32] p-1">
                  <a
                    href="/login"
                    onClick={closeMobileMenu}
                    className="rounded-full bg-[#263D32] px-5 py-2.5 text-sm font-semibold text-white"
                  >
                    Sign In
                  </a>

                  <a
                    href="/signup"
                    onClick={closeMobileMenu}
                    className="rounded-full px-5 py-2.5 text-sm font-semibold text-[#263D32]"
                  >
                    Sign Up
                  </a>
                </div>
              )}
            </div>
          </div>
        )}

        {authError && (
          <p
            role="alert"
            className="mx-auto max-w-7xl px-6 pb-3 text-right text-sm text-red-700"
          >
            {authError}
          </p>
        )}
      </header>

      {/* HERO */}
      <section
        id="home"
        className="relative flex min-h-[650px] items-center overflow-hidden bg-[#263D32] px-6 sm:min-h-[720px]"
        style={{
          backgroundImage:
            "linear-gradient(90deg, rgba(20,35,27,0.88) 0%, rgba(20,35,27,0.68) 48%, rgba(20,35,27,0.20) 100%), url('https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=2000&q=90')",
          backgroundPosition: "center",
          backgroundSize: "cover",
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-t from-[#17291f]/40 to-transparent" />

        <div className="relative z-10 mx-auto w-full max-w-7xl py-28">
          <div className="max-w-3xl">
            <div className="mb-7 flex items-center gap-3">
              <span className="h-px w-12 bg-[#D9B58D]" />
              <p className="text-xs font-semibold uppercase tracking-[0.32em] text-[#E6C49D] sm:text-sm">
                Welcome to Saffron & Sage
              </p>
            </div>

            <h1 className="font-serif text-5xl font-medium leading-[1.12] tracking-tight text-white sm:text-6xl md:text-7xl lg:text-[82px]">
              Good Food.
              <br />
              <span className="italic text-[#E6C49D]">
                Beautiful Moments.
              </span>
            </h1>

            <p className="mt-8 max-w-xl text-base leading-8 text-white/85 sm:text-lg">
              Discover thoughtfully prepared dishes, inviting flavours
              and a dining experience made for sharing.
            </p>

            <div className="mt-10 flex flex-wrap items-center gap-4">
              <a
                href="#menu"
                className="rounded-full bg-[#D9B58D] px-8 py-4 text-sm font-bold text-[#263D32] shadow-lg transition duration-300 hover:-translate-y-1 hover:bg-white"
              >
                EXPLORE OUR MENU
                <span className="ml-2">→</span>
              </a>

              <a
                href="#about"
                className="rounded-full border border-white/70 px-8 py-4 text-sm font-semibold text-white transition duration-300 hover:bg-white hover:text-[#263D32]"
              >
                OUR STORY
              </a>
            </div>
          </div>
        </div>

        <div className="absolute bottom-8 right-8 hidden items-center gap-3 text-xs uppercase tracking-[0.25em] text-white/70 md:flex">
          <span className="h-px w-10 bg-white/60" />
          A Taste to Remember
        </div>
      </section>

      {/* INTRO STRIP */}
      <section className="border-b border-[#e9e3d8] bg-[#F8F6F0] px-6 py-7">
        <div className="mx-auto grid max-w-6xl gap-5 text-center sm:grid-cols-3 sm:gap-8">
          <div>
            <p className="font-serif text-lg italic text-[#263D32]">
              Fresh Ingredients
            </p>
            <p className="mt-1 text-xs uppercase tracking-widest text-[#85877D]">
              Quality in every bite
            </p>
          </div>
          <div className="border-y border-[#e9e3d8] py-5 sm:border-x sm:border-y-0 sm:py-0">
            <p className="font-serif text-lg italic text-[#263D32]">
              Made with Care
            </p>
            <p className="mt-1 text-xs uppercase tracking-widest text-[#85877D]">
              Thoughtful preparation
            </p>
          </div>
          <div>
            <p className="font-serif text-lg italic text-[#263D32]">
              Moments Together
            </p>
            <p className="mt-1 text-xs uppercase tracking-widest text-[#85877D]">
              Food worth sharing
            </p>
          </div>
        </div>
      </section>

      {/* OUR STORY */}
      <section
        id="about"
        className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-20 sm:px-10 md:grid-cols-2 md:gap-20 md:py-28"
      >
        <div className="relative">
          <div className="absolute -left-4 -top-4 h-24 w-24 border-l border-t border-[#B88756]" />
          <img
            src="https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=1000&q=85"
            alt="Elegant restaurant dining experience"
            loading="lazy"
            className="relative h-[360px] w-full object-cover shadow-xl sm:h-[480px]"
          />
          <div className="absolute -bottom-5 -right-3 hidden bg-[#263D32] px-7 py-5 text-white sm:block">
            <p className="font-serif text-2xl italic">Made with love</p>
            <p className="mt-1 text-[10px] uppercase tracking-[0.2em] text-white/65">
              Saffron & Sage
            </p>
          </div>
        </div>

        <div className="pt-4 md:pl-4">
          <p className="mb-5 text-xs font-bold uppercase tracking-[0.3em] text-[#B88756]">
            A LITTLE ABOUT US
          </p>

          <h2 className="font-serif text-4xl font-medium leading-tight sm:text-5xl">
            More Than Just
            <br />
            <span className="italic text-[#B88756]">A Meal.</span>
          </h2>

          <div className="my-7 h-px w-16 bg-[#B88756]" />

          <p className="leading-8 text-[#687267]">
            At Saffron & Sage, we believe great food creates beautiful
            memories. Our philosophy is simple: celebrate fresh
            ingredients, thoughtful preparation and flavours that bring
            people together.
          </p>

          <p className="mt-5 leading-8 text-[#687267]">
            From comforting favourites to delightful desserts, every
            dish represents our love for good food and meaningful
            dining experiences.
          </p>

          <a
            href="#menu"
            className="mt-9 inline-flex items-center gap-3 border-b border-[#263D32] pb-2 text-sm font-bold transition hover:gap-5 hover:text-[#B88756]"
          >
            DISCOVER OUR MENU <span>→</span>
          </a>
        </div>
      </section>

      {/* WHY CHOOSE US */}
      <section id="why-us" className="bg-[#EEECE3] px-6 py-20 sm:py-24">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto mb-14 max-w-2xl text-center">
            <p className="mb-4 text-xs font-bold uppercase tracking-[0.3em] text-[#B88756]">
              THE SAFFRON EXPERIENCE
            </p>

            <h2 className="font-serif text-4xl font-medium sm:text-5xl">
              The Little Things
              <br />
              <span className="italic">That Matter.</span>
            </h2>

            <p className="mx-auto mt-5 max-w-lg leading-7 text-[#687267]">
              Every detail matters when it comes to creating an
              experience worth remembering.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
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
              <article
                key={feature.number}
                className="group border border-[#ded9cd] bg-[#F8F6F0] p-9 transition duration-300 hover:-translate-y-2 hover:shadow-xl sm:p-11"
              >
                <div className="flex items-center justify-between">
                  <span className="font-serif text-4xl text-[#B88756]">
                    {feature.icon}
                  </span>
                  <span className="text-xs tracking-[0.2em] text-[#A4A398]">
                    {feature.number}
                  </span>
                </div>

                <h3 className="mt-8 font-serif text-2xl font-medium">
                  {feature.title}
                </h3>

                <p className="mt-4 leading-7 text-[#687267]">
                  {feature.description}
                </p>

                <div className="mt-7 h-px w-10 bg-[#B88756] transition-all duration-300 group-hover:w-20" />
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* MENU */}
      <section id="menu" className="bg-[#F8F6F0] px-6 py-20 sm:py-28">
        <div className="mx-auto max-w-7xl">
          <div className="mb-12 text-center">
            <p className="mb-4 text-xs font-bold uppercase tracking-[0.3em] text-[#B88756]">
              FROM OUR KITCHEN
            </p>

            <h2 className="font-serif text-4xl font-medium sm:text-5xl">
              A Menu to <span className="italic">Savour.</span>
            </h2>

            <p className="mx-auto mt-5 max-w-lg leading-7 text-[#687267]">
              Discover something delicious for every occasion.
            </p>

            <div className="mx-auto mt-7 h-px w-16 bg-[#B88756]" />
          </div>

          {/* CATEGORY FILTERS */}
          <div className="mb-12 flex flex-wrap justify-center gap-2 sm:gap-3">
            {categories.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setSelectedCategory(item)}
                className={`rounded-full px-5 py-3 text-xs font-bold transition duration-300 sm:px-7 ${
                  selectedCategory === item
                    ? "bg-[#263D32] text-white shadow-md"
                    : "border border-[#ded9cd] bg-white text-[#526056] hover:border-[#263D32] hover:bg-[#263D32] hover:text-white"
                }`}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="mb-7 flex flex-wrap items-end justify-between gap-3 border-b border-[#e5dfd4] pb-5">
            <div>
              <h3 className="font-serif text-2xl font-medium">
                {selectedCategory === "All"
                  ? "Our Dishes"
                  : selectedCategory}
              </h3>
              <p className="mt-1 text-sm text-[#85877D]">
                {filteredItems.length} dishes available
              </p>
            </div>
          </div>

          {/* MENU ERROR */}
          {message && (
            <p
              role="status"
              className="mb-7 bg-white p-5 text-center text-sm text-red-700"
            >
              {message}
            </p>
          )}

          {/* MENU LOADING */}
          {loading ? (
            <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((number) => (
                <div
                  key={number}
                  className="animate-pulse bg-white"
                >
                  <div className="h-56 bg-[#e9e5dc]" />
                  <div className="space-y-4 p-7">
                    <div className="h-4 w-1/3 bg-[#e9e5dc]" />
                    <div className="h-6 w-2/3 bg-[#e9e5dc]" />
                    <div className="h-4 w-full bg-[#e9e5dc]" />
                  </div>
                </div>
              ))}
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="border border-[#e5dfd4] bg-white px-6 py-16 text-center">
              <h3 className="font-serif text-2xl">
                No dishes found
              </h3>
              <p className="mt-3 text-sm text-[#687267]">
                Please check another menu category.
              </p>
            </div>
          ) : (
            <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {filteredItems.map((item) => (
                <article
                  key={item.id}
                  className="group overflow-hidden border border-[#e8e2d7] bg-white transition duration-300 hover:-translate-y-1 hover:shadow-xl"
                >
                  {item.image_url ? (
                    <div className="h-56 overflow-hidden bg-[#eae7dc]">
                      <img
                        src={item.image_url}
                        alt={item.name}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                      />
                    </div>
                  ) : (
                    <div className="flex h-56 items-center justify-center bg-[#EEECE3]">
                      <span className="text-sm text-[#85877D]">
                        Image coming soon
                      </span>
                    </div>
                  )}

                  <div className="p-6 sm:p-7">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#B88756]">
                        {item.category}
                      </span>

                      <span className="font-serif text-lg font-semibold text-[#263D32]">
                        Rs. {Number(item.price).toLocaleString("en-PK")}
                      </span>
                    </div>

                    <h3 className="mt-4 font-serif text-2xl font-medium">
                      {item.name}
                    </h3>

                    <p className="mt-3 min-h-14 text-sm leading-7 text-[#777D73]">
                      {item.description}
                    </p>

                    <div className="mt-6 border-t border-[#eee9df] pt-5">
                      <button
                        type="button"
                        onClick={() => addToOrder(item)}
                        className="w-full rounded-full bg-[#263D32] px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-white transition duration-300 hover:bg-[#B88756]"
                      >
                        Add to Cart <span className="ml-2">+</span>
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* VISIT US */}
      <section
        id="visit"
        className="bg-[#EEECE3] px-6 py-20 sm:py-28"
      >
        <div className="mx-auto grid max-w-7xl items-center gap-12 md:grid-cols-2 md:gap-20">
          <div>
            <p className="mb-5 text-xs font-bold uppercase tracking-[0.3em] text-[#B88756]">
              COME FIND US
            </p>

            <h2 className="font-serif text-4xl font-medium leading-tight sm:text-5xl">
              Your Table
              <br />
              <span className="italic">Is Waiting.</span>
            </h2>

            <p className="mt-7 max-w-lg leading-8 text-[#687267]">
              Whether it's a relaxed lunch, a special celebration or
              an evening with friends, we'd love to welcome you.
            </p>

            <div className="mt-10 space-y-7">
              <div className="border-b border-[#dcd6c9] pb-5">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#B88756]">
                  Our Location
                </p>
                <p className="mt-3 whitespace-pre-line text-sm leading-7 text-[#526056]">
                  {restaurantAddress || "Address will be updated soon."}
                </p>
              </div>

              <div className="border-b border-[#dcd6c9] pb-5">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#B88756]">
                  Opening Hours
                </p>
                <p className="mt-3 whitespace-pre-line text-sm leading-7 text-[#526056]">
                  {openingHours || "Opening hours will be updated soon."}
                </p>
              </div>

              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#B88756]">
                  Contact
                </p>

                {restaurantPhone ? (
                  <a
                    href={`tel:${restaurantPhone.replace(/[^\d+]/g, "")}`}
                    className="mt-3 inline-block text-sm text-[#526056] transition hover:text-[#B88756]"
                  >
                    {restaurantPhone}
                  </a>
                ) : (
                  <p className="mt-3 text-sm text-[#526056]">
                    Contact information will be updated soon.
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="relative">
            <div className="absolute -bottom-4 -right-4 h-24 w-24 border-b border-r border-[#B88756]" />
            <img
              src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1200&q=85"
              alt="Beautiful restaurant interior"
              loading="lazy"
              className="relative h-[380px] w-full object-cover shadow-xl sm:h-[520px]"
            />
          </div>
        </div>
      </section>

      {/* RESERVATIONS */}
      <section
        id="reservations"
        className="bg-[#263D32] px-6 py-20 text-white sm:py-28"
      >
        <div className="mx-auto max-w-5xl">
          <div className="mb-12 text-center">
            <p className="mb-5 text-xs font-bold uppercase tracking-[0.3em] text-[#D9B58D]">
              A PLACE AT OUR TABLE
            </p>

            <h2 className="font-serif text-4xl font-medium sm:text-5xl">
              Make Your Visit
              <br />
              <span className="italic text-[#D9B58D]">Special.</span>
            </h2>

            <p className="mx-auto mt-6 max-w-xl text-sm leading-8 text-white/70">
              Reserve your table and let us make your dining
              experience memorable.
            </p>
          </div>

          {/* RESERVATION FORM */}
          <form
            onSubmit={handleReservationSubmit}
            className="bg-[#F8F6F0] p-6 text-[#263D32] shadow-2xl sm:p-10 md:p-12"
          >
            <div className="mb-9 text-center">
              <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#B88756]">
                YOUR DINING EXPERIENCE
              </p>
              <h3 className="mt-3 font-serif text-3xl font-medium">
                Reserve Your Table
              </h3>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Full Name *
                </label>
                <input
                  type="text"
                  name="customer_name"
                  required
                  maxLength={150}
                  placeholder="Enter your full name"
                  className="w-full border border-[#ded9cd] bg-white px-4 py-3.5 text-sm outline-none transition focus:border-[#B88756]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  name="customer_phone"
                  required
                  maxLength={30}
                  placeholder="03XXXXXXXXX"
                  className="w-full border border-[#ded9cd] bg-white px-4 py-3.5 text-sm outline-none transition focus:border-[#B88756]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Reservation Date *
                </label>
                <input
                  type="date"
                  name="reservation_date"
                  required
                  min={new Date().toLocaleDateString("en-CA")}
                  className="w-full border border-[#ded9cd] bg-white px-4 py-3.5 text-sm outline-none transition focus:border-[#B88756]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Reservation Time *
                </label>
                <select
                  name="reservation_time"
                  required
                  defaultValue=""
                  className="w-full border border-[#ded9cd] bg-white px-4 py-3.5 text-sm outline-none transition focus:border-[#B88756]"
                >
                  <option value="" disabled>
                    Select a time
                  </option>
                  <option value="12:00">12:00 PM</option>
                  <option value="13:00">1:00 PM</option>
                  <option value="14:00">2:00 PM</option>
                  <option value="15:00">3:00 PM</option>
                  <option value="16:00">4:00 PM</option>
                  <option value="17:00">5:00 PM</option>
                  <option value="18:00">6:00 PM</option>
                  <option value="19:00">7:00 PM</option>
                  <option value="20:00">8:00 PM</option>
                  <option value="21:00">9:00 PM</option>
                  <option value="22:00">10:00 PM</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Number of Guests *
                </label>
                <select
                  name="guests"
                  required
                  defaultValue="2"
                  className="w-full border border-[#ded9cd] bg-white px-4 py-3.5 text-sm outline-none transition focus:border-[#B88756]"
                >
                  {Array.from({ length: 30 }, (_, index) => index + 1).map(
                    (number) => (
                      <option key={number} value={number}>
                        {number} {number === 1 ? "Guest" : "Guests"}
                      </option>
                    )
                  )}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Special Request (Optional)
                </label>
                <input
                  type="text"
                  name="special_request"
                  maxLength={1000}
                  placeholder="Any special requirements?"
                  className="w-full border border-[#ded9cd] bg-white px-4 py-3.5 text-sm outline-none transition focus:border-[#B88756]"
                />
              </div>
            </div>

            {reservationMessage && (
              <p
                role="status"
                className="mt-7 border border-green-200 bg-green-50 p-4 text-center text-sm font-semibold text-green-800"
              >
                {reservationMessage}
              </p>
            )}

            {reservationError && (
              <p
                role="alert"
                className="mt-7 border border-red-200 bg-red-50 p-4 text-center text-sm font-semibold text-red-700"
              >
                {reservationError}
              </p>
            )}

            <button
              type="submit"
              disabled={reservationSubmitting}
              className="mt-8 w-full bg-[#263D32] px-8 py-4 text-sm font-bold uppercase tracking-wider text-white transition hover:bg-[#B88756] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {reservationSubmitting
                ? "Submitting Reservation..."
                : "Request a Reservation →"}
            </button>

            <p className="mt-5 text-center text-xs leading-6 text-[#85877D]">
              Your reservation will remain pending until confirmed by
              our team.
            </p>
          </form>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-[#192A21] px-6 py-14 text-center text-white">
        <a href="#home" className="inline-block">
          <h2 className="font-serif text-3xl font-bold sm:text-4xl">
            Saffron <span className="italic text-[#D9B58D]">&</span> Sage
          </h2>
        </a>

        <p className="mt-4 text-sm text-white/55">
          Fresh flavours. Beautiful moments. Made with love.
        </p>

        <div className="mx-auto my-8 h-px max-w-xs bg-white/15" />

        <div className="flex flex-wrap justify-center gap-x-7 gap-y-4 text-xs font-medium text-white/70">
          <a href="#home" className="transition hover:text-[#D9B58D]">
            Home
          </a>
          <a href="#about" className="transition hover:text-[#D9B58D]">
            Our Story
          </a>
          <a href="#menu" className="transition hover:text-[#D9B58D]">
            Menu
          </a>
          <a href="#visit" className="transition hover:text-[#D9B58D]">
            Contact
          </a>
          <a href="/cart" className="transition hover:text-[#D9B58D]">
            Cart
          </a>
          <a
            href="#reservations"
            className="transition hover:text-[#D9B58D]"
          >
            Reservations
          </a>
        </div>

        <p className="mt-10 text-[11px] text-white/35">
          © {new Date().getFullYear()} Saffron & Sage. All rights reserved.
        </p>

        <div className="mt-6 border-t border-white/10 pt-5">
          <a
            href="/admin/login"
            className="text-[11px] text-white/35 transition hover:text-[#D9B58D]"
          >
            Admin Login
          </a>
        </div>
      </footer>

      {/* ADD TO CART CONFIRMATION */}
      {cartMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-24 right-4 z-[70] flex max-w-[calc(100%-2rem)] items-center gap-3 rounded-xl border border-[#d9e2d5] bg-white px-5 py-4 text-sm font-semibold text-[#263D32] shadow-xl sm:right-8"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#edf0e8] text-lg text-[#263D32]">
            ✓
          </span>

          <span>{cartMessage}</span>

          <a
            href="/cart"
            className="ml-2 shrink-0 font-bold text-[#B88756] underline underline-offset-4"
          >
            View Cart
          </a>
        </div>
      )}

      {/* FLOATING CART BAR */}
      {cartLoaded && cartCount > 0 && (
        <div className="fixed bottom-0 left-0 right-0 z-[60] px-3 pb-3 sm:px-6 sm:pb-5">
          <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 rounded-2xl bg-[#263D32] px-4 py-3 text-white shadow-2xl sm:px-6 sm:py-4">
            <div className="flex min-w-0 items-center gap-3">
              <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/10 text-xl">
                🛒
                <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#D9B58D] px-1 text-[10px] font-bold text-[#263D32]">
                  {cartCount}
                </span>
              </div>

              <div className="min-w-0">
                <p className="text-sm font-semibold">
                  Your Cart
                </p>
                <p className="text-xs text-white/65">
                  {cartCount} {cartCount === 1 ? "item" : "items"} added
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-3 sm:gap-5">
              <div className="text-right">
                <p className="text-[10px] uppercase tracking-wider text-white/60">
                  Total
                </p>
                <p className="text-sm font-bold sm:text-base">
                  Rs. {cartTotal.toLocaleString("en-PK")}
                </p>
              </div>

              <a
                href="/cart"
                className="rounded-full bg-[#D9B58D] px-4 py-3 text-xs font-bold text-[#263D32] transition hover:bg-white sm:px-6 sm:text-sm"
              >
                View Cart →
              </a>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
