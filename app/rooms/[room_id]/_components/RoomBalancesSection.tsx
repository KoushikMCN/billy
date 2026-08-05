import type { RoomBalance, RoomMember } from "../types"
import { formatCurrency } from "../utils"

interface RoomBalancesSectionProps {
    balances?: RoomBalance[] | null
    members?: RoomMember[] | null
}

export function RoomBalancesSection({ balances, members }: RoomBalancesSectionProps) {
    const normalizedMembers = members ?? []
    const roomBalances = balances ?? []

    return (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-6">
                <h3 className="font-playfair text-2xl text-blue-950 mb-2">Balances</h3>
                <p className="text-sm text-slate-500">See what each member owes or is owed for this room.</p>
            </div>

            {roomBalances.length === 0 ? (
                <p className="text-sm text-slate-500">No balances are available yet. Once the room is updated, you'll see each member's balance here.</p>
            ) : (
                <ul className="space-y-3">
                    {roomBalances.map((balance) => {
                        const member = normalizedMembers.find((item) => item.user_id === balance.user_id)
                        return (
                            <li key={balance.user_id} className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-4">
                                <span className="text-sm text-slate-800">{member?.name ?? balance.user_id}</span>
                                <span className={`font-semibold ${balance.balance >= 0 ? "text-green-700" : "text-red-700"}`}>{formatCurrency(balance.balance)}</span>
                            </li>
                        )
                    })}
                </ul>
            )}
        </section>
    )
}
