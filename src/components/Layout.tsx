import { useEffect, useState, type ReactNode } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import {
  Clock,
  MapPin,
  Menu,
  Phone,
  ShieldCheck,
  UtensilsCrossed,
  X,
} from 'lucide-react'
import { useSiteSettings } from '../context/siteSettingsStore'
import {
  formatInstagramHandle,
  normalizeExternalUrl,
} from '../types/siteSettings'
import { InstagramIcon } from './InstagramIcon'
import { QisirLogo } from './QisirLogo'

interface LayoutProps {
  children: ReactNode
}

const CURRENT_YEAR = new Date().getFullYear()

export function Layout({ children }: LayoutProps) {
  const [openMenuPath, setOpenMenuPath] = useState<string | null>(null)
  const location = useLocation()
  const mobileMenuOpen = openMenuPath === location.pathname
  const { settings } = useSiteSettings()

  const instagramHref = normalizeExternalUrl(settings.instagram_url)
  const instagramHandle = formatInstagramHandle(settings.instagram_url)

  // Scroll to top on pathname change
  useEffect(() => {
    if (!location.hash) {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
    }
  }, [location.pathname, location.hash])

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `relative px-3 py-2 text-sm font-medium transition-colors rounded-lg ${
      isActive
        ? 'text-[#259B8A] bg-[#259B8A]/8'
        : 'text-[#1A2622]/80 hover:text-[#1A2622] hover:bg-[#1A2622]/4'
    }`

  return (
    <div className="bg-qisir-surface flex min-h-screen flex-col text-[#1A2622]">
      {/* Skip to main content link for keyboard/screen-reader accessibility */}
      <a
        href="#hoofdinhoud"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-xl focus:bg-[#259B8A] focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-white focus:shadow-lg"
      >
        Direct naar hoofdinhoud
      </a>

      {/* Sticky Header */}
      <header className="sticky top-0 z-40 border-b border-[#E6E2D6]/85 bg-[#FAF9F5]/92 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
          <Link
            to="/"
            id="nav-logo-link"
            className="rounded-xl py-0.5 focus-visible:outline-offset-4"
            aria-label="QISIR Amsterdam — naar homepagina"
          >
            <QisirLogo variant="header" />
          </Link>

          {/* Desktop Navigation */}
          <nav
            aria-label="Hoofdnavigatie"
            className="hidden items-center gap-1.5 md:flex"
          >
            <NavLink to="/" end className={navLinkClass} id="nav-home-link">
              Home
            </NavLink>
            <NavLink to="/menu" className={navLinkClass} id="nav-menu-link">
              Menukaart
            </NavLink>
            <NavLink to="/contact" className={navLinkClass} id="nav-contact-link">
              Contact
            </NavLink>
            {instagramHref && (
              <a
                href={instagramHref}
                target="_blank"
                rel="noopener noreferrer"
                id="nav-instagram-link"
                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-[#1A2622]/80 transition-colors hover:bg-[#1A2622]/4 hover:text-[#1A2622]"
              >
                <InstagramIcon className="h-4 w-4 text-[#259B8A]" />
                <span>{instagramHandle}</span>
              </a>
            )}

            <div className="ml-2 h-5 w-px bg-[#E6E2D6]" aria-hidden="true" />

            <Link
              to="/menu"
              id="nav-cta-menu"
              className="btn-qisir-primary ml-2 inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold"
            >
              <UtensilsCrossed className="h-4 w-4" aria-hidden="true" />
              <span>Bekijk menu</span>
            </Link>
          </nav>

          {/* Mobile Menu Button */}
          <button
            type="button"
            id="mobile-menu-toggle"
            onClick={() =>
              setOpenMenuPath((prev) =>
                prev === location.pathname ? null : location.pathname
              )
            }
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileMenuOpen ? 'Sluit navigatiemenu' : 'Open navigatiemenu'}
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#E6E2D6] bg-white text-[#1A2622] transition-colors hover:border-[#259B8A]/40 md:hidden"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>

        {/* Mobile Navigation Panel */}
        {mobileMenuOpen && (
          <nav
            id="mobile-nav-drawer"
            aria-label="Mobiele navigatie"
            className="border-t border-[#E6E2D6] bg-[#FAF9F5] px-4 pt-3 pb-5 shadow-lg md:hidden"
          >
            <div className="flex flex-col gap-1.5">
              <NavLink
                to="/"
                end
                className={({ isActive }) =>
                  `flex min-h-[48px] items-center rounded-xl px-4 text-base font-medium transition-colors ${
                    isActive
                      ? 'bg-[#259B8A]/10 text-[#259B8A]'
                      : 'text-[#1A2622] hover:bg-white'
                  }`
                }
              >
                Home &amp; Over QISIR
              </NavLink>
              <NavLink
                to="/menu"
                className={({ isActive }) =>
                  `flex min-h-[48px] items-center rounded-xl px-4 text-base font-medium transition-colors ${
                    isActive
                      ? 'bg-[#259B8A]/10 text-[#259B8A]'
                      : 'text-[#1A2622] hover:bg-white'
                  }`
                }
              >
                Menukaart
              </NavLink>
              <NavLink
                to="/contact"
                className={({ isActive }) =>
                  `flex min-h-[48px] items-center rounded-xl px-4 text-base font-medium transition-colors ${
                    isActive
                      ? 'bg-[#259B8A]/10 text-[#259B8A]'
                      : 'text-[#1A2622] hover:bg-white'
                  }`
                }
              >
                Contact
              </NavLink>
              {instagramHref && (
                <a
                  href={instagramHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-[48px] items-center gap-2.5 rounded-xl px-4 text-base font-medium text-[#1A2622] hover:bg-white"
                >
                  <InstagramIcon className="h-4 w-4 text-[#259B8A]" />
                  <span>Instagram {instagramHandle}</span>
                </a>
              )}
              <NavLink
                to="/admin"
                className={({ isActive }) =>
                  `flex min-h-[48px] items-center gap-2.5 rounded-xl px-4 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#259B8A]/10 text-[#259B8A]'
                      : 'text-[#51635C] hover:bg-white'
                  }`
                }
              >
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                <span>Beheerdersomgeving</span>
              </NavLink>
            </div>
          </nav>
        )}
      </header>

      {/* Main Page Content */}
      <main id="hoofdinhoud" className="flex-1">
        {children}
      </main>

      {/* Dynamic Footer driven by site_settings */}
      <footer className="mt-16 border-t border-[#E6E2D6] bg-white">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid gap-10 md:grid-cols-12">
            {/* Brand & Contact Details */}
            <div className="md:col-span-4">
              <Link to="/" className="inline-block" aria-label="QISIR Amsterdam">
                <QisirLogo variant="footer" />
              </Link>
              <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#51635C]">
                Delicious fresh salads · {settings.hero_badge || '100% Halal & Dagvers'}.
              </p>

              <div className="mt-5 space-y-2.5 text-sm text-[#51635C]">
                {settings.address.trim() && (
                  <div className="flex items-start gap-2.5">
                    <MapPin
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#259B8A]"
                      aria-hidden="true"
                    />
                    <span className="whitespace-pre-line">{settings.address}</span>
                  </div>
                )}

                {settings.phone.trim() && (
                  <a
                    href={`tel:${settings.phone.replace(/[^+\d]/g, '')}`}
                    className="flex items-center gap-2.5 text-[#1A2622] transition-colors hover:text-[#259B8A]"
                  >
                    <Phone
                      className="h-4 w-4 shrink-0 text-[#259B8A]"
                      aria-hidden="true"
                    />
                    <span>{settings.phone}</span>
                  </a>
                )}

                {instagramHref && (
                  <a
                    href={instagramHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-flex items-center gap-2 rounded-full border border-[#259B8A]/25 bg-[#FAF9F5] px-4 py-2 text-sm font-semibold text-[#1A2622] transition-colors hover:border-[#259B8A] hover:text-[#259B8A]"
                  >
                    <InstagramIcon className="h-4 w-4 text-[#259B8A]" />
                    <span>{instagramHandle}</span>
                  </a>
                )}
              </div>
            </div>

            {/* Opening Hours from site_settings */}
            <div className="md:col-span-5">
              <h2 className="flex items-center gap-2 font-display text-sm font-semibold tracking-wider text-[#1A2622] uppercase">
                <Clock className="h-4 w-4 text-[#259B8A]" aria-hidden="true" />
                <span>Openingstijden</span>
              </h2>
              {settings.opening_hours.length > 0 ? (
                <dl className="mt-4 space-y-2 text-sm">
                  {settings.opening_hours.map((row, idx) => (
                    <div
                      key={`${row.day}-${idx}`}
                      className="flex items-baseline justify-between gap-4 border-b border-[#F2EFE6] pb-1.5 last:border-b-0"
                    >
                      <dt className="text-[#51635C]">{row.day}</dt>
                      <dd className="tabular-price shrink-0 text-right font-medium text-[#1A2622]">
                        {row.hours}
                      </dd>
                    </div>
                  ))}
                </dl>
              ) : (
                <p className="mt-4 text-sm text-[#51635C]">
                  Openingstijden volgen binnenkort.
                </p>
              )}
            </div>

            {/* Navigation */}
            <div className="md:col-span-3">
              <h2 className="font-display text-sm font-semibold tracking-wider text-[#1A2622] uppercase">
                Navigatie
              </h2>
              <ul className="mt-4 space-y-2.5 text-sm text-[#51635C]">
                <li>
                  <Link
                    to="/"
                    className="transition-colors hover:text-[#259B8A]"
                  >
                    Home &amp; Over QISIR
                  </Link>
                </li>
                <li>
                  <Link
                    to="/menu"
                    className="transition-colors hover:text-[#259B8A]"
                  >
                    Menukaart
                  </Link>
                </li>
                <li>
                  <Link
                    to="/contact"
                    id="footer-contact-link"
                    className="transition-colors hover:text-[#259B8A]"
                  >
                    Contact &amp; Catering
                  </Link>
                </li>
                <li>
                  <Link
                    to="/admin"
                    id="footer-admin-link"
                    className="inline-flex items-center gap-1.5 transition-colors hover:text-[#259B8A]"
                  >
                    <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Beheer (Admin)</span>
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-[#EFECE2] pt-6 text-xs text-[#51635C] sm:flex-row sm:items-center">
            <p>© {CURRENT_YEAR} QISIR Amsterdam. Alle rechten voorbehouden.</p>
            <p className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-qisir-gradient" aria-hidden="true" />
              <span>{settings.hero_badge || '100% Halal & Dagvers'} · Amsterdam</span>
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
