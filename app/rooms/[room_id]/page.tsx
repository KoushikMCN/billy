"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"

import { ApproveBillCard } from "./_components/ApproveBillCard"
import { RoomHeader } from "./_components/RoomHeader"
import { RoomIntro } from "./_components/RoomIntro"
import { SplitPreview } from "./_components/SplitPreview"
import type { ItemInput, Room, Tax } from "./types"
import { emptyItem } from "./utils"

type EditableItemField = keyof Pick<ItemInput, "name" | "quantity" | "rate" | "amount">
type TaxField = keyof Tax

export default function RoomPage() {
  const params = useParams<{ room_id: string }>()
  const roomId = params.room_id

  const [room, setRoom] = useState<Room | null>(null)
  const [items, setItems] = useState<ItemInput[]>([])
  const [billTaxes, setBillTaxes] = useState<Tax[] | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [approveError, setApproveError] = useState<string | null>(null)
  const [isApprovingBill, setIsApprovingBill] = useState(false)
  const [isBillApproved, setIsBillApproved] = useState(false)
  const [isEditingBillTaxes, setIsEditingBillTaxes] = useState(false)
  const [editingIndex, setEditingIndex] = useState<number | null>(null)

  useEffect(() => {
    async function fetchRoom() {
      setIsLoading(true)
      setError(null)

      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/rooms/${roomId}`)

        if (!response.ok) {
          throw new Error("Failed to load room")
        }

        const data: Room = await response.json()
        setRoom(data)
        setItems(data.parsed_bill?.items ?? [])
        setBillTaxes(data.parsed_bill?.bill_tax ?? null)
        setIsBillApproved(false)
        setIsEditingBillTaxes(false)
        setApproveError(null)
        setEditingIndex(null)
      } catch {
        setError("Unable to load this room.")
      } finally {
        setIsLoading(false)
      }
    }

    fetchRoom()
  }, [roomId])

  const updateItem = (index: number, field: EditableItemField, value: string) => {
    setItems((prev) =>
      prev.map((item, i) =>
        i === index
          ? {
              ...item,
              [field]: field === "name" ? value : value || null,
            }
          : item
      )
    )
  }

  const deleteItem = (index: number) => {
    setItems((prev) => prev.filter((_, i) => i !== index))
    setEditingIndex((current) => {
      if (current === null) return null
      if (current === index) return null
      return current > index ? current - 1 : current
    })
  }

  const addItem = () => {
    setItems((prev) => {
      setEditingIndex(prev.length)
      return [...prev, emptyItem()]
    })
  }

  const emptyTax = (): Tax => ({
    tax_name: "",
    percentage: null,
    amount: null,
  })

  const updateTaxValue = (tax: Tax, field: TaxField, value: string): Tax => ({
    ...tax,
    [field]: field === "tax_name" ? value : value || null,
  })

  const addBillTax = () => {
    setBillTaxes((prev) => [...(prev ?? []), emptyTax()])
    setIsEditingBillTaxes(true)
  }

  const updateBillTax = (taxIndex: number, field: TaxField, value: string) => {
    setBillTaxes((prev) => (prev ?? []).map((tax, index) => (index === taxIndex ? updateTaxValue(tax, field, value) : tax)))
  }

  const deleteBillTax = (taxIndex: number) => {
    setBillTaxes((prev) => {
      const nextTaxes = (prev ?? []).filter((_, index) => index !== taxIndex)
      return nextTaxes.length > 0 ? nextTaxes : null
    })
  }

  const addItemTax = (itemIndex: number) => {
    setItems((prev) => prev.map((item, index) => (index === itemIndex ? { ...item, tax: [...(item.tax ?? []), emptyTax()] } : item)))
  }

  const updateItemTax = (itemIndex: number, taxIndex: number, field: TaxField, value: string) => {
    setItems((prev) =>
      prev.map((item, index) =>
        index === itemIndex
          ? {
              ...item,
              tax: (item.tax ?? []).map((tax, currentTaxIndex) => (currentTaxIndex === taxIndex ? updateTaxValue(tax, field, value) : tax)),
            }
          : item
      )
    )
  }

  const deleteItemTax = (itemIndex: number, taxIndex: number) => {
    setItems((prev) =>
      prev.map((item, index) => {
        if (index !== itemIndex) return item

        const nextTaxes = (item.tax ?? []).filter((_, currentTaxIndex) => currentTaxIndex !== taxIndex)
        return {
          ...item,
          tax: nextTaxes.length > 0 ? nextTaxes : null,
        }
      })
    )
  }

  const approveBill = async () => {
    if (!room?.parsed_bill) return

    setIsApprovingBill(true)
    setApproveError(null)

    try {
      const approvedBill = {
        ...room.parsed_bill,
        items,
        bill_tax: billTaxes,
      }

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/rooms/${roomId}/items`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(approvedBill),
      })

      if (!response.ok) {
        throw new Error("Failed to approve bill")
      }

      setIsBillApproved(true)
    } catch {
      setApproveError("Unable to approve this bill. Please try again.")
    } finally {
      setIsApprovingBill(false)
    }
  }

  const hasValidTaxes = (taxes: Tax[] | null) => !taxes || taxes.every((tax) => tax.tax_name.trim())

  const canApproveBill =
    items.length > 0 &&
    items.every((item) => item.name.trim() && hasValidTaxes(item.tax)) &&
    hasValidTaxes(billTaxes) &&
    editingIndex === null &&
    !isEditingBillTaxes

  return (
    <div className="min-h-full px-8 py-10 md:px-16 lg:px-36">
      <RoomHeader roomId={roomId} />

      {isLoading && <p className="text-slate-600 font-playfair text-xl">Loading room...</p>}

      {error && <div className="rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-red-800">{error}</div>}

      {!isLoading && !error && (
        <div className="space-y-10">
          <RoomIntro room={room} />

          {room?.parsed_bill && (
            <ApproveBillCard
              parsedBill={room.parsed_bill}
              items={items}
              billTaxes={billTaxes}
              editingIndex={editingIndex}
              isBillApproved={isBillApproved}
              isApprovingBill={isApprovingBill}
              isEditingBillTaxes={isEditingBillTaxes}
              canApproveBill={canApproveBill}
              approveError={approveError}
              onAddItem={addItem}
              onApproveBill={approveBill}
              onAddBillTax={addBillTax}
              onAddItemTax={addItemTax}
              onDeleteBillTax={deleteBillTax}
              onDeleteItem={deleteItem}
              onDeleteItemTax={deleteItemTax}
              onEditBill={() => {
                setIsBillApproved(false)
                setApproveError(null)
              }}
              onEditBillTaxes={() => setIsEditingBillTaxes(true)}
              onEditItem={setEditingIndex}
              onDoneEditingBillTaxes={() => setIsEditingBillTaxes(false)}
              onDoneEditingItem={() => setEditingIndex(null)}
              onUpdateBillTax={updateBillTax}
              onUpdateItem={updateItem}
              onUpdateItemTax={updateItemTax}
            />
          )}

          <SplitPreview />
        </div>
      )}
    </div>
  )
}
