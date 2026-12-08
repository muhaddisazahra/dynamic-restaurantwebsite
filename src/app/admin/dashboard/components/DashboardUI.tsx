
import React from "react";

export const categories = [
  "Starters",
  "Main Course",
  "Desserts",
  "Drinks",
];

export const orderStatuses = [
  "pending",
  "preparing",
  "ready",
  "completed",
  "cancelled",
];

export const emptyForm = {
  name: "",
  price: "",
  description: "",
  category: "Main Course",
  image_url: "",
};

export const inputClass =
  "w-full rounded-xl border border-[#e5e7eb] bg-white px-4 py-3 text-sm text-[#25352b] outline-none transition placeholder:text-gray-400 focus:border-[#b99758] focus:ring-2 focus:ring-[#b99758]/15";

export const cardClass =
  "rounded-2xl border border-[#e8e8e3] bg-white shadow-sm";

export const goldButtonClass =
  "rounded-xl bg-[#c5a66a] px-5 py-3 text-sm font-semibold text-[#172019] transition hover:bg-[#d8bd87] disabled:cursor-not-allowed disabled:opacity-50";

export const outlineButtonClass =
  "rounded-xl border border-[#dedfd8] bg-white px-4 py-3 text-sm font-medium text-[#344439] transition hover:border-[#c5a66a] hover:bg-[#faf9f5] disabled:opacity-50";

export function formatPrice(value: number | string) {
  return Number(value).toLocaleString("en-PK", {
    maximumFractionDigits: 2,
  });
}

export function getStatusStyle(status: string) {
  switch (status) {
    case "pending":
      return "border-amber-200 bg-amber-50 text-amber-700";
    case "preparing":
      return "border-blue-200 bg-blue-50 text-blue-700";
    case "ready":
      return "border-purple-200 bg-purple-50 text-purple-700";
    case "completed":
    case "confirmed":
      return "border-green-200 bg-green-50 text-green-700";
    case "cancelled":
      return "border-red-200 bg-red-50 text-red-700";
    default:
      return "border-gray-200 bg-gray-50 text-gray-600";
  }
}

export function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div>
      <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#a7894e]">
        {eyebrow}
      </p>
      <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#25352b]">
        {title}
      </h2>
      <p className="mt-1 text-sm leading-6 text-[#7b817b]">
        {description}
      </p>
    </div>
  );
}

export function StatCard({
  label,
  value,
  detail,
  accent = "gold",
}: {
  label: string;
  value: number | string;
  detail?: string;
  accent?: "gold" | "green" | "yellow" | "blue";
}) {
  const accentClass = {
    gold: "text-[#a7894e]",
    green: "text-green-700",
    yellow: "text-amber-700",
    blue: "text-blue-700",
  }[accent];

  return (
    <div className={`${cardClass} p-5 transition hover:-translate-y-0.5 hover:shadow-md`}>
      <p className="text-sm font-medium text-[#777f78]">{label}</p>
      <p className={`mt-3 text-3xl font-bold ${accentClass}`}>{value}</p>
      {detail && (
        <p className="mt-1 text-xs text-[#929891]">{detail}</p>
      )}
    </div>
  );
}

export function Message({
  children,
  type = "success",
}: {
  children: React.ReactNode;
  type?: "success" | "error";
}) {
  return (
    <div
      className={`rounded-xl border p-4 text-sm ${
        type === "success"
          ? "border-green-200 bg-green-50 text-green-700"
          : "border-red-200 bg-red-50 text-red-700"
      }`}
    >
      {children}
    </div>
  );
}
