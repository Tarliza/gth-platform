import type {
  AdminCustomerRecord,
  AuditLogEntry,
  BrokerIntegration,
  KycReviewItem,
  PaymentGateway,
} from '../types/domain'

export const simulatedCustomers: AdminCustomerRecord[] = [
  {
    id: 'CUS-001',
    name: 'Thabo Mokoena (simulated)',
    email: 'thabo.m@example.com',
    kycStatus: 'Verified',
    accountStatus: 'Active',
    joinedAt: '2026-11-12',
    demoBalanceLabel: 'R 100,000.00',
    liveStatusLabel: 'Unconnected',
    simulated: true,
  },
  {
    id: 'CUS-002',
    name: 'Elena Vance (simulated)',
    email: 'elena.v@example.com',
    kycStatus: 'Pending',
    accountStatus: 'Active',
    joinedAt: '2026-11-24',
    demoBalanceLabel: 'R 84,210.00',
    liveStatusLabel: 'Unconnected',
    simulated: true,
  },
  {
    id: 'CUS-003',
    name: 'Marcus Pillay (simulated)',
    email: 'marcus.p@example.com',
    kycStatus: 'Rejected',
    accountStatus: 'Suspended',
    joinedAt: '2026-11-29',
    demoBalanceLabel: 'R 100,000.00',
    liveStatusLabel: 'Disabled',
    simulated: true,
  },
]

export const simulatedKycQueue: KycReviewItem[] = [
  {
    id: 'KYC-204',
    customerName: 'Elena Vance (simulated)',
    email: 'elena.v@example.com',
    documentType: 'National ID (Placeholder)',
    submittedAt: '2026-12-01 09:15',
    status: 'Pending',
    reviewerNote: 'Awaiting operator review. No real document stored.',
    simulated: true,
  },
  {
    id: 'KYC-198',
    customerName: 'Thabo Mokoena (simulated)',
    email: 'thabo.m@example.com',
    documentType: 'Proof of Address (Placeholder)',
    submittedAt: '2026-11-15 14:20',
    status: 'Approved',
    reviewerNote: 'Simulated fixture approved.',
    simulated: true,
  },
]

export const simulatedBrokers: BrokerIntegration[] = [
  {
    id: 'BRK-SLOT-1',
    name: 'Primary Multi-Asset Broker Slot (Placeholder)',
    region: 'South Africa / Global',
    categories: ['Stocks', 'Indices', 'Forex', 'Commodities'],
    verificationStatus: 'Pending client selection',
    environment: 'Sandbox',
    health: 'Unconfigured',
    licensingNote:
      'Client-supplied licensed broker details required before activation.',
    lastChecked: 'Not connected',
    simulated: true,
  },
  {
    id: 'BRK-SLOT-2',
    name: 'Digital Asset Liquidity Slot (Placeholder)',
    region: 'Global',
    categories: ['Cryptocurrency'],
    verificationStatus: 'Pending client selection',
    environment: 'Sandbox',
    health: 'Unconfigured',
    licensingNote: 'Awaiting client-approved execution venue.',
    lastChecked: 'Not connected',
    simulated: true,
  },
]

export const simulatedPaymentGateways: PaymentGateway[] = [
  {
    id: 'PAY-SLOT-ZAR',
    name: 'ZAR EFT / Instant Pay Gateway (Placeholder)',
    currencies: ['ZAR'],
    environment: 'Sandbox',
    status: 'Not connected',
    webhookStatus: 'Inactive â€” awaiting backend endpoint',
    lastEvent: 'None',
    simulated: true,
  },
  {
    id: 'PAY-SLOT-CARD',
    name: 'Global Card & USD Settlement Slot (Placeholder)',
    currencies: ['USD', 'ZAR'],
    environment: 'Sandbox',
    status: 'Not connected',
    webhookStatus: 'Inactive â€” awaiting backend endpoint',
    lastEvent: 'None',
    simulated: true,
  },
]

export const simulatedAuditLogs: AuditLogEntry[] = [
  {
    id: 'AUD-901',
    timestamp: '2026-12-02 10:04 UTC',
    actor: 'system.guard',
    action: 'LIVE_TRADING_CHECK',
    target: 'tradingService.submitOrder',
    outcome: 'Blocked',
    simulated: true,
  },
  {
    id: 'AUD-902',
    timestamp: '2026-12-02 10:12 UTC',
    actor: 'dev.operator@example.com',
    action: 'VIEW_KYC_QUEUE',
    target: '/admin/kyc',
    outcome: 'Logged',
    simulated: true,
  },
]
