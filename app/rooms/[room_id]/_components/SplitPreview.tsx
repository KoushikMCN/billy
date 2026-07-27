"use client"

import { useMemo, useState } from "react"
import { X } from "lucide-react"

import type { ItemInput, RoomUser } from "../types"
import { formatAmount } from "../utils"

interface SplitPreviewProps {
  items: ItemInput[]
  users?: RoomUser[] | null
}

const FALLBACK_USERS: RoomUser[] = [
  { id: "user-1", name: "You" },
  { id: "user-2", name: "Alex" },
  { id: "user-3", name: "Sam" },
]

export function SplitPreview({ items, users }: SplitPreviewProps) {
  const availableUsers = users && users.length > 0 ? users : FALLBACK_USERS
  const [itemUserIds, setItemUserIds] = useState<Record<number, string[]>>({})

  const usersById = useMemo(() => new Map(availableUsers.map((user) => [user.id, user])), [availableUsers])

  const assignUserToItem = (itemIndex: number, userId: string) => {
    setItemUserIds((prev) => {
      const currentUserIds = prev[itemIndex] ?? []

      if (currentUserIds.includes(userId)) {
        return prev
      }

      return {
        ...prev,
        [itemIndex]: [...currentUserIds, userId],
      }
    })
  }

  const removeUserFromItem = (itemIndex: number, userId: string) => {
    setItemUserIds((prev) => {
      const nextUserIds = (prev[itemIndex] ?? []).filter((currentUserId) => currentUserId !== userId)

      return {
        ...prev,
        [itemIndex]: nextUserIds,
      }
    })
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-6">
        <h3 className="font-playfair text-2xl text-blue-950 mb-2">Your Split</h3>
        <p className="text-sm text-slate-500">Drag a user onto an item to assign who shared it.</p>
      </div>

      <div className="mb-6 rounded-xl border border-slate-200 bg-slate-50 p-4">
        <p className="mb-3 text-xs font-medium uppercase tracking-wide text-slate-500">Users</p>
        <div className="flex flex-wrap gap-3">
          {availableUsers.map((user) => (
            <UserAvatar key={user.id} user={user} draggable />
          ))}
        </div>
      </div>

      {items.length === 0 ? (
        <p className="text-sm text-slate-500">Add bill items before assigning users.</p>
      ) : (
        <ul className="space-y-3">
          {items.map((item, itemIndex) => {
            const assignedUsers = (itemUserIds[itemIndex] ?? []).map((userId) => usersById.get(userId)).filter((user): user is RoomUser => Boolean(user))

            return (
              <li
                key={itemIndex}
                onDragOver={(event) => event.preventDefault()}
                onDrop={(event) => {
                  event.preventDefault()
                  const userId = event.dataTransfer.getData("text/plain")

                  if (userId) {
                    assignUserToItem(itemIndex, userId)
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

                {assignedUsers.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {assignedUsers.map((user) => (
                      <AssignedUser key={user.id} user={user} onRemove={() => removeUserFromItem(itemIndex, user.id)} />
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
    </section>
  )
}

interface UserAvatarProps {
  user: RoomUser
  draggable?: boolean
}

function UserAvatar({ user, draggable = false }: UserAvatarProps) {
  return (
    <div
      draggable={draggable}
      onDragStart={(event) => {
        event.dataTransfer.setData("text/plain", user.id)
        event.dataTransfer.effectAllowed = "copy"
      }}
      className="flex cursor-grab items-center gap-2 rounded-full border border-slate-200 bg-white py-1 pl-1 pr-3 text-sm text-slate-700 shadow-sm active:cursor-grabbing"
    >
      <Avatar user={user} />
      <span>{user.name}</span>
    </div>
  )
}

interface AssignedUserProps {
  user: RoomUser
  onRemove: () => void
}

function AssignedUser({ user, onRemove }: AssignedUserProps) {
  return (
    <div className="flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 py-1 pl-1 pr-2 text-sm text-blue-950">
      <Avatar user={user} />
      <span>{user.name}</span>
      <button type="button" onClick={onRemove} className="rounded-full p-1 text-blue-700 hover:bg-blue-100" aria-label={`Remove ${user.name}`}>
        <X size={14} />
      </button>
    </div>
  )
}

function Avatar({ user }: UserAvatarProps) {
  if (user.avatar_url) {
    return <img src={user.avatar_url} alt="" className="h-8 w-8 rounded-full object-cover" />
  }

  return (
    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-red-900 text-xs font-semibold uppercase text-white">
      {user.name.slice(0, 1)}
    </span>
  )
}
