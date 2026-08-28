"use client"

import { useState } from "react"
import Image from "next/image"
import UploadBillModal from "@/components/UploadBillModal"
export default function Home() {
    const [showModal, setShowModal] = useState(false)
    return (
        <div className="">
            <div className="flex items-center justify-baseline h-full gap-6 py-16 px-36">
                <h1 className="text-5xl text-blue-900 font-syne font-extrabold">Billy</h1>
                <Image src="/assets/images/logo.png" alt="Billy Logo" width={60} height={60} className=" text-5xl rounded-full shadow-lg" />
            </div>
            <div className="flex items-center justify-center h-full gap-16 px-36 py-10 mt-4">
                <div className="flex flex-col items-start gap-20 justify-center w-full">
                    <h2 className="text-5xl text-red-900 mb-8 font-playfair font-semibold">Stop arguing over the bill.</h2>
                    <p className="text-3xl text-neutral-950 font-playfair font-extralight mb-4">
                        Billy reads receipts, splits items fairly, and tells everyone exactly what they owe.
                    </p>
                </div>
                <Image src="/assets/images/landing/hero.png" alt="Receipt Image" width={300} height={200} className="rounded-xl shadow-lg" />
            </div>
            <div className="flex gap-4 justify-end items-center px-36 mt-10">
                <button onClick={() => setShowModal(true)} className="bg-slate-950 text-white py-2 px-4 rounded-md hover:bg-red-900">
                    Upload your receipt
                </button>
                <button
                    className="bg-transparent text-blue-950 border border-blue-950 py-2 px-4 rounded-md hover:bg-red-300"
                    onClick={() => window.open("https://youtu.be/cZPcvHkmfUM", "_blank")}
                >
                    How to use?
                </button>
            </div>
            <UploadBillModal isOpen={showModal} onClose={() => setShowModal(false)} />
        </div>
    )
}
