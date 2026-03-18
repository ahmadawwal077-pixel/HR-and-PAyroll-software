export type DeductionType = 'fixed_percent' | 'fixed_amount' | 'percentage_by_range'

export interface DeductionRange {
  range_min: number
  range_max: number
  value: number
}

export interface DeductionItem {
  _id: string
  name: string
  description?: string
  range_min?: number
  range_max?: number
  ranges?: DeductionRange[]
  deduction_type: DeductionType
  value: number
  priority: number
  is_active: boolean
}

export interface DeductionForm extends Omit<DeductionItem, '_id'> {
  _id?: string
}
