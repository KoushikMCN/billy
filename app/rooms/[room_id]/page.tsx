"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";

interface Room {
  id: string;
  name: string;
}

export default function RoomPage() {
  const params = useParams<{ room_id: string }>();
  const roomId = params.room_id;

  const [room, setRoom] = useState<Room | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchRoom() {
      setIsLoading(true);
      setError(null);

      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/rooms/${roomId}`
        );

        if (!response.ok) {
          throw new Error("Failed to load room");
        }

        const data: Room = await response.json();
        setRoom(data);
      } catch {
        setError("Unable to load this room.");
      } finally {
        setIsLoading(false);
      }
    }

    fetchRoom();
  }, [roomId]);

  return (
    <div className="min-h-full px-8 py-10 md:px-16 lg:px-36">
      <header className="flex items-center justify-between gap-6 mb-12">
        <Link href="/" className="flex items-center gap-4">
          <h1 className="text-4xl text-blue-900 font-syne font-extrabold">
            Billy
          </h1>
          <Image
            src="/assets/images/logo.png"
            alt="Billy Logo"
            width={48}
            height={48}
            className="rounded-full shadow-lg"
          />
        </Link>

        <span className="text-sm text-slate-500">Room ID: {roomId}</span>
      </header>

      {isLoading && (
        <p className="text-slate-600 font-playfair text-xl">Loading room...</p>
      )}

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-red-800">
          {error}
        </div>
      )}

      {!isLoading && !error && (
        <div className="space-y-10">
          <section>
            <h2 className="font-playfair text-4xl font-semibold text-red-900 mb-2">
              {room?.name ?? "Untitled Room"}
            </h2>
            <p className="text-slate-600">
              Review the receipt, claim your items, and see what you owe.
            </p>
          </section>

          <section className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="font-playfair text-2xl text-blue-950 mb-4">
                Receipt Items
              </h3>
              <p className="text-sm text-slate-500">
                Bill items will appear here once processing is complete.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="font-playfair text-2xl text-blue-950 mb-4">
                Your Split
              </h3>
              <p className="text-sm text-slate-500">
                Select items to calculate your share of the bill.
              </p>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
