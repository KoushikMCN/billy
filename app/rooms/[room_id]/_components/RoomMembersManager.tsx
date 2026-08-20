"use client"

import { useMemo, useState } from "react"
import { Plus, UserPlus, Users } from "lucide-react"

import { RoomMember } from "../types"
import { normalizeRoomMembers } from "../utils"

interface RoomMembersManagerProps {
  roomId: string
  members?: RoomMember[] | null
  onMembersChanged: () => void | Promise<void>
}

interface CreateUserResponse {
  id: string
  name: string
}

export function RoomMembersManager({ roomId, members, onMembersChanged }: RoomMembersManagerProps) {
  const assignedMembers = useMemo(() => normalizeRoomMembers(members), [members])
  const [createdUsers, setCreatedUsers] = useState<RoomMember[]>([])
  const [selectedUserIds, setSelectedUserIds] = useState<{ user_id: string }[]>([])
  const [newUserName, setNewUserName] = useState("")
  const [isCreatingUser, setIsCreatingUser] = useState(false)
  const [isAssigningMembers, setIsAssigningMembers] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const assignedUserIds = useMemo(() => new Set(assignedMembers.map((member) => member.user_id)), [assignedMembers])
  const assignableUsers = createdUsers.filter((user) => !assignedUserIds.has(user.user_id))

  const createUser = async () => {
    const name = newUserName.trim()
    if (!name) return

    setIsCreatingUser(true)
    setMessage(null)
    setError(null)

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/users`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name }),
      })

      if (!response.ok) {
        throw new Error("Failed to create user")
      }

      const user: CreateUserResponse = await response.json()
      setCreatedUsers((prev) => {
        if (prev.some((existingUser) => existingUser.user_id === user.id)) return prev
        return [...prev, { user_id: user.id, name: user.name }]
      })
      console.log(createdUsers)
      setSelectedUserIds((prev) => (prev.some((existingUser) => existingUser.user_id === user.id) ? prev : [...prev, {user_id: user.id}]))
      setNewUserName("")
      setMessage(`${user.name} created. Select Assign selected members to add them to this room.`)
    } catch {
      setError("Unable to create user. Please try again.")
    } finally {
      setIsCreatingUser(false)
    }
  }

  const toggleSelectedUser = (userId: string) => {
    setSelectedUserIds((prev) => (prev.some((existingUser) => existingUser.user_id === userId) ? prev.filter((selectedUserId) => selectedUserId.user_id !== userId) : [...prev, {user_id: userId}]))
  }

  const assignSelectedMembers = async () => {
    const userIdsToAssign = selectedUserIds.filter((userId) => !assignedUserIds.has(userId.user_id))
    console.log(userIdsToAssign)
    if (userIdsToAssign.length === 0) return

    setIsAssigningMembers(true)
    setMessage(null)
    setError(null)

    try {
      const endpoint = userIdsToAssign.length === 1 ? "assign" : "bulk-assign"
      const body = userIdsToAssign.length === 1 ? { user_id: userIdsToAssign[0].user_id } : [...userIdsToAssign.map((user) => ({ user_id: user.user_id }))]

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/rooms/${roomId}/members/${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      })

      if (!response.ok) {
        throw new Error("Failed to assign members")
      }

      setSelectedUserIds([])
      setMessage("Members assigned to this room.")
      await onMembersChanged()
    } catch {
      setError("Unable to assign members. Please try again.")
    } finally {
      setIsAssigningMembers(false)
    }
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-6">
        <h3 className="font-playfair text-2xl text-blue-950 mb-2">Room Members</h3>
        <p className="text-sm text-slate-500">Create users, then assign them to this room before splitting the bill.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
          <div className="mb-4 flex items-center gap-2 text-blue-950">
            <UserPlus size={18} />
            <h4 className="font-medium">Create user</h4>
          </div>

          <label className="block">
            <span className="mb-1 block text-xs font-medium text-slate-600">Name</span>
            <input
              type="text"
              value={newUserName}
              onChange={(event) => setNewUserName(event.target.value)}
              placeholder="Enter member name"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-300"
            />
          </label>

          <button
            type="button"
            onClick={createUser}
            disabled={!newUserName.trim() || isCreatingUser}
            className="mt-4 flex items-center gap-2 rounded-lg bg-slate-950 px-4 py-2 text-sm text-white hover:bg-red-900 transition disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Plus size={16} />
            {isCreatingUser ? "Creating..." : "Create user"}
          </button>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
          <div className="mb-4 flex items-center gap-2 text-blue-950">
            <Users size={18} />
            <h4 className="font-medium">Assign members</h4>
          </div>

          {assignedMembers.length > 0 && (
            <div className="mb-4">
              <p className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-500">Already in room</p>
              <div className="flex flex-wrap gap-2">
                {assignedMembers.map((member) => (
                  <MemberPill key={member.user_id} member={member} />
                ))}
              </div>
            </div>
          )}

          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-500">Newly created users</p>
            {assignableUsers.length > 0 ? (
              <div className="space-y-2">
                {assignableUsers.map((user) => (
                  <label key={user.user_id} className="flex cursor-pointer items-center gap-3 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm">
                    <input
                      type="checkbox"
                      checked={selectedUserIds.some((selectedUser) => selectedUser?.user_id === user.user_id)}
                      onChange={() => toggleSelectedUser(user.user_id)}
                      className="h-4 w-4"
                    />
                    <span>{user.name}</span>
                  </label>
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-500">Create a user to assign them to this room.</p>
            )}
          </div>

          <button
            type="button"
            onClick={assignSelectedMembers}
            disabled={selectedUserIds.length === 0 || isAssigningMembers}
            className="mt-4 rounded-lg bg-red-900 px-4 py-2 text-sm text-white hover:bg-red-950 transition disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isAssigningMembers ? "Assigning..." : "Assign selected members"}
          </button>
        </div>
      </div>

      {message && <p className="mt-4 text-sm text-green-700">{message}</p>}
      {error && <p className="mt-4 text-sm text-red-700">{error}</p>}
    </section>
  )
}

interface MemberPillProps {
  member: RoomMember
}

function MemberPill({ member }: MemberPillProps) {
  return (
    <span className="rounded-full border border-blue-100 bg-blue-50 px-3 py-1 text-sm text-blue-950">
      {member.name}
    </span>
  )
}
