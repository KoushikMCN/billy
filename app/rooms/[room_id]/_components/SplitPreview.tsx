"use client"

import { useMemo, useState } from "react"
import { Split, X } from "lucide-react"

import type { ItemInput, RoomMember, Allocations } from "../types"

import { formatAmount, normalizeRoomMembers } from "../utils"

interface SplitPreviewProps {
    items: ItemInput[]
    members?: unknown
    roomId: string
    onSplit: () => void | Promise<void>
}

export function SplitPreview({ items, members, roomId, onSplit }: SplitPreviewProps) {
    const availableMembers = useMemo(() => normalizeRoomMembers(members), [members])

    const [allocations, setAllocations] = useState<Allocations[]>([])

    const [isSplitting, setIsSplitting] = useState(false)

    const [splitError, setSplitError] = useState<string | null>(null)

    /*
     * If any item already contains allocations
     * from the backend, the split view is read-only.
     */
    const hasServerAllocations = useMemo(() => items.some((it) => !!(it.allocations && it.allocations.length > 0)), [items])

    const membersById = useMemo(() => new Map(availableMembers.map((member) => [member.user_id, member])), [availableMembers])

    const assignUserToItem = (itemId: string, userId: string) => {
        if (hasServerAllocations) return

        setAllocations((prev) => {
            const existingAllocationIndex = prev.findIndex((allocation) => allocation.item_id === itemId)

            /*
             * Item already has an allocation.
             * Add the user to it.
             */
            if (existingAllocationIndex !== -1) {
                const updatedAllocations = [...prev]

                if (!updatedAllocations[existingAllocationIndex].user_id.includes(userId)) {
                    updatedAllocations[existingAllocationIndex].user_id.push(userId)
                }

                return updatedAllocations
            }

            /*
             * No allocation exists for this item.
             * Create one.
             */
            return [
                ...prev,
                {
                    item_id: itemId,
                    user_id: [userId],
                },
            ]
        })
    }

    const removeUserFromItem = (itemId: string, userId: string) => {
        if (hasServerAllocations) return

        setAllocations((prev) => {
            const existingAllocationIndex = prev.findIndex((allocation) => allocation.item_id === itemId)

            if (existingAllocationIndex !== -1) {
                const updatedAllocations = [...prev]

                updatedAllocations[existingAllocationIndex].user_id = updatedAllocations[existingAllocationIndex].user_id.filter((id) => id !== userId)

                /*
                 * Remove the allocation entirely
                 * if no users remain.
                 */
                if (updatedAllocations[existingAllocationIndex].user_id.length === 0) {
                    updatedAllocations.splice(existingAllocationIndex, 1)
                }

                return updatedAllocations
            }

            return prev
        })
    }

    const split_bill = async () => {
        if (hasServerAllocations) {
            return
        }

        setIsSplitting(true)
        setSplitError(null)

        console.log(allocations)

        try {
const response = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/rooms/${roomId}/allocations`,
    {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(allocations),
    }
)

if (!response.ok) {
    const error = await response.json()
    console.error("Backend error:", error)

    throw new Error("Failed to split the bill")
}
            /*
             * The backend accepted the allocations.
             *
             * Tell the parent that splitting succeeded.
             * The parent will then refresh the necessary
             * room data and show balances.
             */
            await onSplit()
        } catch (error) {
            console.error("Error while splitting the bill:", error)

            setSplitError("An error occurred while splitting the bill. Please try again.")
        } finally {
            setIsSplitting(false)
        }
    }

    return (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-6">
                <h3 className="font-playfair text-2xl text-blue-950 mb-2">Your Split</h3>

                <p className="text-sm text-slate-500">Drag a user onto an item to assign who shared it.</p>
            </div>

            <div className="mb-6 rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="mb-3 text-xs font-medium uppercase tracking-wide text-slate-500">Users</p>

                {availableMembers.length > 0 ? (
                    <div className="flex flex-wrap gap-3">
                        {availableMembers.map((member) => (
                            <UserAvatar key={member.user_id} member={member} draggable={!hasServerAllocations && !isSplitting} />
                        ))}
                    </div>
                ) : (
                    <p className="text-sm text-slate-500">No members found for this room.</p>
                )}
            </div>

            {items.length === 0 ? (
                <p className="text-sm text-slate-500">Add bill items before assigning users.</p>
            ) : (
                <ul className="space-y-3">
                    {items.map((item, itemIndex) => {
                        const currentAllocationUserIds =
                            item.allocations && item.allocations.length > 0
                                ? item.allocations.map((allocation) => allocation.user_id)
                                : (allocations.find((a) => a.item_id === item.id)?.user_id ?? [])

                        const assignedMembers = currentAllocationUserIds.map((user_id) => membersById.get(user_id)).filter((member): member is RoomMember => Boolean(member))

                        return (
                            <li
                                key={itemIndex}
                                onDragOver={(event) => {
                                    if (!hasServerAllocations && !isSplitting) {
                                        event.preventDefault()
                                    }
                                }}
                                onDrop={(event) => {
                                    if (hasServerAllocations || isSplitting) {
                                        return
                                    }

                                    event.preventDefault()

                                    const userId = event.dataTransfer.getData("text/plain")

                                    if (userId) {
                                        assignUserToItem(item.id as string, userId)
                                    }
                                }}
                                className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 transition hover:border-red-300"
                            >
                                <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
                                    <div>
                                        <p className="font-medium text-blue-950">{item.name || "Unnamed item"}</p>

                                        <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-600">
                                            {item.quantity !== null && <span>Qty: {item.quantity}</span>}

                                            {item.amount !== null && <span>Amount: {formatAmount(item.amount)}</span>}
                                        </div>
                                    </div>

                                    <p className="text-xs text-slate-500">Drop users here</p>
                                </div>

                                {assignedMembers.length > 0 ? (
                                    <div className="flex flex-wrap gap-2">
                                        {assignedMembers.map((member) => (
                                            <AssignedUser
                                                key={member.user_id}
                                                member={member}
                                                onRemove={!hasServerAllocations && !isSplitting ? () => removeUserFromItem(item.id as string, member.user_id) : undefined}
                                            />
                                        ))}
                                    </div>
                                ) : (
                                    <p className="rounded-lg border border-dashed border-slate-200 bg-white px-3 py-2 text-sm text-slate-400">No users assigned.</p>
                                )}
                            </li>
                        )
                    })}
                </ul>
            )}

            {splitError && <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{splitError}</div>}

            <div className="mt-6 flex justify-end">
                <button
                    type="button"
                    onClick={split_bill}
                    disabled={hasServerAllocations || isSplitting}
                    className="flex items-center gap-2 rounded-xl bg-blue-900 px-6 py-3 text-white hover:bg-blue-950 transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    <Split size={18} />

                    {isSplitting ? "Splitting..." : "Split Bill"}
                </button>
            </div>
        </section>
    )
}

interface UserAvatarProps {
    member: RoomMember
    draggable?: boolean
}

function UserAvatar({ member, draggable = false }: UserAvatarProps) {
    return (
        <div
            draggable={draggable}
            onDragStart={(event) => {
                event.dataTransfer.setData("text/plain", member.user_id)

                event.dataTransfer.effectAllowed = "copy"
            }}
            className="flex cursor-grab items-center gap-2 rounded-full border border-slate-200 bg-white py-1 pl-1 pr-3 text-sm text-slate-700 shadow-sm active:cursor-grabbing"
        >
            <Avatar member={member} />
            <span>{member.name}</span>
        </div>
    )
}

interface AssignedUserProps {
    member: RoomMember
    onRemove?: () => void
}

function AssignedUser({ member, onRemove }: AssignedUserProps) {
    return (
        <div className="flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 py-1 pl-1 pr-2 text-sm text-blue-950">
            <Avatar member={member} />

            <span>{member.name}</span>

            {onRemove ? (
                <button type="button" onClick={onRemove} className="rounded-full p-1 text-blue-700 hover:bg-blue-100" aria-label={`Remove ${member.name}`}>
                    <X size={14} />
                </button>
            ) : null}
        </div>
    )
}

function Avatar({ member }: UserAvatarProps) {
    return <span className="flex h-8 w-8 items-center justify-center rounded-full bg-red-900 text-xs font-semibold uppercase text-white">{member.name.slice(0, 1)}</span>
}
