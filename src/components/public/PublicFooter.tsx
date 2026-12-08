import { Link } from 'react-router-dom'
import { routes } from '../../config/routes'
import { Logo } from '../ui/Logo'

export function PublicFooter() {
  return (
    <footer className="mt-auto border-t border-white/8 bg-surface-lowest">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-page py-10 md:px-page-desktop">
        <div className="grid gap-6 md:grid-cols-4">
          <div className="md:col-span-2">
            <Logo />
            <p className="mt-4 max-w-xl text-sm text-text-muted">
              Global Trade Hyperliquid (GTH) is a real-money investment and
              trading platform with an optional, strictly separated demo trading
              environment.
            </p>
            <p className="mt-2 text-xs text-on-surface-variant">
              Sandton, Johannesburg, South Africa · Fully remote operations ·
              support@globaltradehyperliquid.com
            </p>
          </div>
          <div>
            <p className="label-micro text-primary">Markets &amp; Learning</p>
            <ul className="mt-2 flex flex-col gap-2 text-sm text-on-surface-variant">
              <li>
                <Link to={routes.invest} className="hover:text-on-surface">
                  Investments &amp; Asset Classes
                </Link>
              </li>
              <li>
                <Link to={routes.howItWorks} className="hover:text-on-surface">
                  How It Works
                </Link>
              </li>
              <li>
                <Link to={routes.learn} className="hover:text-on-surface">
                  Digital Learning
                </Link>
              </li>
              <li>
                <Link to={routes.comingSoon} className="hover:text-on-surface">
                  Coming Soon
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <p className="label-micro text-primary">Company &amp; Access</p>
            <ul className="mt-2 flex flex-col gap-2 text-sm text-on-surface-variant">
              <li>
                <Link to={routes.login} className="hover:text-on-surface">
                  Customer Login
                </Link>
              </li>
              <li>
                <Link to={routes.register} className="hover:text-on-surface">
                  Get Started
                </Link>
              </li>
              <li>
                <Link to={routes.about} className="hover:text-on-surface">
                  About Us
                </Link>
              </li>
              <li>
                <Link to={routes.contact} className="hover:text-on-surface">
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="rounded-xl border border-white/8 bg-surface-low p-4 text-xs text-text-muted">
          <p className="font-semibold text-on-surface">
            Investment Risk Disclosure
          </p>
          <p className="mt-1 leading-relaxed">
            Investing and trading in financial instruments involves significant
            risk of capital loss and is not suitable for every investor.
            Illustrative visuals do not represent live market prices or
            guaranteed returns. Demo accounts use fictional funds strictly
            isolated from real-money accounts. Live orders, deposits,
            withdrawals, broker APIs, and identity-document collection are
            disabled until backend and regulatory integrations are completed.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/6 pt-4 text-xs text-text-muted">
          <span>
            © {new Date().getFullYear()} Global Trade Hyperliquid (GTH). All
            rights reserved.
          </span>
          <span className="font-label text-primary">
            www.globaltradehyperliquid.com
          </span>
        </div>
      </div>
    </footer>
  )
}
