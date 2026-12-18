export type DepositRailId = 'eft-zar' | 'debit-card' | 'credit-card'

export interface DepositRail {
  id: DepositRailId
  label: string
  enabled: false
}

export const depositRails: readonly DepositRail[] = [
  { id: 'eft-zar', label: 'South African EFT', enabled: false },
  { id: 'debit-card', label: 'Debit Card', enabled: false },
  { id: 'credit-card', label: 'Credit Card', enabled: false },
]
