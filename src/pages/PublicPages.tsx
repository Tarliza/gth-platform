import { ExploreDemoLink } from '../components/public/ExploreDemoLink'
import { HeroOrbit } from '../components/public/HeroOrbit'
import { ContainerScroll } from '../components/public/ContainerScroll'
import { MarketFeedBackground } from '../components/public/MarketFeedBackground'
import { useScrollReveal } from '../components/ui/ScrollReveal'
import {
  ArrowRight,
  BarChart3,
  Check,
  Copy,
  Building2,
  Coins,
  Globe2,
  Layers,
  Mail,
  MapPin,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react'
import { useMemo, useState, type FormEvent } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { SearchFilterBar } from '../components/ui/SearchFilterBar'
import { TextField } from '../components/ui/TextField'
import { routes } from '../config/routes'
import { appEnvironment } from '../config/env'
import { getSupabaseClient } from '../services/supabaseClient'
import { learningModules } from '../mock/accounts'
import { simulatedQuotes as simulatedQuotes } from '../mock/markets'
import type { AssetCategory } from '../types/domain'
import { assetCategoryColors } from '../utils/assetColors'

const MAX_SUPPORT_MESSAGE_LENGTH = 4000

const assetCategories: Array<{
  name: AssetCategory
  tag: string
  risk: string
  summary: string
  icon: typeof TrendingUp
}> = [
  {
    name: 'Stocks',
    tag: 'Equity Basics',
    risk: 'Moderate',
    summary:
      'Global and South African listed equities. Understand dividends, earnings multiples, and sector exposure.',
    icon: TrendingUp,
  },
  {
    name: 'Cryptocurrency',
    tag: 'Digital Assets',
    risk: 'High Volatility',
    summary:
      'Spot digital assets with 24/7 market cycles and clear custody and volatility disclosures.',
    icon: Coins,
  },
  {
    name: 'Real estate',
    tag: 'Fractional Stakes',
    risk: 'Low – Moderate',
    summary:
      'Listed property vehicles and REIT exposures across commercial and residential developments.',
    icon: Building2,
  },
  {
    name: 'Forex',
    tag: 'Currency Flow',
    risk: 'High Leverage',
    summary:
      'Major and ZAR currency pairs shaped by central bank policy, inflation, and trade balances.',
    icon: Globe2,
  },
  {
    name: 'Indices',
    tag: 'Market Gauges',
    risk: 'Moderate',
    summary:
      'Broad equity benchmarks tracking regional and global market performance in one instrument.',
    icon: Layers,
  },
  {
    name: 'Commodities',
    tag: 'Tangible Goods',
    risk: 'Moderate – High',
    summary:
      'Precious metals and energy benchmarks driven by global supply, demand, and macro hedging.',
    icon: ShieldCheck,
  },
]

const filterCategories = [
  'All',
  'Stocks',
  'Cryptocurrency',
  'Real estate',
  'Forex',
  'Indices',
  'Commodities',
] as const

const chartTimeframes = ['1D', '1W', '1M', 'ALL'] as const

const chartPaths: Record<(typeof chartTimeframes)[number], string> = {
  '1D': 'M0,130 Q80,122 150,108 T280,92 T390,68 T500,44',
  '1W': 'M0,135 Q70,120 130,95 T260,85 T370,50 T500,22',
  '1M': 'M0,140 Q90,115 170,104 T300,74 T410,48 T500,28',
  ALL: 'M0,144 Q110,130 200,98 T330,66 T420,38 T500,18',
}

function GlowTrajectorySvg({
  timeframe,
}: {
  timeframe: (typeof chartTimeframes)[number]
}) {
  const path = chartPaths[timeframe]
  return (
    <svg
      className="h-44 w-full overflow-visible"
      preserveAspectRatio="none"
      viewBox="0 0 500 160"
    >
      <defs>
        <linearGradient id="gthAreaGlow" x1="0" x2="0" y1="0" y2="1">
          <stop
            offset="0%"
            stopColor="var(--color-brand-emerald)"
            stopOpacity="0.28"
          />
          <stop
            offset="100%"
            stopColor="var(--color-electric-blue)"
            stopOpacity="0"
          />
        </linearGradient>
        <linearGradient id="gthTrajectoryStroke" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0%" stopColor="var(--color-brand-emerald)" />
          <stop offset="55%" stopColor="var(--color-electric-blue)" />
          <stop offset="100%" stopColor="var(--color-brand-violet)" />
        </linearGradient>
        <linearGradient id="gthMixedAssetRing" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0%" stopColor="var(--color-asset-forex)" />
          <stop offset="100%" stopColor="var(--color-asset-commodities)" />
        </linearGradient>
      </defs>
      <line
        stroke="var(--color-outline-variant)"
        strokeDasharray="3,3"
        strokeOpacity="0.35"
        x1="0"
        x2="500"
        y1="40"
        y2="40"
      />
      <line
        stroke="var(--color-outline-variant)"
        strokeDasharray="3,3"
        strokeOpacity="0.35"
        x1="0"
        x2="500"
        y1="80"
        y2="80"
      />
      <line
        stroke="var(--color-outline-variant)"
        strokeDasharray="3,3"
        strokeOpacity="0.35"
        x1="0"
        x2="500"
        y1="120"
        y2="120"
      />
      <path d={`${path} L500,160 L0,160 Z`} fill="url(#gthAreaGlow)" />
      <path
        d={path}
        fill="none"
        stroke="url(#gthTrajectoryStroke)"
        strokeWidth="2.5"
      />
      <circle
        cx="500"
        cy={
          timeframe === '1D'
            ? 44
            : timeframe === '1W'
              ? 22
              : timeframe === '1M'
                ? 28
                : 18
        }
        fill="var(--color-brand-violet)"
        r="5"
      />
    </svg>
  )
}

function AllocationRingSvg() {
  return (
    <div className="relative h-40 w-40">
      <svg
        className="h-full w-full -rotate-90"
        viewBox="0 0 100 100"
        aria-hidden="true"
      >
        <circle
          cx="50"
          cy="50"
          fill="none"
          r="38"
          stroke="var(--color-surface-high)"
          strokeWidth="12"
        />
        <circle
          cx="50"
          cy="50"
          fill="none"
          r="38"
          stroke="var(--color-asset-stocks)"
          strokeDasharray="83.5 238.7"
          strokeDashoffset="0"
          strokeWidth="12"
        />
        <circle
          cx="50"
          cy="50"
          fill="none"
          r="38"
          stroke="var(--color-asset-cryptocurrency)"
          strokeDasharray="71.6 238.7"
          strokeDashoffset="-83.5"
          strokeWidth="12"
        />
        <circle
          cx="50"
          cy="50"
          fill="none"
          r="38"
          stroke="var(--color-asset-real-estate)"
          strokeDasharray="47.7 238.7"
          strokeDashoffset="-155.1"
          strokeWidth="12"
        />
        <circle
          cx="50"
          cy="50"
          fill="none"
          r="38"
          stroke="url(#gthMixedAssetRing)"
          strokeDasharray="35.8 238.7"
          strokeDashoffset="-202.8"
          strokeWidth="12"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="label-micro text-on-surface-variant">CLASSES</span>
        <span className="text-xl font-bold text-on-surface">6 Assets</span>
      </div>
    </div>
  )
}

export function HomePage() {
  useScrollReveal()
  const [timeframe, setTimeframe] =
    useState<(typeof chartTimeframes)[number]>('1W')
  const [contactEmail, setContactEmail] = useState('')
  const [contactMessage, setContactMessage] = useState('')
  const [contactPending, setContactPending] = useState(false)
  const [contactError, setContactError] = useState<string | null>(null)
  const [contactSent, setContactSent] = useState(false)

  return (
    <div className="flex w-full flex-col">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-surface via-surface-low to-panel px-page py-16 md:px-page-desktop md:py-24">
        <MarketFeedBackground />
        <div className="gth-hero-grid pointer-events-none absolute inset-0 opacity-70" />
        <div className="pointer-events-none absolute -top-32 left-1/4 h-96 w-96 rounded-full bg-primary/10 blur-3xl" />
        <div className="pointer-events-none absolute top-1/2 right-10 h-80 w-80 rounded-full bg-secondary/10 blur-3xl" />

        <div className="relative z-10 mx-auto max-w-7xl">
          <ContainerScroll
            titleComponent={
              <div className="relative z-20 mx-auto flex max-w-3xl flex-col items-center gap-4 rounded-2xl bg-surface-low/75 px-4 py-5 pb-8 backdrop-blur-md">
                <p className="label-micro font-semibold text-primary">
                  Global Trade Hyperliquid
                </p>
                <h1 className="text-4xl font-bold tracking-tight text-on-surface md:text-6xl md:leading-[1.05]">
                  Smarter Investing.{' '}
                  <span className="text-brand-emerald">Made Approachable.</span>
                </h1>
                <p className="max-w-2xl text-base leading-relaxed text-on-surface-variant md:text-lg">
                  A modern brokerage experience for account access, market
                  discovery, account onboarding, and configured brokerage
                  workflows—with a separate demo environment for product
                  familiarisation.
                </p>
                <div className="flex flex-col items-stretch gap-3 pt-2 sm:flex-row sm:items-center">
                  <Link to={routes.register}>
                    <Button className="w-full px-6 py-3.5 sm:w-auto">
                      Open an account <ArrowRight size={16} />
                    </Button>
                  </Link>
                  <ExploreDemoLink className="w-full py-3.5 sm:w-auto" />
                </div>
              </div>
            }
          >
            <HeroOrbit />
            <div className="relative overflow-hidden bg-surface-low/55 p-4 backdrop-blur-xl">
              <div className="mb-4 rounded-lg bg-surface-mid p-2">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2">
                  <span className="label-micro text-on-surface-variant">
                    Simulated trajectory · Live feed pending
                  </span>
                  <div
                    className="flex items-center gap-1"
                    role="group"
                    aria-label="Preview curve"
                  >
                    {chartTimeframes.map((tf) => (
                      <button
                        key={tf}
                        type="button"
                        aria-pressed={timeframe === tf}
                        onClick={() => setTimeframe(tf)}
                        className={`rounded px-2 py-0.5 font-label text-[11px] ${
                          timeframe === tf
                            ? 'bg-primary-container font-bold text-on-primary-container'
                            : 'bg-surface-high text-on-surface-variant hover:text-on-surface'
                        }`}
                      >
                        {tf}
                      </button>
                    ))}
                  </div>
                </div>
                <GlowTrajectorySvg timeframe={timeframe} />
              </div>
            </div>
          </ContainerScroll>
        </div>
      </section>

      {/* 6 Investment Categories Section */}
      <section
        data-reveal
        id="asset-classes"
        className="w-full bg-gradient-to-b from-surface-lowest via-surface-low to-surface px-page py-16 md:px-page-desktop md:py-20"
      >
        <div className="mx-auto flex max-w-7xl flex-col gap-6">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="h-1.5 w-6 rounded-full bg-primary-container" />
                <span className="label-micro font-bold tracking-widest text-primary">
                  Investment Categories
                </span>
              </div>
              <h2 className="text-3xl font-bold tracking-tight text-on-surface">
                Explore 6 Core Asset Classes
              </h2>
              <p className="max-w-2xl text-sm text-on-surface-variant">
                Explore the market areas supported by GTH's brokerage platform.
                Live market data feed activation is pending the client API
                purchase and activation.
              </p>
            </div>
          </div>

          <div className="gth-stagger grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {assetCategories.map((cat) => {
              const Icon = cat.icon
              return (
                <Link
                  key={cat.name}
                  to={`${routes.markets}?category=${encodeURIComponent(cat.name)}`}
                  className="gth-section-enter gth-interactive-card group flex flex-col justify-between rounded-xl border border-white/5 bg-surface-low p-6 shadow-float hover:bg-surface-mid"
                  style={{
                    borderColor: `color-mix(in srgb, ${assetCategoryColors[cat.name]} 24%, transparent)`,
                  }}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div
                        className="flex h-12 w-12 items-center justify-center rounded-lg transition-colors"
                        style={{
                          backgroundColor: `color-mix(in srgb, ${assetCategoryColors[cat.name]} 16%, var(--color-surface-high))`,
                          color: assetCategoryColors[cat.name],
                        }}
                      >
                        <Icon size={24} />
                      </div>
                      <span
                        className="rounded-full bg-surface-high px-2.5 py-0.5 font-label text-[11px] font-semibold"
                        style={{ color: assetCategoryColors[cat.name] }}
                      >
                        {cat.tag}
                      </span>
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-on-surface group-hover:text-primary">
                        {cat.name}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-on-surface-variant">
                        {cat.summary}
                      </p>
                    </div>
                  </div>
                  <div className="mt-4 flex items-center justify-between pt-2 text-xs">
                    <span className="text-on-surface-variant">
                      Risk: {cat.risk}
                    </span>
                    <ArrowRight
                      size={16}
                      className="text-primary transition-transform group-hover:translate-x-1"
                    />
                  </div>
                </Link>
              )
            })}
          </div>
        </div>
      </section>

      {/* Clean Intuitive Control Bento */}
      <section
        data-reveal
        className="w-full bg-gradient-to-br from-surface via-panel to-surface-lowest px-page py-16 md:px-page-desktop md:py-20"
      >
        <div className="mx-auto flex max-w-7xl flex-col gap-6">
          <div className="flex flex-col justify-between gap-2 md:flex-row md:items-end">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <BarChart3 size={18} className="text-primary" />
                <span className="label-micro font-bold tracking-widest text-primary">
                  Services &amp; Terminal Architecture
                </span>
              </div>
              <h2 className="text-3xl font-bold text-on-surface">
                Clean, Intuitive Account Control
              </h2>
              <p className="max-w-xl text-sm text-on-surface-variant">
                Customer account access, platform discovery, and support are
                designed around the brokerage's own digital experience.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 rounded-2xl bg-surface-low p-4 sm:p-6 lg:grid-cols-12">
            <div className="flex flex-col justify-between rounded-xl bg-surface-mid p-4 lg:col-span-4">
              <div className="flex items-center justify-between">
                <span className="font-label text-xs font-bold text-on-surface">
                  Illustrative Asset Scope
                </span>
                <span className="label-micro text-primary">6 Categories</span>
              </div>
              <div className="flex justify-center py-4">
                <AllocationRingSvg />
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs text-on-surface-variant">
                <span className="flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ background: assetCategoryColors.Stocks }}
                  />
                  Stocks
                </span>
                <span className="flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ background: assetCategoryColors.Cryptocurrency }}
                  />
                  Crypto
                </span>
                <span className="flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ background: assetCategoryColors['Real estate'] }}
                  />
                  Real Estate
                </span>
                <span className="flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{
                      backgroundImage: `linear-gradient(90deg, ${assetCategoryColors.Forex}, ${assetCategoryColors.Commodities})`,
                    }}
                  />
                  FX &amp; Commodities
                </span>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-xl bg-surface-mid p-4 lg:col-span-4">
              <div className="space-y-2">
                <Badge tone="neutral">Platform Services</Badge>
                <h3 className="text-xl font-bold text-on-surface">
                  One Brokerage Platform
                </h3>
                <p className="text-xs leading-relaxed text-on-surface-variant">
                  GTH is being developed as the brokerage's own customer
                  platform. Customers can create an account, access their
                  workspace, explore markets, and contact support in one place.
                </p>
              </div>
              <div className="mt-4 rounded-lg bg-surface-low p-2 text-xs">
                <p className="font-semibold text-on-surface">
                  Current Integration State
                </p>
                <p className="mt-1 text-warning">
                  Manual EFT funding and account onboarding are active as
                  configured; live market data feed activation is pending
                </p>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-xl bg-surface-mid p-4 lg:col-span-4">
              <div className="space-y-2">
                <Badge tone="warning">Coming Soon</Badge>
                <h3 className="text-xl font-bold text-on-surface">
                  Structured Education Before Capital
                </h3>
                <div className="space-y-2 pt-1">
                  {learningModules.map((mod) => (
                    <div
                      key={mod.id}
                      className="rounded-lg bg-surface-low p-2.5"
                    >
                      <p className="text-xs font-semibold text-on-surface">
                        {mod.title}
                      </p>
                      <p className="text-[11px] text-on-surface-variant">
                        {mod.level} · {mod.duration}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works — 3 Simple Steps */}
      <section
        data-reveal
        className="w-full bg-gradient-to-b from-surface-lowest via-surface-low to-surface px-page py-16 md:px-page-desktop md:py-20"
      >
        <div className="mx-auto flex max-w-7xl flex-col gap-6">
          <div className="mx-auto max-w-2xl space-y-2 text-center">
            <span className="inline-flex rounded-full bg-surface-mid px-3 py-1 label-micro font-bold text-primary">
              How It Works
            </span>
            <h2 className="text-3xl font-bold text-on-surface">
              Get Started in 3 Simple Steps
            </h2>
            <p className="text-sm text-on-surface-variant">
              Clear onboarding with strict separation between verified Live
              accounts and optional Demo practice.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {[
              {
                num: '01',
                title: 'Register & Choose Context',
                body: 'Create a customer account profile and access the brokerage platform workspace.',
              },
              {
                num: '02',
                title: 'Explore the Demo',
                body: 'Review sample asset classes and practice with clearly labelled simulated balances in the separate Demo workspace.',
              },
              {
                num: '03',
                title: 'Use the live brokerage workspace',
                body: 'Account onboarding and manual EFT workflows are active as configured. Live market data feed activation is pending the client API purchase and activation.',
              },
            ].map((step) => (
              <div
                key={step.num}
                className="flex flex-col justify-between rounded-2xl bg-surface-low p-6 transition-colors hover:bg-surface-mid"
              >
                <div className="space-y-4">
                  <span className="font-label text-3xl font-bold text-primary">
                    {step.num}
                  </span>
                  <h3 className="text-lg font-bold text-on-surface">
                    {step.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-on-surface-variant">
                    {step.body}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About Us */}
      <section
        data-reveal
        className="w-full bg-surface px-page py-16 md:px-page-desktop md:py-20"
      >
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="flex flex-col gap-4 lg:col-span-7">
            <div className="flex items-center gap-2">
              <span className="h-1.5 w-6 rounded-full bg-primary-container" />
              <span className="label-micro font-bold tracking-widest text-primary">
                About Global Trade Hyperliquid
              </span>
            </div>
            <h2 className="text-3xl font-bold text-on-surface">
              Institutional Clarity, Built for Everyday Investors
            </h2>
            <p className="text-sm leading-relaxed text-on-surface-variant">
              Global Trade Hyperliquid (GTH) operates from Sandton,
              Johannesburg, South Africa as a modern remote-first platform. We
              combine real-money multi-asset investment workflows with an
              optional demo mode so investors can build confidence responsibly.
            </p>
            <div className="grid grid-cols-1 gap-4 pt-2 sm:grid-cols-2">
              <div className="rounded-lg bg-surface-low p-2">
                <p className="text-sm font-bold text-on-surface">
                  Distributed Operations
                </p>
                <p className="mt-1 text-xs text-on-surface-variant">
                  Coordinated from Sandton, Johannesburg with fully remote
                  engineering and support.
                </p>
              </div>
              <div className="rounded-lg bg-surface-low p-2">
                <p className="text-sm font-bold text-on-surface">
                  Strict Data Integrity
                </p>
                <p className="mt-1 text-xs text-on-surface-variant">
                  No fabricated returns, no unverified licences, and strict
                  Live/Demo separation.
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative flex h-72 flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-surface-low via-panel to-surface-lowest p-6 shadow-float">
              <img
                src={appEnvironment.hqImageUrl ?? '/sandton-headquarters.svg'}
                alt="Sandton City skyline at sunset, Johannesburg"
                className="absolute inset-0 h-full w-full object-cover"
                onError={(event) => {
                  event.currentTarget.onerror = null
                  event.currentTarget.src = '/sandton-headquarters.svg'
                }}
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-surface-lowest/45 via-transparent to-surface-lowest/80" />
              <div className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full bg-primary/15 blur-2xl" />
              <div className="relative z-10">
                <Badge tone="positive">GTH Headquarters</Badge>
              </div>
              <div className="relative z-10 flex items-center justify-between rounded-xl bg-surface-lowest/90 p-2 backdrop-blur-md">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary-container/20 text-primary">
                    <MapPin size={18} />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-on-surface">
                      Sandton, Johannesburg
                    </p>
                    <p className="text-[11px] text-on-surface-variant">
                      South Africa · Fully remote operations
                    </p>
                  </div>
                </div>
                <span className="rounded bg-surface-mid px-2.5 py-1 font-label text-xs font-semibold text-primary">
                  UTC+2
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Us */}
      <section className="w-full bg-surface-lowest px-page py-16 md:px-page-desktop md:py-20">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="flex flex-col justify-between gap-4 lg:col-span-5">
            <div className="space-y-2">
              <span className="label-micro font-bold tracking-widest text-primary">
                Get in Touch
              </span>
              <h2 className="text-3xl font-bold text-on-surface">
                Contact Our Desk
              </h2>
              <p className="text-sm text-on-surface-variant">
                Questions about platform onboarding, account access, support, or
                demo access?
              </p>
            </div>
            <div className="space-y-3">
              <div className="flex items-center gap-3 rounded-xl bg-surface-low p-2">
                <Mail size={18} className="text-primary" />
                <div>
                  <p className="label-micro text-on-surface-variant">
                    Direct Support
                  </p>
                  <p className="text-sm font-semibold text-on-surface">
                    support@globaltradehyperliquid.com
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 rounded-xl bg-surface-low p-2">
                <MapPin size={18} className="text-primary" />
                <div>
                  <p className="label-micro text-on-surface-variant">
                    Headquarters
                  </p>
                  <p className="text-sm font-semibold text-on-surface">
                    Sandton, Johannesburg, South Africa
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-surface-low p-6 lg:col-span-7">
            <h3 className="text-xl font-bold text-on-surface">
              Send an Enquiry
            </h3>
            <p className="mt-1 text-xs text-text-muted">
              Send a message directly to the GTH support desk.
            </p>
            <form
              className="mt-4 flex flex-col gap-4"
              onSubmit={async (e) => {
                e.preventDefault()
                setContactError(null)
                setContactSent(false)
                const email = contactEmail.trim()
                const message = contactMessage.trim()
                if (!/^\S+@\S+\.\S+$/.test(email)) {
                  setContactError('Enter a valid email address.')
                  return
                }
                if (message.length < 5) {
                  setContactError('Enter a message of at least 5 characters.')
                  return
                }
                if (message.length > MAX_SUPPORT_MESSAGE_LENGTH) {
                  setContactError(
                    `Message must be ${MAX_SUPPORT_MESSAGE_LENGTH.toLocaleString()} characters or fewer.`,
                  )
                  return
                }
                const client = getSupabaseClient()
                if (!client) {
                  setContactError(
                    'Enquiry service is temporarily unavailable. Please email support@globaltradehyperliquid.com.',
                  )
                  return
                }
                setContactPending(true)
                const { error } = await client.from('support_tickets').insert({
                  email,
                  message,
                })
                if (error) {
                  setContactError(
                    'Enquiry could not be sent. Please try again later.',
                  )
                } else {
                  setContactSent(true)
                  setContactEmail('')
                  setContactMessage('')
                }
                setContactPending(false)
              }}
            >
              <TextField
                label="Email Address"
                type="email"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                placeholder="name@example.com"
                required
              />
              <TextField
                label="Message"
                value={contactMessage}
                onChange={(e) => setContactMessage(e.target.value)}
                placeholder="How can we assist?"
                maxLength={MAX_SUPPORT_MESSAGE_LENGTH}
                required
              />
              <p
                className="-mt-3 text-right text-xs text-text-muted"
                aria-live="polite"
              >
                {contactMessage.length.toLocaleString()} /{' '}
                {MAX_SUPPORT_MESSAGE_LENGTH.toLocaleString()}
              </p>
              {contactError ? (
                <p className="text-sm text-negative" role="alert">
                  {contactError}
                </p>
              ) : null}
              {contactSent ? (
                <p className="text-sm text-positive" role="status">
                  Thanks — your enquiry has been sent to the GTH support desk.
                </p>
              ) : null}
              <Button
                type="submit"
                className="w-full"
                disabled={contactPending}
              >
                {contactPending ? 'Sending...' : 'Submit'}
              </Button>
            </form>
          </div>
        </div>
      </section>
    </div>
  )
}

export function InvestPage() {
  const location = useLocation()
  const [searchParams] = useSearchParams()
  const isMarkets = location.pathname === routes.markets
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<string>(
    () => searchParams.get('category') ?? 'All',
  )
  const [timeframe, setTimeframe] =
    useState<(typeof chartTimeframes)[number]>('1W')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return assetCategories.filter((cat) => {
      const catMatch = category === 'All' || cat.name === category
      const textMatch =
        !q ||
        cat.name.toLowerCase().includes(q) ||
        cat.summary.toLowerCase().includes(q)
      return catMatch && textMatch
    })
  }, [query, category])

  return (
    <div className="flex w-full flex-col">
      {/* Investment Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-surface via-surface-low to-panel px-page py-10 md:px-page-desktop">
        <div className="pointer-events-none absolute -top-36 left-1/4 h-72 w-[32rem] -translate-x-1/2 rounded-full bg-electric-blue/10 blur-3xl" />
        <div className="pointer-events-none absolute -top-20 right-1/4 h-72 w-[32rem] rounded-full bg-brand-violet/10 blur-3xl" />
        <div className="relative z-10 mx-auto flex max-w-7xl flex-col items-center text-center">
          {isMarkets ? (
            <div className="inline-flex items-center gap-2 rounded-full bg-surface-high/70 px-3.5 py-1.5">
              <span className="h-2 w-2 rounded-full bg-primary-container" />
              <span className="label-micro font-semibold text-primary">
                Market discovery
              </span>
            </div>
          ) : null}
          <h1 className="mt-4 max-w-4xl text-4xl font-bold tracking-tight text-on-surface md:text-5xl md:leading-[56px]">
            Explore Global Markets. <br />
            <span className="bg-gradient-to-r from-primary via-primary-container to-secondary bg-clip-text text-transparent">
              Invest with Institutional Confidence.
            </span>
          </h1>
          <p className="mt-4 max-w-2xl text-base text-on-surface-variant md:text-lg">
            {isMarkets
              ? 'Discover asset classes, filter the market catalogue, and review the pending live quote-feed state.'
              : 'Open a GTH brokerage account, review asset-class readiness, and continue into your customer workspace.'}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-4">
            <Link to={routes.register}>
              <Button>Get Started</Button>
            </Link>
            <Link to={routes.login} state={{ from: routes.demo.root }}>
              <Button variant="secondary">Explore Demo Workspace</Button>
            </Link>
          </div>

          {/* Hero Visualizer HUD */}
          <div className="mt-10 grid w-full grid-cols-1 gap-6 bg-surface-lowest/45 p-4 text-left lg:grid-cols-12">
            {isMarkets ? (
              <div className="flex flex-col justify-between bg-surface-low/70 p-4 lg:col-span-5">
                <div>
                  <span className="label-micro text-on-surface-variant">
                    {isMarkets ? 'Market feed status' : 'Live Portfolio Status'}
                  </span>
                  <p className="mt-1 text-xl font-bold text-on-surface">
                    {isMarkets
                      ? 'Live market data feed activation pending'
                      : 'Live account metrics are not displayed here'}
                  </p>
                </div>
                <div className="flex justify-center py-4">
                  <AllocationRingSvg />
                </div>
                <p className="text-xs text-on-surface-variant">
                  Live balances and returns are never fabricated prior to
                  backend verification.
                </p>
              </div>
            ) : null}
            <div
              className={`flex flex-col justify-between bg-surface-low/70 p-4 ${isMarkets ? 'lg:col-span-7' : 'lg:col-span-12'}`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-lg font-bold text-on-surface">
                    {isMarkets
                      ? 'Market feed readiness'
                      : 'Asset-class readiness'}
                  </h2>
                  <p className="label-micro text-on-surface-variant">
                    {isMarkets
                      ? 'Live quote feed pending'
                      : 'Workspace preparation overview'}
                  </p>
                </div>
                <div className="flex gap-1 rounded-lg bg-surface-mid p-1">
                  {chartTimeframes.map((tf) => (
                    <button
                      key={tf}
                      type="button"
                      onClick={() => setTimeframe(tf)}
                      className={`rounded px-2.5 py-1 font-label text-xs ${
                        timeframe === tf
                          ? 'bg-primary-container font-bold text-on-primary-container'
                          : 'text-on-surface-variant'
                      }`}
                    >
                      {tf}
                    </button>
                  ))}
                </div>
              </div>
              <GlowTrajectorySvg timeframe={timeframe} />
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                {['Equities Feed', 'Crypto Feed', 'FX / Commodities'].map(
                  (feed) => (
                    <div key={feed} className="rounded-lg bg-surface-mid p-2">
                      <p className="label-micro text-on-surface-variant">
                        {feed}
                      </p>
                      <p className="mt-1 text-xs font-semibold text-warning">
                        {isMarkets
                          ? 'Live quote feed pending'
                          : 'Available in workspace'}
                      </p>
                    </div>
                  ),
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Asset Discovery & Filters */}
      <section className="w-full bg-surface-lowest px-page py-10 md:px-page-desktop">
        <div className="mx-auto flex max-w-7xl flex-col gap-6">
          <SearchFilterBar
            query={query}
            onQueryChange={setQuery}
            placeholder="Search asset classes (Stocks, Crypto, Real estate, Forex, Indices, Commodities)…"
            categories={filterCategories}
            activeCategory={category}
            onCategoryChange={setCategory}
          />
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((cat) => {
              const Icon = cat.icon
              return (
                <div
                  key={cat.name}
                  className="flex flex-col justify-between rounded-2xl border border-white/5 bg-surface-low p-6 shadow-float transition-colors hover:bg-surface-mid"
                  style={{
                    borderColor: `color-mix(in srgb, ${assetCategoryColors[cat.name]} 24%, transparent)`,
                  }}
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div
                        className="flex h-12 w-12 items-center justify-center rounded-xl"
                        style={{
                          color: assetCategoryColors[cat.name],
                          backgroundColor: `color-mix(in srgb, ${assetCategoryColors[cat.name]} 16%, var(--color-surface-high))`,
                        }}
                      >
                        <Icon size={24} />
                      </div>
                      <span className="rounded-full bg-surface-highest px-2.5 py-1 label-micro text-on-surface">
                        Risk: {cat.risk}
                      </span>
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-on-surface">
                        {cat.name}
                      </h3>
                      <p className="mt-2 text-sm text-on-surface-variant">
                        {cat.summary}
                      </p>
                    </div>
                    <div className="rounded-lg bg-surface-lowest p-2 text-xs text-on-surface-variant">
                      Live quote feed:{' '}
                      <span className="text-warning">
                        Pending client API activation
                      </span>
                    </div>
                  </div>
                  <Link to={routes.login} className="mt-6">
                    <Button variant="secondary" className="w-full">
                      Open in Workspace <ArrowRight size={15} />
                    </Button>
                  </Link>
                </div>
              )
            })}
          </div>
        </div>
      </section>
      {isMarkets ? (
        <section className="w-full bg-gradient-to-br from-surface via-panel to-surface-lowest px-page py-10 md:px-page-desktop">
          <div className="mx-auto max-w-7xl">
            <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="label-micro text-primary">Market data</p>
                <h2 className="text-2xl font-bold text-on-surface">
                  Market discovery preview
                </h2>
              </div>
              <Badge tone="warning">Client API activation pending</Badge>
            </div>
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              {simulatedQuotes.map((quote) => (
                <div
                  key={quote.symbol}
                  className="rounded-2xl bg-surface-low p-5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-semibold text-on-surface">
                        {quote.symbol}
                      </p>
                      <p className="text-xs text-text-muted">{quote.name}</p>
                    </div>
                    <Badge tone="neutral">Simulated Demo</Badge>
                  </div>
                  <p className="mt-5 text-xl font-bold text-on-surface">
                    {quote.priceLabel}
                  </p>
                  <p
                    className={
                      quote.changePercent >= 0
                        ? 'mt-1 text-sm text-positive'
                        : 'mt-1 text-sm text-negative'
                    }
                  >
                    {quote.changePercent >= 0 ? '+' : ''}
                    {quote.changePercent.toFixed(2)}% illustrative change
                  </p>
                  <p className="mt-3 text-xs text-text-muted">
                    No live quote is being displayed.
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </div>
  )
}

export function HowItWorksPage() {
  const [flow, setFlow] = useState<'customer' | 'admin'>('customer')
  const customerSteps = [
    [
      '01',
      'Open your GTH account',
      'Complete account onboarding and enter the brokerage workspace.',
    ],
    [
      '02',
      'Practice separately',
      'Explore clearly labelled simulated balances and sample markets in the isolated Demo workspace.',
    ],
    [
      '03',
      'Discover and fund',
      'Review market categories, use configured manual EFT workflows, and follow the live market-data activation status.',
    ],
  ]
  const adminSteps = [
    [
      '01',
      'Review the platform',
      'Use the GTH operations workspace to inspect account, support, and service readiness.',
    ],
    [
      '02',
      'Manage customer requests',
      'Review authorised customer and manual EFT workflows with role-protected controls.',
    ],
    [
      '03',
      'Monitor readiness',
      'Track the live market-data feed as the remaining client API activation milestone.',
    ],
  ]
  const steps = flow === 'customer' ? customerSteps : adminSteps

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-10 px-page py-10 md:px-page-desktop">
      <div>
        <p className="label-micro text-primary">How it works</p>
        <h1 className="mt-2 text-4xl font-bold text-on-surface">
          From onboarding to portfolio oversight
        </h1>
        <p className="mt-4 max-w-2xl text-base text-on-surface-variant">
          GTH brings customer onboarding, account access, market discovery, and
          support into the brokerage's own digital platform.
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2 border-b border-white/8 pb-4">
        <span className="mr-2 text-sm font-semibold text-on-surface">
          Flow preview
        </span>
        {(['customer', 'admin'] as const).map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => setFlow(option)}
            aria-pressed={flow === option}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${flow === option ? 'bg-primary-container text-on-primary-container' : 'bg-surface-low text-on-surface-variant hover:text-on-surface'}`}
          >
            {option === 'customer' ? 'Customer Flow' : 'Admin Flow'}
          </button>
        ))}
      </div>
      <div className="relative grid gap-4 md:grid-cols-3">
        <div className="pointer-events-none absolute left-[16.6%] right-[16.6%] top-9 hidden h-px bg-primary/30 md:block" />
        {steps.map(([num, title, body]) => (
          <div key={num} className="relative bg-surface-low/70 p-6">
            <div className="relative z-10 flex h-8 w-8 items-center justify-center rounded-full bg-primary-container font-label text-xs font-bold text-on-primary-container">
              {num}
            </div>
            <h2 className="mt-5 text-lg font-bold">{title}</h2>
            <p className="mt-2 text-sm text-on-surface-variant">{body}</p>
          </div>
        ))}
      </div>
      <div className="flex flex-col items-start justify-between gap-4 bg-surface-low/70 p-5 sm:flex-row sm:items-center">
        <div>
          <p className="font-semibold text-on-surface">
            Ready to continue with GTH?
          </p>
          <p className="mt-1 text-sm text-on-surface-variant">
            Open an account or explore the isolated practice workspace.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link to={routes.register}>
            <Button>Get Started</Button>
          </Link>
          <ExploreDemoLink />
        </div>
      </div>
    </div>
  )
}

export function LearnPage() {
  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6 px-page py-10 md:px-page-desktop">
      <div>
        <Badge tone="warning">Coming Soon</Badge>
        <h1 className="mt-2 text-4xl font-bold text-on-surface">
          Investment Education Hub
        </h1>
        <p className="mt-4 max-w-2xl text-base text-on-surface-variant">
          Core concepts for new and experienced investors. Educational material
          is not financial advice.
        </p>
      </div>
      <div className="bg-surface-low/70 p-8">
        <p className="text-sm text-on-surface-variant">
          Learning materials are being prepared and are not currently presented
          as complete financial guidance.
        </p>
      </div>
    </div>
  )
}

export function AboutPage() {
  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-8 px-page py-10 md:px-page-desktop">
      <p className="label-micro text-primary">About Global Trade Hyperliquid</p>
      <h1 className="text-4xl font-bold text-on-surface">
        Built for clarity across global markets.
      </h1>
      <p className="text-base text-on-surface-variant">
        Global Trade Hyperliquid (GTH) operates from Sandton, Johannesburg,
        South Africa with fully remote operations. GTH brings customer
        onboarding, account access, market discovery, support, and configured
        brokerage workflows into one brokerage-owned digital platform.
      </p>
      <div className="grid gap-3 bg-surface-low/60 p-4 text-sm text-on-surface-variant sm:grid-cols-3">
        <div>
          <p className="label-micro text-primary">Operations</p>
          <p className="mt-1">Sandton, Johannesburg · Fully remote · UTC+2</p>
        </div>
        <div>
          <p className="label-micro text-primary">Support</p>
          <a
            className="mt-1 inline-block hover:text-primary"
            href="mailto:support@globaltradehyperliquid.com"
          >
            support@globaltradehyperliquid.com
          </a>
        </div>
        <div>
          <p className="label-micro text-primary">Platform principle</p>
          <p className="mt-1">Clear separation of Live and Demo contexts.</p>
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="bg-surface-low/70 p-6">
          <p className="label-micro text-primary">Active at handover</p>
          <h2 className="mt-2 text-lg font-bold text-on-surface">
            GTH brokerage workspace
          </h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-on-surface-variant">
            <li>Customer account onboarding and authenticated access.</li>
            <li>
              Market discovery, Demo practice, support, and configured manual
              EFT workflows.
            </li>
            <li>Role-protected operational and customer workflows.</li>
          </ul>
        </div>
        <div className="bg-surface-low/70 p-6">
          <p className="label-micro text-warning">Pending activation</p>
          <h2 className="mt-2 text-lg font-bold text-on-surface">
            Live market-data feed
          </h2>
          <p className="mt-3 text-sm text-on-surface-variant">
            Live quotes and market charts require the client API purchase and
            activation. Demo visuals remain clearly labelled as simulated.
          </p>
        </div>
      </div>
      <div className="bg-surface-low/70 p-6">
        <h2 className="text-lg font-bold text-on-surface">
          Live and Demo isolation
        </h2>
        <p className="mt-2 text-sm text-on-surface-variant">
          Practice balances, sample markets, and Demo activity are simulated and
          strictly isolated from Live account state. GTH does not present
          simulated performance as a live result or guaranteed return.
        </p>
      </div>
      <div className="flex flex-wrap gap-3">
        <Link to={routes.howItWorks}>
          <Button variant="secondary">How It Works</Button>
        </Link>
        <Link to={routes.invest}>
          <Button variant="secondary">Explore Investments</Button>
        </Link>
        <Link to={routes.register}>
          <Button>Open an Account</Button>
        </Link>
      </div>
    </div>
  )
}

export function ContactPage() {
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [sent, setSent] = useState(false)
  const [copied, setCopied] = useState(false)

  async function copySupportEmail() {
    await navigator.clipboard?.writeText('support@globaltradehyperliquid.com')
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1800)
  }

  async function submit(event: FormEvent) {
    event.preventDefault()
    setError(null)
    setSent(false)
    const trimmedEmail = email.trim()
    const trimmedMessage = message.trim()
    if (!/^\S+@\S+\.\S+$/.test(trimmedEmail)) {
      setError('Enter a valid email address.')
      return
    }
    if (trimmedMessage.length < 5) {
      setError('Enter a message of at least 5 characters.')
      return
    }
    if (trimmedMessage.length > MAX_SUPPORT_MESSAGE_LENGTH) {
      setError(
        `Message must be ${MAX_SUPPORT_MESSAGE_LENGTH.toLocaleString()} characters or fewer.`,
      )
      return
    }
    const client = getSupabaseClient()
    if (!client) {
      setError(
        'Enquiry service is temporarily unavailable. Please email support@globaltradehyperliquid.com.',
      )
      return
    }
    setPending(true)
    const { error: insertError } = await client.from('support_tickets').insert({
      email: trimmedEmail,
      message: trimmedMessage,
    })
    if (insertError) {
      setError('Enquiry could not be sent. Please try again later.')
    } else {
      setSent(true)
      setEmail('')
      setMessage('')
    }
    setPending(false)
  }

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6 px-page py-10 md:px-page-desktop">
      <div>
        <p className="label-micro text-primary">Contact</p>
        <h1 className="mt-2 text-4xl font-bold text-on-surface">Contact GTH</h1>
        <p className="mt-2 text-sm text-on-surface-variant">
          Email: support@globaltradehyperliquid.com · Sandton, Johannesburg,
          South Africa (Fully remote operations).
        </p>
      </div>
      <div className="bg-surface-low/70 p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-white/8 pb-4">
          <div>
            <p className="label-micro text-primary">Direct support</p>
            <a
              className="mt-1 inline-block text-sm font-semibold text-on-surface hover:text-primary"
              href="mailto:support@globaltradehyperliquid.com"
            >
              support@globaltradehyperliquid.com
            </a>
            <p className="mt-1 text-xs text-text-muted">
              We aim to respond within one business day.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void copySupportEmail()}
            className="inline-flex items-center gap-2 rounded-md border border-white/10 px-3 py-2 text-xs font-semibold text-on-surface-variant hover:text-on-surface"
          >
            {copied ? <Check size={14} /> : <Copy size={14} />}
            {copied ? 'Copied' : 'Copy email'}
          </button>
        </div>
        <form className="flex flex-col gap-4" onSubmit={submit}>
          <TextField
            label="Your email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <label
            className="flex flex-col gap-1 text-left"
            htmlFor="enquiry-message"
          >
            <span className="font-label text-sm font-semibold text-on-surface">
              Enquiry
            </span>
            <textarea
              id="enquiry-message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              maxLength={MAX_SUPPORT_MESSAGE_LENGTH}
              required
              rows={6}
              className="min-h-32 w-full resize-y rounded-md border border-white/12 bg-panel px-3 py-2 text-on-surface outline-none transition-colors focus:border-primary-container focus:ring-1 focus:ring-primary-container"
            />
          </label>
          <p
            className="-mt-3 text-right text-xs text-text-muted"
            aria-live="polite"
          >
            {message.length.toLocaleString()} /{' '}
            {MAX_SUPPORT_MESSAGE_LENGTH.toLocaleString()}
          </p>
          {error ? (
            <p className="text-sm text-negative" role="alert">
              {error}
            </p>
          ) : null}
          {sent ? (
            <p className="text-sm text-positive" role="status">
              Thanks — your enquiry has been sent to the GTH support desk.
            </p>
          ) : null}
          <Button type="submit" className="w-fit" disabled={pending}>
            {pending ? 'Sending...' : 'Send enquiry'}
          </Button>
        </form>
      </div>
    </div>
  )
}
