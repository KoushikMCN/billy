import { Plus } from "lucide-react"

import type { ItemInput, RoomMember, Tax } from "../types"
import { BillItem } from "./BillItem"

type EditableItemField = keyof Pick<ItemInput, "name" | "quantity" | "rate" | "amount">
type TaxField = keyof Tax

interface RoomItemsSectionProps {
    title: string
    description: string
    items: ItemInput[]
    members?: RoomMember[] | null
    editingIndex: number | null
    isEditable: boolean
    onAddItem: () => void
    onDeleteItem: (index: number) => void
    onEditItem: (index: number) => void
    onDoneEditingItem: () => void
    onAddItemTax: (itemIndex: number) => void
    onDeleteItemTax: (itemIndex: number, taxIndex: number) => void
    onUpdateItem: (index: number, field: EditableItemField, value: string) => void
    onUpdateItemTax: (itemIndex: number, taxIndex: number, field: TaxField, value: string) => void
}

export function RoomItemsSection({
    title,
    description,
    items,
    members,
    editingIndex,
    isEditable,
    onAddItem,
    onDeleteItem,
    onEditItem,
    onDoneEditingItem,
    onAddItemTax,
    onDeleteItemTax,
    onUpdateItem,
    onUpdateItemTax,
}: RoomItemsSectionProps) {
    return (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="font-playfair text-2xl text-blue-950 mb-2">{title}</h3>
            <p className="text-sm text-slate-500 mb-6">{description}</p>

            {items.length === 0 ? (
                <p className="text-sm text-slate-500">No items added yet.</p>
            ) : (
                <ul className="space-y-3">
                    {items.map((item, index) => (
                        <BillItem
                            key={index}
                            item={item}
                            index={index}
                            members={members}
                            isEditing={isEditable && editingIndex === index}
                            isBillApproved={!isEditable}
                            onDelete={onDeleteItem}
                            onEdit={onEditItem}
                            onDoneEditing={onDoneEditingItem}
                            onAddTax={onAddItemTax}
                            onDeleteTax={(taxIndex) => onDeleteItemTax(index, taxIndex)}
                            onUpdate={onUpdateItem}
                            onUpdateTax={(itemIndex, taxIndex, field, value) => onUpdateItemTax(index, taxIndex, field, value)}
                        />
                    ))}
                </ul>
            )}

            {isEditable && (
                <button
                    type="button"
                    onClick={onAddItem}
                    className="mt-4 flex items-center gap-2 rounded-lg border border-dashed border-slate-300 px-4 py-2 text-sm text-slate-600 hover:border-red-400 hover:text-red-900 transition"
                >
                    <Plus size={16} />
                    Add item
                </button>
            )}
        </section>
    )
}
