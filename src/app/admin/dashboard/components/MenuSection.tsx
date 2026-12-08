
import type { ChangeEvent, FormEvent } from "react";
import type { MenuItem } from "./dashboard-types";
import {
  categories,
  cardClass,
  inputClass,
  goldButtonClass,
  outlineButtonClass,
  SectionHeading,
  Message,
} from "./DashboardUI";

type MenuForm = {
  name: string;
  price: string;
  description: string;
  category: string;
  image_url: string;
};

type MenuSectionProps = {
  items: MenuItem[];
  form: MenuForm;
  editingId: number | null;
  saving: boolean;
  uploading: boolean;
  message: string;
  onFormChange: (field: keyof MenuForm, value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onEdit: (item: MenuItem) => void;
  onDelete: (item: MenuItem) => void;
  onToggleAvailability: (item: MenuItem) => void;
  onImageUpload: (event: ChangeEvent<HTMLInputElement>) => void;
  onCancelEdit: () => void;
};

export default function MenuSection({
  items,
  form,
  editingId,
  saving,
  uploading,
  message,
  onFormChange,
  onSubmit,
  onEdit,
  onDelete,
  onToggleAvailability,
  onImageUpload,
  onCancelEdit,
}: MenuSectionProps) {
  return (
    <section>
      <SectionHeading
        eyebrow="Menu Management"
        title="Manage Your Menu"
        description="Add new dishes, update existing items, and control availability."
      />

      <div className={`${cardClass} mt-6 p-6`}>
        <h3 className="text-lg font-bold text-[#344439]">
          {editingId ? "Edit Menu Item" : "Add New Menu Item"}
        </h3>

        {message && (
          <div className="mt-4">
            <Message type="error">{message}</Message>
          </div>
        )}

        <form onSubmit={onSubmit} className="mt-5 space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-semibold text-[#344439]">
                Item Name
              </label>

              <input
                type="text"
                required
                maxLength={150}
                value={form.name}
                onChange={(event) =>
                  onFormChange("name", event.target.value)
                }
                placeholder="e.g. Chicken Karahi"
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-[#344439]">
                Price (PKR)
              </label>

              <input
                type="number"
                required
                min="0"
                step="0.01"
                value={form.price}
                onChange={(event) =>
                  onFormChange("price", event.target.value)
                }
                placeholder="e.g. 1800"
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-[#344439]">
                Category
              </label>

              <select
                required
                value={form.category}
                onChange={(event) =>
                  onFormChange("category", event.target.value)
                }
                className={inputClass}
              >
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-[#344439]">
                Menu Image
              </label>

              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={onImageUpload}
                disabled={uploading}
                className="block w-full rounded-xl border border-[#deded5] bg-white px-3 py-2.5 text-sm text-[#626b63] file:mr-3 file:rounded-lg file:border-0 file:bg-[#f3eee3] file:px-3 file:py-2 file:text-xs file:font-semibold file:text-[#80683d] disabled:opacity-50"
              />

              <p className="mt-1 text-xs text-[#929891]">
                JPG, PNG or WEBP. Maximum 5 MB.
              </p>
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-[#344439]">
              Description
            </label>

            <textarea
              required
              rows={3}
              maxLength={1000}
              value={form.description}
              onChange={(event) =>
                onFormChange("description", event.target.value)
              }
              placeholder="Describe this menu item..."
              className={`${inputClass} resize-y`}
            />
          </div>

          {form.image_url && (
            <div>
              <p className="mb-2 text-sm font-semibold text-[#344439]">
                Image Preview
              </p>

              <img
                src={form.image_url}
                alt="Menu item preview"
                className="h-32 w-40 rounded-xl border border-[#eeeeea] object-cover"
              />
            </div>
          )}

          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={saving || uploading}
              className={`${goldButtonClass} disabled:cursor-not-allowed disabled:opacity-50`}
            >
              {saving
                ? "Saving..."
                : editingId
                  ? "Update Menu Item"
                  : "Add Menu Item"}
            </button>

            {editingId !== null && (
              <button
                type="button"
                onClick={onCancelEdit}
                className={outlineButtonClass}
              >
                Cancel Editing
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="mt-8">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-[#344439]">
              Existing Menu Items
            </h3>

            <p className="mt-1 text-sm text-[#858c85]">
              {items.length} {items.length === 1 ? "item" : "items"} in your menu
            </p>
          </div>
        </div>

        {items.length === 0 ? (
          <div className={`${cardClass} p-10 text-center`}>
            <p className="font-semibold text-[#344439]">
              No menu items found
            </p>

            <p className="mt-2 text-sm text-[#858c85]">
              Add your first menu item using the form above.
            </p>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {items.map((item) => (
              <article
                key={item.id}
                className={`${cardClass} overflow-hidden`}
              >
                {item.image_url ? (
                  <img
                    src={item.image_url}
                    alt={item.name}
                    className="h-48 w-full object-cover"
                  />
                ) : (
                  <div className="flex h-48 items-center justify-center bg-[#f3f1e9] text-sm text-[#929891]">
                    No image available
                  </div>
                )}

                <div className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h4 className="font-bold text-[#344439]">
                        {item.name}
                      </h4>

                      <p className="mt-1 text-xs text-[#a7894e]">
                        {item.category}
                      </p>
                    </div>

                    <span
                      className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                        item.is_available
                          ? "bg-green-50 text-green-700"
                          : "bg-red-50 text-red-600"
                      }`}
                    >
                      {item.is_available ? "Available" : "Unavailable"}
                    </span>
                  </div>

                  <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-[#737b73]">
                    {item.description}
                  </p>

                  <p className="mt-4 text-lg font-bold text-[#344439]">
                    Rs. {Number(item.price).toLocaleString("en-PK")}
                  </p>

                  <div className="mt-5 grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => onEdit(item)}
                      className={outlineButtonClass}
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => onDelete(item)}
                      className="rounded-xl border border-red-200 px-3 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50"
                    >
                      Delete
                    </button>

                    <button
                      type="button"
                      onClick={() => onToggleAvailability(item)}
                      className="col-span-2 rounded-xl border border-[#deded5] px-3 py-2 text-xs font-semibold text-[#626b63] transition hover:bg-[#f7f7f3]"
                    >
                      {item.is_available
                        ? "Mark as Unavailable"
                        : "Mark as Available"}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
