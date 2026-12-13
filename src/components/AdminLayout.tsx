import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ExternalLink } from 'lucide-react'
import { useSiteSettings } from '../context/siteSettingsStore'
import { QisirLogo } from './QisirLogo'

interface AdminLayoutProps {
  children: ReactNode
}

/**
 * Dedicated clean layout for `/admin` so the admin dashboard always renders
 * with its own distraction-free topbar, regardless of `is_coming_soon`.
 */
export function AdminLayout({ children }: AdminLayoutProps) {
  const { settings } = useSiteSettings()

  return (
    <div className="bg-qisir-surface flex min-h-screen flex-col text-[#1A2622]">
      <header className="sticky top-0 z-40 border-b border-[#E6E2D6]/90 bg-[#FAF9F5]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <Link
              to="/admin"
              className="rounded-xl py-0.5"
              aria-label={`${settings.site_name} Beheer`}
            >
              <QisirLogo variant="header" />
            </Link>
            <span
              className={`hidden items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold sm:inline-flex ${
                settings.is_coming_soon
                  ? 'bg-[#BFC849]/25 text-[#51635C]'
                  : 'bg-[#259B8A]/12 text-[#1C7C6E]'
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  settings.is_coming_soon ? 'bg-[#9DA731]' : 'bg-[#259B8A]'
                }`}
                aria-hidden="true"
              />
              <span>
                {settings.is_coming_soon
                  ? 'Tijdelijke startpagina actief'
                  : 'Volledige website live'}
              </span>
            </span>
          </div>

          <nav
            aria-label="Snelle voorvertoning pagina's"
            className="flex items-center gap-1.5 text-xs font-semibold sm:text-sm"
          >
            <Link
              to="/"
              className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-[#E6E2D6] bg-white px-3 py-1.5 text-[#1A2622] transition-colors hover:border-[#259B8A]"
            >
              <span>Start</span>
              <ExternalLink className="h-3.5 w-3.5 opacity-60" aria-hidden="true" />
            </Link>
            <Link
              to="/menu"
              className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-[#E6E2D6] bg-white px-3 py-1.5 text-[#1A2622] transition-colors hover:border-[#259B8A]"
            >
              <span>Menu</span>
              <ExternalLink className="h-3.5 w-3.5 opacity-60" aria-hidden="true" />
            </Link>
            <Link
              to="/contact"
              className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-[#E6E2D6] bg-white px-3 py-1.5 text-[#1A2622] transition-colors hover:border-[#259B8A]"
            >
              <span>Contact</span>
              <ExternalLink className="h-3.5 w-3.5 opacity-60" aria-hidden="true" />
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1">{children}</main>
    </div>
  )
}
