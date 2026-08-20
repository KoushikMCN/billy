import type { ParsedBill, Tax } from "../types"
import { formatAmount } from "../utils"
import { TaxEditor } from "./TaxEditor"

type TaxField = keyof Tax

interface BillSummaryProps {
  parsedBill: ParsedBill
  billTaxes: Tax[] | null
  isReadOnly: boolean
  isEditingBillTaxes: boolean
  isBillApproved: boolean
  onAddBillTax: () => void
  onDeleteBillTax: (taxIndex: number) => void
  onEditBillTaxes: () => void
  onDoneEditingBillTaxes: () => void
  onUpdateBillTax: (taxIndex: number, field: TaxField, value: string) => void
}

export function BillSummary({
  parsedBill,
  billTaxes,
  isReadOnly,
  isEditingBillTaxes,
  isBillApproved,
  onAddBillTax,
  onDeleteBillTax,
  onEditBillTaxes,
  onDoneEditingBillTaxes,
  onUpdateBillTax,
}: BillSummaryProps) {
  return (
    <div className="mt-6 space-y-4 border-t border-slate-200 pt-4 text-sm text-slate-600">
      {parsedBill.service_charge !== null && <p>Service charge: {formatAmount(parsedBill.service_charge)}</p>}

      {!isBillApproved && (
        <div className="relative top-0">
          {isEditingBillTaxes ? (
            <button
              type="button"
              onClick={onDoneEditingBillTaxes}
              className="absolute right-0 rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-600 hover:border-green-300 hover:text-green-700 transition"
            >
              Done editing taxes
            </button>
          ) : (
            <button
              type="button"
              onClick={onEditBillTaxes}
              className="absolute right-0 rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-600 hover:border-blue-300 hover:text-blue-900 transition"
            >
              Edit bill taxes
            </button>
          )}
        </div>
      )}

      <TaxEditor
        taxes={billTaxes}
        title="Bill taxes"
        isReadOnly={isReadOnly}
        onAddTax={onAddBillTax}
        onDeleteTax={onDeleteBillTax}
        onUpdateTax={onUpdateBillTax}
      />

      {parsedBill.total_amount !== null && <p className="font-medium text-blue-950 pt-1">Total: {formatAmount(parsedBill.total_amount)}</p>}
    </div>
  )
}
