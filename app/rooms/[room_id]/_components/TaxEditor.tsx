import { Plus, Trash2 } from "lucide-react"

import type { Tax } from "../types"
import { formatAmount } from "../utils"

type TaxField = keyof Tax

interface TaxEditorProps {
    taxes: Tax[] | null
    title: string
    isReadOnly: boolean
    onAddTax: () => void
    onDeleteTax: (taxIndex: number) => void
    onUpdateTax: (taxIndex: number, field: TaxField, value: string) => void
}

export function TaxEditor({ taxes, title, isReadOnly, onAddTax, onDeleteTax, onUpdateTax }: TaxEditorProps) {
    if (isReadOnly && (!taxes || taxes.length === 0)) return null

    if (isReadOnly) {
        return (
            <div className="space-y-2">
                <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{title}</p>
                <div className="space-y-1">
                    {taxes?.map((tax, taxIndex) => (
                        <p key={`${tax.tax_name}-${taxIndex}`}>
                            {tax.tax_name || "Unnamed tax"}
                            {tax.percentage !== null && `: ${tax.percentage}%`}
                            {tax.amount !== null && ` (${formatAmount(tax.amount)})`}
                        </p>
                    ))}
                </div>
            </div>
        )
    }

    return (
        <div className="space-y-2">
            <div className="flex items-center justify-between gap-3">
                <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{title}</p>
            </div>

            {taxes && taxes.length > 0 ? (
                <div className="space-y-2">
                    {taxes.map((tax, taxIndex) => (
                        <div key={taxIndex} className="grid gap-2 rounded-lg border border-slate-200 bg-white p-3 sm:grid-cols-[1fr_110px_120px_auto]">
                            <TaxInput label="Name" value={tax.tax_name} readOnly={isReadOnly} onChange={(value) => onUpdateTax(taxIndex, "tax_name", value)} />
                            <TaxInput label="%" value={tax.percentage ?? ""} readOnly={isReadOnly} onChange={(value) => onUpdateTax(taxIndex, "percentage", value)} />
                            <TaxInput label="Amount" value={tax.amount ?? ""} readOnly={isReadOnly} onChange={(value) => onUpdateTax(taxIndex, "amount", value)} />

                            <button
                                type="button"
                                onClick={() => onDeleteTax(taxIndex)}
                                className="self-end rounded-lg border border-slate-300 p-2 text-slate-500 hover:border-red-300 hover:text-red-700 transition"
                                aria-label="Delete tax"
                            >
                                <Trash2 size={16} />
                            </button>
                        </div>
                    ))}
                </div>
            ) : (
                <p className="text-xs text-slate-500">No taxes added.</p>
            )}
            <button
                type="button"
                onClick={onAddTax}
                className="flex items-center gap-1 rounded-md border border-dashed border-slate-300 px-2 py-1 text-xs text-slate-600 hover:border-red-400 hover:text-red-900 transition"
            >
                <Plus size={12} />
                Add tax
            </button>
        </div>
    )
}

interface TaxInputProps {
    label: string
    value: string
    readOnly: boolean
    onChange: (value: string) => void
}

function TaxInput({ label, value, readOnly, onChange }: TaxInputProps) {
    return (
        <label className="block">
            <span className="mb-1 block text-xs font-medium text-slate-600">{label}</span>
            <input
                type="text"
                value={value}
                readOnly={readOnly}
                onChange={(event) => onChange(event.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-300 read-only:border-transparent read-only:bg-transparent read-only:px-0 read-only:py-0 read-only:focus:ring-0"
            />
        </label>
    )
}
