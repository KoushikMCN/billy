import Image from "next/image"
import Link from "next/link"

interface RoomHeaderProps {
  roomId: string
}

export function RoomHeader({ roomId }: RoomHeaderProps) {
  return (
    <header className="flex items-center justify-between gap-6 mb-12">
      <Link href="/" className="flex items-center gap-4">
        <h1 className="text-4xl text-blue-900 font-syne font-extrabold">Billy</h1>
        <Image src="/assets/images/logo.png" alt="Billy Logo" width={48} height={48} className="rounded-full shadow-lg" />
      </Link>

      <span className="text-sm text-slate-500">Room ID: {roomId}</span>
    </header>
  )
}
