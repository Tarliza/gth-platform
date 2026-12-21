import type {
  DemoHistoryTransaction,
  DemoOrderHistoryRecord,
} from '../types/domain'

export interface HistoryFilter {
  query: string
  fromDate: string
  toDate: string
  type: string
}

function isWithinDateRange(dateTime: string, fromDate: string, toDate: string) {
  const date = dateTime.slice(0, 10)
  return (!fromDate || date >= fromDate) && (!toDate || date <= toDate)
}

export function filterDemoTransactions(
  records: DemoHistoryTransaction[],
  filters: HistoryFilter,
) {
  const query = filters.query.trim().toLowerCase()
  return records.filter((record) => {
    const searchable = [
      record.reference,
      record.transactionType,
      record.asset,
      record.amount,
      record.currency,
      record.status,
    ]
      .join(' ')
      .toLowerCase()

    return (
      record.mode === 'demo' &&
      record.simulated &&
      (filters.type === 'All' || record.transactionType === filters.type) &&
      isWithinDateRange(record.dateTime, filters.fromDate, filters.toDate) &&
      (!query || searchable.includes(query))
    )
  })
}

export function filterDemoOrders(
  records: DemoOrderHistoryRecord[],
  filters: HistoryFilter,
) {
  const query = filters.query.trim().toLowerCase()
  return records.filter((record) => {
    const searchable = [
      record.reference,
      record.asset,
      record.category,
      record.side,
      record.orderType,
      record.quantity,
      record.quantityUnit,
      record.executionStatus,
      record.brokerReference,
    ]
      .join(' ')
      .toLowerCase()

    return (
      record.mode === 'demo' &&
      record.simulated &&
      (filters.type === 'All' || record.orderType === filters.type) &&
      isWithinDateRange(record.dateTime, filters.fromDate, filters.toDate) &&
      (!query || searchable.includes(query))
    )
  })
}
