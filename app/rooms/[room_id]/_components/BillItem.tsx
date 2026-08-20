import { Check, Pencil, Trash2 } from "lucide-react"

import type { ItemInput, RoomMember } from "../types"
import { formatAmount } from "../utils"
import { TaxEditor } from "./TaxEditor"

type EditableItemField = keyof Pick<ItemInput, "name" | "quantity" | "rate" | "amount">
type TaxField = "tax_name" | "percentage" | "amount"

interface BillItemProps {
    item: ItemInput
    index: number
    members?: RoomMember[] | null
    isEditing: boolean
    isBillApproved: boolean
    onDelete: (index: number) => void
    onEdit: (index: number) => void
    onDoneEditing: () => void
    onAddTax: (itemIndex: number) => void
    onDeleteTax: (itemIndex: number, taxIndex: number) => void
    onUpdateTax: (itemIndex: number, taxIndex: number, field: TaxField, value: string) => void
    onUpdate: (index: number, field: EditableItemField, value: string) => void
}

export function BillItem({ item, index, members, isEditing, isBillApproved, onDelete, onEdit, onDoneEditing, onAddTax, onDeleteTax, onUpdateTax, onUpdate }: BillItemProps) {
    return (
        <li className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            {isBillApproved || !isEditing ? (
                <ReadOnlyItem item={item} members={members} isBillApproved={isBillApproved} onEdit={() => onEdit(index)} onDelete={() => onDelete(index)} />
            ) : (
                <EditableItem
                    item={item}
                    index={index}
                    onUpdate={onUpdate}
                    onDoneEditing={onDoneEditing}
                    onDelete={() => onDelete(index)}
                    onAddTax={() => onAddTax(index)}
                    onDeleteTax={(taxIndex) => onDeleteTax(index, taxIndex)}
                    onUpdateTax={(taxIndex, field, value) => onUpdateTax(index, taxIndex, field, value)}
                />
            )}
        </li>
    )
}

interface ReadOnlyItemProps {
    item: ItemInput
    members?: RoomMember[] | null
    isBillApproved: boolean
    onEdit: () => void
    onDelete: () => void
}

function ReadOnlyItem({ item, members, isBillApproved, onEdit, onDelete }: ReadOnlyItemProps) {
    return (
        <div className="flex items-start justify-between gap-3">
            <div className="flex-1">
                <p className="font-medium text-blue-950">{item.name || "Unnamed item"}</p>
                <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-600">
                    {item.quantity !== null && <span>Qty: {item.quantity}</span>}
                    {item.rate !== null && <span>Rate: {formatAmount(item.rate)}</span>}
                    {item.amount !== null && <span>Amount: {formatAmount(item.amount)}</span>}
                </div>
                {item.tax && item.tax.length > 0 && (
                    <div className="mt-2 text-xs text-slate-500">
                        {item.tax.map((tax, taxIndex) => (
                            <span key={`${tax.tax_name}-${taxIndex}`} className="mr-3">
                                {tax.tax_name}
                                {tax.percentage !== null && `: ${tax.percentage}%`}
                                {tax.amount !== null && ` (${formatAmount(tax.amount)})`}
                            </span>
                        ))}
                    </div>
                )}
            </div>

            {!isBillApproved && (
                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={onEdit}
                        className="rounded-lg border border-slate-300 p-2 text-slate-500 hover:border-blue-300 hover:text-blue-900 transition"
                        aria-label="Edit item"
                    >
                        <Pencil size={18} />
                    </button>
                    <button
                        type="button"
                        onClick={onDelete}
                        className="rounded-lg border border-slate-300 p-2 text-slate-500 hover:border-red-300 hover:text-red-700 transition"
                        aria-label="Delete item"
                    >
                        <Trash2 size={18} />
                    </button>
                </div>
            )}
        </div>
    )
}

interface EditableItemProps {
    item: ItemInput
    index: number
    onDelete: () => void
    onDoneEditing: () => void
    onAddTax: () => void
    onDeleteTax: (taxIndex: number) => void
    onUpdateTax: (taxIndex: number, field: TaxField, value: string) => void
    onUpdate: (index: number, field: EditableItemField, value: string) => void
}

function EditableItem({ item, index, onDelete, onDoneEditing, onAddTax, onDeleteTax, onUpdateTax, onUpdate }: EditableItemProps) {
    return (
        <div className="flex items-start gap-3">
            <div className="flex-1 space-y-4">
                <div className="grid gap-3 sm:grid-cols-2">
                    <ItemInputField label="Name" value={item.name} onChange={(value) => onUpdate(index, "name", value)} className="sm:col-span-2" />
                    <ItemInputField label="Quantity" value={item.quantity ?? ""} onChange={(value) => onUpdate(index, "quantity", value)} />
                    <ItemInputField label="Rate" value={item.rate ?? ""} onChange={(value) => onUpdate(index, "rate", value)} />
                    <ItemInputField label="Amount" value={item.amount ?? ""} onChange={(value) => onUpdate(index, "amount", value)} className="sm:col-span-2" />
                </div>

                <TaxEditor taxes={item.tax} title="Item taxes" isReadOnly={false} onAddTax={onAddTax} onDeleteTax={onDeleteTax} onUpdateTax={onUpdateTax} />
            </div>

            <div className="flex items-center gap-2">
                <button
                    type="button"
                    onClick={onDoneEditing}
                    disabled={!item.name.trim()}
                    className="rounded-lg border border-slate-300 p-2 text-slate-500 hover:border-green-300 hover:text-green-700 transition disabled:opacity-40 disabled:cursor-not-allowed"
                    aria-label="Done editing item"
                >
                    <Check size={18} />
                </button>
                <button
                    type="button"
                    onClick={onDelete}
                    className="rounded-lg border border-slate-300 p-2 text-slate-500 hover:border-red-300 hover:text-red-700 transition"
                    aria-label="Delete item"
                >
                    <Trash2 size={18} />
                </button>
            </div>
        </div>
    )
}

interface ItemInputFieldProps {
    label: string
    value: string | number
    onChange: (value: string) => void
    className?: string
}

function ItemInputField({ label, value, onChange, className = "" }: ItemInputFieldProps) {
    return (
        <label className={`block ${className}`}>
            <span className="mb-1 block text-xs font-medium text-slate-600">{label}</span>
            <input
                type="text"
                value={value}
                onChange={(event) => onChange(event.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-300"
            />
        </label>
    )
}
