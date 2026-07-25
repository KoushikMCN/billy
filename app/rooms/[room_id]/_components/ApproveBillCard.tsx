import { Check, Plus } from "lucide-react"

import type { ItemInput, ParsedBill, Tax } from "../types"
import { BillItem } from "./BillItem"
import { BillSummary } from "./BillSummary"

type EditableItemField = keyof Pick<ItemInput, "name" | "quantity" | "rate" | "amount">
type TaxField = keyof Tax

interface ApproveBillCardProps {
  parsedBill: ParsedBill
  items: ItemInput[]
  billTaxes: Tax[] | null
  editingIndex: number | null
  isBillApproved: boolean
  isApprovingBill: boolean
  isEditingBillTaxes: boolean
  canApproveBill: boolean
  approveError: string | null
  onAddItem: () => void
  onApproveBill: () => void | Promise<void>
  onAddBillTax: () => void
  onAddItemTax: (itemIndex: number) => void
  onDeleteBillTax: (taxIndex: number) => void
  onDeleteItem: (index: number) => void
  onDeleteItemTax: (itemIndex: number, taxIndex: number) => void
  onEditBill: () => void
  onEditBillTaxes: () => void
  onEditItem: (index: number) => void
  onDoneEditingBillTaxes: () => void
  onDoneEditingItem: () => void
  onUpdateBillTax: (taxIndex: number, field: TaxField, value: string) => void
  onUpdateItem: (index: number, field: EditableItemField, value: string) => void
  onUpdateItemTax: (itemIndex: number, taxIndex: number, field: TaxField, value: string) => void
}

export function ApproveBillCard({
  parsedBill,
  items,
  billTaxes,
  editingIndex,
  isBillApproved,
  isApprovingBill,
  isEditingBillTaxes,
  canApproveBill,
  approveError,
  onAddItem,
  onApproveBill,
  onAddBillTax,
  onAddItemTax,
  onDeleteBillTax,
  onDeleteItem,
  onDeleteItemTax,
  onEditBill,
  onEditBillTaxes,
  onEditItem,
  onDoneEditingBillTaxes,
  onDoneEditingItem,
  onUpdateBillTax,
  onUpdateItem,
  onUpdateItemTax,
}: ApproveBillCardProps) {
  return (
    <section className={`rounded-2xl border p-6 shadow-sm ${isBillApproved ? "border-green-300 bg-green-50" : "border-slate-200 bg-white"}`}>
      <ApproveBillHeader isBillApproved={isBillApproved} />

      {items.length === 0 ? (
        <p className="text-sm text-slate-500 mb-4">No items were found on this receipt. Add items manually.</p>
      ) : (
        <ul className="space-y-3">
          {items.map((item, index) => (
            <BillItem
              key={index}
              item={item}
              index={index}
              isEditing={editingIndex === index}
              isBillApproved={isBillApproved}
              onDelete={onDeleteItem}
              onEdit={onEditItem}
              onDoneEditing={onDoneEditingItem}
              onAddTax={onAddItemTax}
              onDeleteTax={onDeleteItemTax}
              onUpdateTax={onUpdateItemTax}
              onUpdate={onUpdateItem}
            />
          ))}
        </ul>
      )}

      {!isBillApproved && (
        <button
          type="button"
          onClick={onAddItem}
          className="mt-4 flex items-center gap-2 rounded-lg border border-dashed border-slate-300 px-4 py-2 text-sm text-slate-600 hover:border-red-400 hover:text-red-900 transition"
        >
          <Plus size={16} />
          Add item
        </button>
      )}

      <BillSummary
        parsedBill={parsedBill}
        billTaxes={billTaxes}
        isReadOnly={isBillApproved || !isEditingBillTaxes}
        isEditingBillTaxes={isEditingBillTaxes}
        isBillApproved={isBillApproved}
        onAddBillTax={onAddBillTax}
        onDeleteBillTax={onDeleteBillTax}
        onEditBillTaxes={onEditBillTaxes}
        onDoneEditingBillTaxes={onDoneEditingBillTaxes}
        onUpdateBillTax={onUpdateBillTax}
      />

      {approveError && <p className="mt-4 text-sm text-red-700">{approveError}</p>}

      {!isBillApproved && (
        <div className="mt-6 flex justify-end">
          <button
            type="button"
            disabled={!canApproveBill || isApprovingBill}
            onClick={onApproveBill}
            className="flex items-center gap-2 rounded-xl bg-red-900 px-6 py-3 text-white hover:bg-red-950 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Check size={18} />
            {isApprovingBill ? "Approving..." : "Approve Bill"}
          </button>
        </div>
      )}

      {isBillApproved && (
        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onEditBill}
            className="rounded-xl border border-slate-300 px-5 py-2 text-sm text-slate-700 hover:bg-white transition"
          >
            Edit bill
          </button>
        </div>
      )}
    </section>
  )
}

interface ApproveBillHeaderProps {
  isBillApproved: boolean
}

function ApproveBillHeader({ isBillApproved }: ApproveBillHeaderProps) {
  return (
    <>
      <div className="flex items-center justify-between gap-4 mb-2">
        <h3 className="font-playfair text-2xl text-blue-950">Approve Items</h3>
        {isBillApproved && (
          <span className="flex items-center gap-1 text-sm font-medium text-green-700">
            <Check size={16} />
            Approved
          </span>
        )}
      </div>

      <p className="text-sm text-slate-500 mb-6">
        {isBillApproved ? "This bill has been approved. You can proceed to split it." : "Edit items below, then approve the whole bill when it looks correct."}
      </p>
    </>
  )
}
