import type { ItemInput } from "./types"

export function formatAmount(value: string | null) {
  if (value === null || value === "") return "—"

  const parsed = Number(value)
  return Number.isNaN(parsed) ? value : parsed.toFixed(2)
}

export function emptyItem(): ItemInput {
  return {
    name: "",
    quantity: null,
    rate: null,
    amount: null,
    tax: null,
  }
}
