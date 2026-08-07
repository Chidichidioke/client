import React from "react";
import { formatCurrency } from "../utils/format.js";

export default function ItemsEditor({ items, onChange }) {
  const updateItem = (idx, field, value) => {
    const next = items.map((it, i) =>
      i === idx ? { ...it, [field]: value } : it,
    );
    onChange(next);
  };

  const addItem = () => {
    onChange([...items, { description: "", qty: 1, unitPrice: 0 }]);
  };

  const removeItem = (idx) => {
    onChange(items.filter((_, i) => i !== idx));
  };

  return (
    <div>
      <label className="block text-sm font-medium text-slate-700 mb-2">
        Items
      </label>

      <div className="overflow-x-auto -mx-4 sm:mx-0 px-4 sm:px-0">
        <div className="min-w-[640px]">
          {/* Header */}
          <div className="grid grid-cols-12 gap-2 text-xs font-semibold text-slate-500 px-1 mb-1">
            <span className="col-span-5">Description</span>
            <span className="col-span-2 text-center">Qty</span>
            <span className="col-span-2 text-right">Unit Price</span>
            <span className="col-span-2 text-right">Total</span>
            <span className="col-span-1" />
          </div>

          <div className="space-y-2">
            {items.map((item, idx) => {
              const total = Number(item.qty || 0) * Number(item.unitPrice || 0);
              return (
                <div
                  key={idx}
                  className="grid grid-cols-12 gap-2 items-center bg-white border border-slate-200 rounded-lg p-1.5"
                >
                  <input
                    type="text"
                    placeholder="Description"
                    value={item.description}
                    onChange={(e) =>
                      updateItem(idx, "description", e.target.value)
                    }
                    className="col-span-5 rounded-md border border-slate-300 px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                  <input
                    type="number"
                    min="0"
                    placeholder="Qty"
                    value={item.qty}
                    onChange={(e) => updateItem(idx, "qty", e.target.value)}
                    className="col-span-2 rounded-md border border-slate-300 px-2 py-1.5 text-sm text-center focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                  <input
                    type="number"
                    min="0"
                    placeholder="Unit price"
                    value={item.unitPrice}
                    onChange={(e) =>
                      updateItem(idx, "unitPrice", e.target.value)
                    }
                    className="col-span-2 rounded-md border border-slate-300 px-2 py-1.5 text-sm text-right focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                  <div className="col-span-2 text-right text-sm font-medium text-slate-700 px-1">
                    {formatCurrency(total)}
                  </div>
                  <button
                    type="button"
                    onClick={() => removeItem(idx)}
                    className="col-span-1 text-red-500 hover:text-red-700 text-sm justify-self-end"
                    aria-label="Remove item"
                    title="Remove item"
                  >
                    ✕
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={addItem}
        className="mt-3 text-sm font-medium text-brand-600 hover:text-brand-700"
      >
        + Add item
      </button>
    </div>
  );
}
