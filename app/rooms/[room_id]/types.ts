export interface Tax {
  tax_name: string
  percentage: string | null
  amount: string | null
}

export interface ItemInput {
  name: string
  quantity: string | null
  rate: string | null
  amount: string | null
  tax: Tax[] | null
}

export interface ParsedBill {
  restaurant_name: string | null
  items: ItemInput[]
  bill_tax: Tax[] | null
  service_charge: string | null
  total_amount: string | null
}

export interface Room {
  id: string
  name: string
  bill_image_key: string | null
  parsed_bill: ParsedBill | null
  items?: ItemInput[] | null
  status?: string | null
}
