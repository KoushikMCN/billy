interface PendingRoomSectionProps {
  websocketError: string | null
}

export function PendingRoomSection({ websocketError }: PendingRoomSectionProps) {
  return (
    <section className="rounded-2xl border border-blue-100 bg-blue-50 p-6 shadow-sm">
      <div className="flex items-start gap-4">
        <div className="mt-1 h-5 w-5 animate-spin rounded-full border-2 border-blue-200 border-t-blue-900" aria-label="Loading" />
        <div>
          <h3 className="font-playfair text-2xl text-blue-950 mb-2">Processing receipt</h3>
          <p className="text-sm text-slate-600">Bill is still being processed. Kindly return after a while</p>
        </div>
      </div>
      {websocketError && <p className="mt-4 text-sm text-red-700">{websocketError}</p>}
    </section>
  )
}
