import type { Room } from "../types"

interface RoomIntroProps {
  room: Room | null
}

export function RoomIntro({ room }: RoomIntroProps) {
  return (
    <section>
      <h2 className="font-playfair text-4xl font-semibold text-red-900 mb-2">{room?.name ?? "Untitled Room"}</h2>
      {room?.parsed_bill?.restaurant_name && <p className="text-blue-950 font-medium mb-1">{room.parsed_bill.restaurant_name}</p>}
      <p className="text-slate-600">Review the receipt, claim your items, and see what you owe.</p>
    </section>
  )
}
