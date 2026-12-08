import type { AssetCategory } from '../types/domain'

export const assetCategoryColors: Record<AssetCategory | 'ETFs', string> = {
  Stocks: 'var(--color-asset-stocks)',
  Cryptocurrency: 'var(--color-asset-cryptocurrency)',
  'Real estate': 'var(--color-asset-real-estate)',
  Forex: 'var(--color-asset-forex)',
  Indices: 'var(--color-asset-indices)',
  Commodities: 'var(--color-asset-commodities)',
  ETFs: 'var(--color-asset-etfs)',
}
