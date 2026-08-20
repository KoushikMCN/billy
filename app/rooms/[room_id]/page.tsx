"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { useParams } from "next/navigation"

import { ApproveBillCard } from "./_components/ApproveBillCard"
import { PendingRoomSection } from "./_components/PendingRoomSection"
import { RoomHeader } from "./_components/RoomHeader"
import { RoomIntro } from "./_components/RoomIntro"
import { RoomMembersManager } from "./_components/RoomMembersManager"
import { RoomBalancesSection } from "./_components/RoomBalancesSection"
import { RoomItemsSection } from "./_components/RoomItemsSection"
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
    const [sseError, setSseError] = useState<string | null>(null)
    const [approveError, setApproveError] = useState<string | null>(null)

    const [isApprovingBill, setIsApprovingBill] = useState(false)
    const [isBillApproved, setIsBillApproved] = useState(false)
    const [isBillSplit, setIsBillSplit] = useState(false)

    const [isEditingBillTaxes, setIsEditingBillTaxes] = useState(false)
    const [editingIndex, setEditingIndex] = useState<number | null>(null)

    /*
     * Fetch room data.
     *
     * showLoading = true:
     *     Used for the initial page load.
     *
     * showLoading = false:
     *     Used for background refreshes, e.g. after SSE COMPLETED
     *     or after splitting the bill.
     */
    const fetchRoom = useCallback(
        async (options?: { showLoading?: boolean }) => {
            const showLoading = options?.showLoading ?? true

            if (showLoading) {
                setIsLoading(true)
            }

            setError(null)

            try {
                const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/rooms/${roomId}`)

                if (!response.ok) {
                    throw new Error("Failed to load room")
                }
                const data: Room = await response.json()

                const parsedItems = data.parsed_bill?.items ?? []
                const savedItems = data.items ?? []

                const billApproved = savedItems.length > 0

                console.log(data)

                setRoom(data)
                setIsBillApproved(billApproved)

                setItems(
                    billApproved
                        ? savedItems
                        : parsedItems
                )

                setBillTaxes(data.parsed_bill?.bill_tax ?? null)

                setIsBillSplit(
                    Boolean(data.balances && data.balances.length > 0)
                )
            } catch {
                setError("Unable to load this room.")
            } finally {
                if (showLoading) {
                    setIsLoading(false)
                }
            }
        },
        [roomId]
    )

    /*
     * Initial room fetch.
     */
    useEffect(() => {
        fetchRoom()
    }, [fetchRoom])

    /*
     * Determine what should currently be displayed.
     */
    const roomViewState = useMemo(() => {
        const hasParsedBill = Boolean(room?.parsed_bill)
        const hasTopLevelItems = Boolean(room && "items" in room)
        const isProcessing = room?.status === "PROCESSING"
        const hasNoBillData = Boolean(room && !hasParsedBill && !hasTopLevelItems)

        return {
            hasParsedBill,
            hasTopLevelItems,
            isProcessingWithoutParsedBill: Boolean(room && !hasParsedBill && isProcessing),
            shouldShowSavedItems: Boolean(room && !hasParsedBill && !isProcessing && hasTopLevelItems),
            shouldShowManualItems: hasNoBillData && !isProcessing,
        }
    }, [room])

    /*
     * Listen for bill processing updates.
     *
     * When COMPLETED arrives:
     *   1. Close SSE
     *   2. Fetch room data once
     *
     * We do NOT reload the page.
     */
    useEffect(() => {
        if (!roomViewState.isProcessingWithoutParsedBill) {
            return
        }

        const sseBaseUrl = process.env.NEXT_PUBLIC_ROOM_SSE_URL

        if (!sseBaseUrl) {
            setSseError("Unable to connect to receipt processing updates.")
            return
        }

        const eventSource = new EventSource(`${sseBaseUrl}/status/${roomId}`)

        eventSource.onmessage = async (event) => {
            try {
                const data: Pick<Room, "status"> = JSON.parse(event.data)

                setRoom((currentRoom) =>
                    currentRoom
                        ? {
                              ...currentRoom,
                              status: data.status,
                          }
                        : currentRoom
                )

                setSseError(null)

                if (data.status === "COMPLETED" || data.status === "FAILED") {
                    eventSource.close()

                    /*
                     * Only fetch once when processing finishes.
                     * Do not show the loading screen.
                     */
                    if (data.status === "COMPLETED") {
                        await fetchRoom({
                            showLoading: false,
                        })
                    }
                }
            } catch {
                setSseError("Received an invalid receipt processing update.")
            }
        }

        eventSource.onerror = () => {
            setSseError("Receipt processing updates disconnected.")
            eventSource.close()
        }

        return () => {
            eventSource.close()
        }
    }, [fetchRoom, roomId, roomViewState.isProcessingWithoutParsedBill])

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
        setItems((prev) =>
            prev.map((item, index) =>
                index === itemIndex
                    ? {
                          ...item,
                          tax: [...(item.tax ?? []), emptyTax()],
                      }
                    : item
            )
        )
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
                if (index !== itemIndex) {
                    return item
                }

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

            const response = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL}/rooms/${roomId}/items/approve`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify(approvedBill),
                }
            )

            if (!response.ok) {
                throw new Error("Failed to approve bill")
            }

            // Get the newly-created DB items
            await fetchRoom({
                showLoading: false,
            })

            setIsBillApproved(true)
            setApproveError(null)
        } catch {
            setApproveError(
                "Unable to approve this bill. Please try again."
            )
        } finally {
            setIsApprovingBill(false)
        }
    }

    const hasValidTaxes = (taxes: Tax[] | null) => !taxes || taxes.every((tax) => tax.tax_name.trim())

    const canApproveBill =
        items.length > 0 && items.every((item) => item.name.trim() && hasValidTaxes(item.tax)) && hasValidTaxes(billTaxes) && editingIndex === null && !isEditingBillTaxes

    /*
     * Called after SplitPreview successfully
     * sends allocations to the backend.
     */
    const handleBillSplit = async () => {
        /*
         * Refresh the room data without showing
         * the loading state / reloading the page.
         */
        await fetchRoom({
            showLoading: false,
        })
    }

    return (
        <div className="min-h-full px-8 py-10 md:px-16 lg:px-36">
            <RoomHeader roomId={roomId} />

            {isLoading && <p className="text-slate-600 font-playfair text-xl">Loading room...</p>}

            {error && <div className="rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-red-800">{error}</div>}

            {!isLoading && !error && (
                <div className="space-y-10">
                    <RoomIntro room={room} />

                    <RoomMembersManager roomId={roomId} members={room?.members} onMembersChanged={fetchRoom} />

                    {/*
                     * Do NOT show balances until the bill
                     * has actually been split.
                     */}
                    {isBillSplit && <RoomBalancesSection balances={room?.balances} members={room?.members} />}

                    {roomViewState.hasParsedBill && room?.parsed_bill && (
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

                    {roomViewState.shouldShowSavedItems && (
                        <RoomItemsSection
                            title="Bill Items"
                            description="These items have already been saved for this room."
                            items={items}
                            members={room?.members}
                            editingIndex={null}
                            isEditable={false}
                            onAddItem={addItem}
                            onDeleteItem={deleteItem}
                            onEditItem={setEditingIndex}
                            onDoneEditingItem={() => setEditingIndex(null)}
                            onAddItemTax={addItemTax}
                            onDeleteItemTax={deleteItemTax}
                            onUpdateItem={updateItem}
                            onUpdateItemTax={updateItemTax}
                        />
                    )}

                    {roomViewState.isProcessingWithoutParsedBill && <PendingRoomSection sseError={sseError} />}

                    {roomViewState.shouldShowManualItems && (
                        <RoomItemsSection
                            title="Add Items Manually"
                            description="Receipt parsing did not return a bill. Add items manually to continue."
                            items={items}
                            members={room?.members}
                            editingIndex={editingIndex}
                            isEditable
                            onAddItem={addItem}
                            onDeleteItem={deleteItem}
                            onEditItem={setEditingIndex}
                            onDoneEditingItem={() => setEditingIndex(null)}
                            onAddItemTax={addItemTax}
                            onDeleteItemTax={deleteItemTax}
                            onUpdateItem={updateItem}
                            onUpdateItemTax={updateItemTax}
                        />
                    )}

                    {/*
                     * SplitPreview is only visible AFTER
                     * the user approves the bill.
                     */}
                    {isBillApproved && <SplitPreview items={items} members={room?.members} roomId={roomId} onSplit={handleBillSplit} />}
                </div>
            )}
        </div>
    )
}
