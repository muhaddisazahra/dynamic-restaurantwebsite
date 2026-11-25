
"use client";

import { useEffect, useState, type FormEvent } from "react";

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

const categories = [
  "All",
  "Starters",
  "Main Course",
  "Desserts",
  "Drinks",
];

export default function Home() {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartLoaded, setCartLoaded] = useState(false);
  const [cartMessage, setCartMessage] = useState("");

  // RESTAURANT INFORMATION
  const [restaurantPhone, setRestaurantPhone] = useState("");
  const [restaurantAddress, setRestaurantAddress] = useState("");
  const [openingHours, setOpeningHours] = useState("");

  // RESERVATION STATES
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

  // ADD ITEM TO ORDER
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

    setCartMessage(`${item.name} added to your order!`);

    window.setTimeout(() => {
      setCartMessage("");
    }, 2500);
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

  const filteredItems =
    selectedCategory === "All"
      ? items
      : items.filter((item) => item.category === selectedCategory);

  return (
    <main className="bg-[#f8f5ed] text-[#29382d]">

      {/* NAVBAR */}
      <nav className="sticky top-0 z-50 border-b border-[#ddd5c6] bg-[#f8f5ed]/95 backdrop-blur-lg">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-5">
          <a href="#home" className="font-serif text-2xl font-bold">
            Saffron <span className="text-[#b77b52]">&</span> Sage.
          </a>

          <div className="hidden gap-8 text-sm font-medium md:flex">
            <a href="#home" className="hover:text-[#b77b52]">Home</a>
            <a href="#about" className="hover:text-[#b77b52]">Our Story</a>
            <a href="#why-us" className="hover:text-[#b77b52]">Our Values</a>
            <a href="#menu" className="hover:text-[#b77b52]">Menu</a>
            <a href="#visit" className="hover:text-[#b77b52]">Visit Us</a>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href="/cart"
              className="relative rounded-full border border-[#b77b52] px-5 py-3 text-sm font-semibold text-[#314638] transition hover:bg-[#b77b52] hover:text-white"
            >
              Your Order
              {cartCount > 0 && (
                <span className="ml-2 inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-[#314638] px-1.5 text-xs text-white">
                  {cartCount}
                </span>
              )}
            </a>

            <a
              href="#reservations"
              className="rounded-full bg-[#314638] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#b77b52]"
            >
              Reserve a Table
            </a>
          </div>
        </div>
      </nav>

      {/* HERO */}
      <section
        id="home"
        className="hero-section relative flex min-h-[680px] items-center overflow-hidden px-6"
      >
        <div className="absolute inset-0 bg-black/60" />

        <div className="relative z-10 mx-auto w-full max-w-7xl py-28">
          <p className="mb-6 text-sm font-bold uppercase tracking-[0.3em] text-[#e9bd91]">
            SAFFRON & SAGE · FRESH INGREDIENTS
          </p>

          <h1 className="max-w-4xl font-serif text-5xl font-bold leading-tight text-white md:text-7xl lg:text-8xl">
            Where Every Bite
            <br />
            <span className="italic text-[#e9bd91]">
              Tells a Story.
            </span>
          </h1>

          <p className="mt-8 max-w-xl text-lg leading-8 text-white/85">
            Discover exceptional flavours, beautifully prepared
            dishes and moments worth sharing.
          </p>

          <div className="mt-10 flex flex-wrap gap-4">
            <a
              href="#menu"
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
            href="#menu"
            className="mt-8 inline-block border-b-2 border-[#314638] pb-2 font-semibold"
          >
            Discover our menu →
          </a>
        </div>

        <div className="overflow-hidden rounded-3xl shadow-xl">
          <img
            src="https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=1000&q=85"
            alt="Elegant restaurant dining experience"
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

      {/* MENU */}
      <section id="menu" className="bg-[#f3f0e7] px-6 py-24">
        <div className="mx-auto max-w-7xl">

          <div className="mb-12 text-center">
            <p className="mb-4 text-sm font-bold uppercase tracking-[0.3em] text-[#b77b52]">
              FROM OUR KITCHEN
            </p>

            <h2 className="font-serif text-4xl font-bold md:text-5xl">
              Our Delicious Menu
            </h2>

            <p className="mt-5 text-[#687267]">
              Discover something delicious for every occasion.
            </p>
          </div>

          {/* CATEGORY FILTERS */}
          <div className="mb-10 flex flex-wrap justify-center gap-3">
            {categories.map((item) => (
              <button
                key={item}
                onClick={() => setSelectedCategory(item)}
                className={`rounded-full px-6 py-3 text-sm font-semibold transition ${
                  selectedCategory === item
                    ? "bg-[#314638] text-white"
                    : "border border-[#d8d1c4] bg-white hover:bg-[#314638] hover:text-white"
                }`}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="mb-8">
            <h3 className="font-serif text-2xl font-bold">
              {selectedCategory === "All" ? "All Dishes" : selectedCategory}
            </h3>

            <p className="mt-1 text-sm text-[#687267]">
              {filteredItems.length} dishes available
            </p>
          </div>

          {cartMessage && (
            <div
              role="status"
              className="mb-6 rounded-xl border border-[#cbd6c6] bg-[#e8eadf] p-4 text-center font-semibold text-[#314638]"
            >
              {cartMessage}
              <a
                href="/cart"
                className="ml-2 underline underline-offset-4"
              >
                View order
              </a>
            </div>
          )}

          {message && (
            <p
              role="status"
              className="mb-6 rounded-xl bg-white p-4 text-center"
            >
              {message}
            </p>
          )}

          {/* CUSTOMER MENU CARDS */}
          {loading ? (
            <p className="py-16 text-center">
              Loading delicious dishes...
            </p>
          ) : filteredItems.length === 0 ? (
            <div className="rounded-3xl bg-white p-12 text-center">
              <h3 className="font-serif text-2xl font-bold">
                No dishes found
              </h3>

              <p className="mt-3 text-[#687267]">
                Please check another menu category.
              </p>
            </div>
          ) : (
            <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {filteredItems.map((item) => (
                <article
                  key={item.id}
                  className="group overflow-hidden rounded-2xl border border-[#e2dacb] bg-[#faf8f2] shadow-sm transition duration-300 hover:-translate-y-2 hover:shadow-xl"
                >
                  {item.image_url ? (
                    <div className="h-40 overflow-hidden bg-[#eae7dc]">
                      <img
                        src={item.image_url}
                        alt={item.name}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                    </div>
                  ) : (
                    <div className="flex h-40 items-center justify-center bg-[#eae7dc]">
                      <span className="text-sm text-[#687267]">
                        Image coming soon
                      </span>
                    </div>
                  )}

                  <div className="p-7">
                    <div className="flex items-center justify-between gap-3">
                      <span className="rounded-full bg-[#e8eadf] px-4 py-2 text-xs font-bold uppercase">
                        {item.category}
                      </span>

                      <span className="font-serif text-lg font-bold text-[#b77b52]">
                        Rs. {Number(item.price).toLocaleString("en-PK")}
                      </span>
                    </div>

                    <h3 className="mt-6 font-serif text-2xl font-bold">
                      {item.name}
                    </h3>

                    <p className="mt-4 min-h-16 leading-7 text-[#687267]">
                      {item.description}
                    </p>

                    <div className="mt-7 border-t border-[#e2dacb] pt-5">
                      <p className="mb-4 text-sm font-semibold text-[#314638]">
                        Freshly prepared for you
                      </p>

                      <button
                        onClick={() => addToOrder(item)}
                        className="w-full rounded-full bg-[#314638] px-6 py-3.5 text-sm font-bold text-white transition hover:-translate-y-1 hover:bg-[#b77b52]"
                      >
                        Order Now →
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
          </div>

          <div className="overflow-hidden rounded-3xl shadow-xl">
            <img
              src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1000&q=85"
              alt="Beautiful restaurant interior"
              className="h-full min-h-[400px] w-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* RESERVATIONS */}
      <section
        id="reservations"
        className="bg-[#314638] px-6 py-24 text-white"
      >
        <div className="mx-auto max-w-4xl">

          <div className="mb-12 text-center">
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
          </div>

          {/* RESERVATION FORM */}
          <form
            onSubmit={handleReservationSubmit}
            className="rounded-3xl bg-[#f8f5ed] p-7 text-[#29382d] shadow-2xl md:p-10"
          >
            <h3 className="mb-8 text-center font-serif text-2xl font-bold">
              Reserve Your Table
            </h3>

            <div className="grid gap-6 md:grid-cols-2">

              {/* CUSTOMER NAME */}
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
                  className="w-full rounded-xl border border-[#ddd5c6] bg-white px-4 py-3 outline-none transition focus:border-[#b77b52]"
                />
              </div>

              {/* CUSTOMER PHONE */}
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
                  className="w-full rounded-xl border border-[#ddd5c6] bg-white px-4 py-3 outline-none transition focus:border-[#b77b52]"
                />
              </div>

              {/* RESERVATION DATE */}
              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Reservation Date *
                </label>

                <input
                  type="date"
                  name="reservation_date"
                  required
                  min={new Date().toLocaleDateString("en-CA")}
                  className="w-full rounded-xl border border-[#ddd5c6] bg-white px-4 py-3 outline-none transition focus:border-[#b77b52]"
                />
              </div>

              {/* RESERVATION TIME */}
              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Reservation Time *
                </label>

                <select
                  name="reservation_time"
                  required
                  defaultValue=""
                  className="w-full rounded-xl border border-[#ddd5c6] bg-white px-4 py-3 outline-none transition focus:border-[#b77b52]"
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

              {/* NUMBER OF GUESTS */}
              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Number of Guests *
                </label>

                <select
                  name="guests"
                  required
                  defaultValue="2"
                  className="w-full rounded-xl border border-[#ddd5c6] bg-white px-4 py-3 outline-none transition focus:border-[#b77b52]"
                >
                  {Array.from(
                    { length: 30 },
                    (_, index) => index + 1
                  ).map((number) => (
                    <option key={number} value={number}>
                      {number} {number === 1 ? "Guest" : "Guests"}
                    </option>
                  ))}
                </select>
              </div>

              {/* SPECIAL REQUEST */}
              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Special Request (Optional)
                </label>

                <input
                  type="text"
                  name="special_request"
                  maxLength={1000}
                  placeholder="Any special requirements?"
                  className="w-full rounded-xl border border-[#ddd5c6] bg-white px-4 py-3 outline-none transition focus:border-[#b77b52]"
                />
              </div>

            </div>

            {/* SUCCESS MESSAGE */}
            {reservationMessage && (
              <p
                role="status"
                className="mt-6 rounded-xl border border-green-200 bg-green-50 p-4 text-center text-sm font-semibold text-green-800"
              >
                {reservationMessage}
              </p>
            )}

            {/* ERROR MESSAGE */}
            {reservationError && (
              <p
                role="alert"
                className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-center text-sm font-semibold text-red-700"
              >
                {reservationError}
              </p>
            )}

            {/* SUBMIT BUTTON */}
            <button
              type="submit"
              disabled={reservationSubmitting}
              className="mt-8 w-full rounded-full bg-[#314638] px-8 py-4 font-bold text-white transition hover:bg-[#b77b52] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {reservationSubmitting
                ? "Submitting Reservation..."
                : "Request a Reservation →"}
            </button>

            <p className="mt-5 text-center text-xs text-[#687267]">
              Your reservation will remain pending until confirmed by our team.
            </p>
          </form>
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
          <a href="#home" className="hover:text-[#e9bd91]">Home</a>
          <a href="#about" className="hover:text-[#e9bd91]">Our Story</a>
          <a href="#menu" className="hover:text-[#e9bd91]">Menu</a>
          <a href="#visit" className="hover:text-[#e9bd91]">Contact</a>
          <a href="/cart" className="hover:text-[#e9bd91]">Your Order</a>
        </div>

        <p className="mt-8 text-xs text-white/40">
          © {new Date().getFullYear()} Saffron & Sage. All rights reserved.
        </p>

        {/* ADMIN LOGIN AT THE VERY BOTTOM */}
        <div className="mt-5 border-t border-white/10 pt-5">
          <a
            href="/admin/login"
            className="text-xs text-white/35 transition hover:text-[#e9bd91]"
          >
            Admin Login
          </a>
        </div>
      </footer>

    </main>
  );
}
