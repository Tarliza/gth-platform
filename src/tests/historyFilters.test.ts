import { describe, expect, it } from 'vitest'
import { demoHistoryTransactions, demoOrderHistory } from '../mock/accounts'
import {
  filterDemoOrders,
  filterDemoTransactions,
  type HistoryFilter,
} from '../utils/historyFilters'

const noFilters: HistoryFilter = {
  query: '',
  fromDate: '',
  toDate: '',
  type: 'All',
}

describe('customer history filters', () => {
  it('filters simulated transactions by type, date range, and reference', () => {
    const filtered = filterDemoTransactions(demoHistoryTransactions, {
      ...noFilters,
      fromDate: '2026-12-01',
      toDate: '2026-12-02',
      type: 'Deposit',
    })

    expect(filtered.map((record) => record.reference)).toEqual(['TX-DEMO-4105'])
    expect(
      filtered.every((record) => record.mode === 'demo' && record.simulated),
    ).toBe(true)
    expect(
      filterDemoTransactions(demoHistoryTransactions, {
        ...noFilters,
        query: 'TX-DEMO-4106',
      }).map((record) => record.transactionType),
    ).toEqual(['Sell'])
  })

  it('filters simulated orders without implying routed execution', () => {
    const filtered = filterDemoOrders(demoOrderHistory, {
      ...noFilters,
      fromDate: '2026-12-01',
      type: 'limit',
    })

    expect(filtered.map((record) => record.reference)).toEqual([
      'ORD-DEMO-5204',
      'ORD-DEMO-5207',
    ])
    expect(
      filtered.every(
        (record) =>
          record.mode === 'demo' &&
          record.simulated &&
          record.brokerReference === 'Not routed â€” demo',
      ),
    ).toBe(true)
  })
})
