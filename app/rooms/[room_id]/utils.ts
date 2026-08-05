import type { ItemInput, RoomMember } from "./types"

export function formatAmount(value: string | number | null) {
    if (value === null || value === "") return "—"

    const parsed = Number(value)
    return Number.isNaN(parsed) ? String(value) : parsed.toFixed(2)
}

export function formatCurrency(value: number | null) {
    if (value === null || Number.isNaN(value)) return "—"

    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(value)
}

export function emptyItem(): ItemInput {
    return {
        id: null,
        name: "",
        quantity: null,
        rate: null,
        amount: null,
        tax: null,
    }
}

export function normalizeRoomMembers(members: unknown): RoomMember[] {
    if (Array.isArray(members)) return members

    if (members && typeof members === "object") {
        const memberValues = Object.values(members)
        return memberValues.filter(isRoomMember)
    }

    return []
}

function isRoomMember(value: unknown): value is RoomMember {
    return Boolean(value && typeof value === "object" && "user_id" in value && "name" in value)
}
