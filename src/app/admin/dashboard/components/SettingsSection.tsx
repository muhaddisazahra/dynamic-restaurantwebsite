
import type { FormEvent } from "react";
import {
  cardClass,
  inputClass,
  goldButtonClass,
  SectionHeading,
  Message,
} from "./DashboardUI";

export type RestaurantSettings = {
  restaurant_phone: string;
  whatsapp_phone: string;
  address: string;
  opening_hours: string;
  delivery_fee: number | string;
};

type SettingsSectionProps = {
  settings: RestaurantSettings;
  saving: boolean;
  message: string;
  onChange: (field: keyof RestaurantSettings, value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
};

export default function SettingsSection({
  settings,
  saving,
  message,
  onChange,
  onSubmit,
}: SettingsSectionProps) {
  return (
    <section>
      <SectionHeading
        eyebrow="Restaurant Configuration"
        title="Restaurant Settings"
        description="Update your restaurant's contact information and delivery details."
      />

      <div className={`${cardClass} mt-6 max-w-3xl p-6`}>
        <div className="mb-6">
          <h3 className="text-lg font-bold text-[#344439]">
            General Information
          </h3>

          <p className="mt-1 text-sm text-[#858c85]">
            These details are used across your restaurant website.
          </p>
        </div>

        {message && (
          <div className="mb-5">
            <Message type="error">{message}</Message>
          </div>
        )}

        <form onSubmit={onSubmit} className="space-y-5">
          <div>
            <label
              htmlFor="restaurant-phone"
              className="mb-2 block text-sm font-semibold text-[#344439]"
            >
              Restaurant Phone Number
            </label>

            <input
              id="restaurant-phone"
              type="tel"
              maxLength={50}
              value={settings.restaurant_phone}
              onChange={(event) =>
                onChange("restaurant_phone", event.target.value)
              }
              placeholder="Enter restaurant phone number"
              className={inputClass}
            />
          </div>

          <div>
            <label
              htmlFor="whatsapp-phone"
              className="mb-2 block text-sm font-semibold text-[#344439]"
            >
              WhatsApp Contact Number
            </label>

            <input
              id="whatsapp-phone"
              type="tel"
              maxLength={20}
              value={settings.whatsapp_phone}
              onChange={(event) =>
                onChange("whatsapp_phone", event.target.value)
              }
              placeholder="923001234567"
              className={inputClass}
            />

            <p className="mt-1 text-xs text-[#929891]">
              Include country code. Example: 923001234567 (without + or spaces).
              Leave empty if WhatsApp support is unavailable.
            </p>
          </div>

          <div>
            <label
              htmlFor="restaurant-address"
              className="mb-2 block text-sm font-semibold text-[#344439]"
            >
              Restaurant Address
            </label>

            <textarea
              id="restaurant-address"
              rows={3}
              maxLength={1000}
              value={settings.address}
              onChange={(event) =>
                onChange("address", event.target.value)
              }
              placeholder="Enter complete restaurant address"
              className={`${inputClass} resize-y`}
            />
          </div>

          <div>
            <label
              htmlFor="opening-hours"
              className="mb-2 block text-sm font-semibold text-[#344439]"
            >
              Opening Hours
            </label>

            <textarea
              id="opening-hours"
              rows={4}
              maxLength={500}
              value={settings.opening_hours}
              onChange={(event) =>
                onChange("opening_hours", event.target.value)
              }
              placeholder="Enter restaurant opening hours"
              className={`${inputClass} resize-y`}
            />

            <p className="mt-1 text-xs text-[#929891]">
              Example: Monday - Saturday: 9 AM - 10 PM
            </p>
          </div>

          <div>
            <label
              htmlFor="delivery-fee"
              className="mb-2 block text-sm font-semibold text-[#344439]"
            >
              Delivery Fee (PKR)
            </label>

            <input
              id="delivery-fee"
              type="number"
              min="0"
              max="100000"
              step="0.01"
              value={settings.delivery_fee}
              onChange={(event) =>
                onChange("delivery_fee", event.target.value)
              }
              placeholder="Enter delivery fee"
              className={inputClass}
            />
          </div>

          <div className="border-t border-[#eeeeea] pt-5">
            <button
              type="submit"
              disabled={saving}
              className={`${goldButtonClass} disabled:cursor-not-allowed disabled:opacity-50`}
            >
              {saving ? "Saving Changes..." : "Save Restaurant Settings"}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
