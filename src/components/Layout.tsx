import { useEffect, useState, type ReactNode } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import {
  ArrowRight,
  Clock,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  ShieldCheck,
  UtensilsCrossed,
  X,
} from 'lucide-react'
import { useSiteSettings } from '../context/siteSettingsStore'
import {
  formatInstagramHandle,
  normalizeExternalUrl,
  normalizeWhatsAppUrl,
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
  const { settings, pages } = useSiteSettings()

  const instagramHref = normalizeExternalUrl(settings.instagram_url)
  const instagramHandle = formatInstagramHandle(settings.instagram_url)
  const whatsappHref = normalizeWhatsAppUrl(settings.whatsapp_url)

  const navCustomPages = pages.filter((p) => p.is_published && p.show_in_nav)
  const footerCustomPages = pages.filter(
    (p) => p.is_published && p.show_in_footer
  )

  const showAnnouncement =
    settings.announcement_enabled && Boolean(settings.announcement_text.trim())
  const announcementLink = settings.announcement_link.trim()
  const announcementIsInternal = announcementLink.startsWith('/')

  // Scroll to top on pathname change
  useEffect(() => {
    if (!location.hash) {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
    }
  }, [location.pathname, location.hash])

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `relative px-3 py-2 text-sm font-medium transition-colors rounded-lg whitespace-nowrap ${
      isActive
        ? 'text-qisir-primary bg-[#259B8A]/8'
        : 'text-[#1A2622]/80 hover:text-[#1A2622] hover:bg-[#1A2622]/4'
    }`

  return (
    <div className="bg-qisir-surface flex min-h-screen flex-col text-[#1A2622]">
      <a
        href="#hoofdinhoud"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-xl focus:bg-[#259B8A] focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-white focus:shadow-lg"
      >
        Direct naar hoofdinhoud
      </a>

      {/* Optional CMS Top Announcement Banner */}
      {showAnnouncement && (
        <div
          role="region"
          aria-label="Aankondiging"
          className="bg-qisir-gradient px-4 py-2.5 text-center text-xs font-medium text-white sm:text-sm"
        >
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-3 gap-y-1">
            <span>{settings.announcement_text}</span>
            {announcementLink &&
              (announcementIsInternal ? (
                <Link
                  to={announcementLink}
                  className="inline-flex items-center gap-1 rounded-full bg-white/20 px-3 py-0.5 text-xs font-semibold text-white transition-colors hover:bg-white/30"
                >
                  <span>
                    {settings.announcement_link_label.trim() || 'Meer info'}
                  </span>
                  <ArrowRight className="h-3 w-3" aria-hidden="true" />
                </Link>
              ) : (
                <a
                  href={normalizeExternalUrl(announcementLink)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-full bg-white/20 px-3 py-0.5 text-xs font-semibold text-white transition-colors hover:bg-white/30"
                >
                  <span>
                    {settings.announcement_link_label.trim() || 'Meer info'}
                  </span>
                  <ArrowRight className="h-3 w-3" aria-hidden="true" />
                </a>
              ))}
          </div>
        </div>
      )}

      {/* Sticky Header */}
      <header className="sticky top-0 z-40 border-b border-[#E6E2D6]/85 bg-[#FAF9F5]/92 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
          <Link
            to="/"
            id="nav-logo-link"
            className="rounded-xl py-0.5 focus-visible:outline-offset-4"
            aria-label={`${settings.site_name} — naar homepagina`}
          >
            <QisirLogo variant="header" />
          </Link>

          {/* Desktop Navigation */}
          <nav
            aria-label="Hoofdnavigatie"
            className="hidden items-center gap-1 md:flex"
          >
            <NavLink to="/" end className={navLinkClass} id="nav-home-link">
              Home
            </NavLink>
            <NavLink to="/menu" className={navLinkClass} id="nav-menu-link">
              Menukaart
            </NavLink>
            {navCustomPages.map((page) => (
              <NavLink
                key={page.id}
                to={`/${page.slug}`}
                className={navLinkClass}
              >
                {page.title}
              </NavLink>
            ))}
            <NavLink to="/contact" className={navLinkClass} id="nav-contact-link">
              Contact
            </NavLink>

            {instagramHref && (
              <a
                href={instagramHref}
                target="_blank"
                rel="noopener noreferrer"
                id="nav-instagram-link"
                aria-label={`Instagram ${instagramHandle}`}
                className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-sm font-medium text-[#1A2622]/80 transition-colors hover:bg-[#1A2622]/4 hover:text-[#1A2622]"
              >
                <InstagramIcon className="text-qisir-primary h-4 w-4" />
                <span className="hidden lg:inline">{instagramHandle}</span>
              </a>
            )}

            <div className="ml-1.5 h-5 w-px bg-[#E6E2D6]" aria-hidden="true" />

            <Link
              to="/menu"
              id="nav-cta-menu"
              className="btn-qisir-primary ml-1.5 inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold whitespace-nowrap"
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
                      ? 'text-qisir-primary bg-[#259B8A]/10'
                      : 'text-[#1A2622] hover:bg-white'
                  }`
                }
              >
                Home
              </NavLink>
              <NavLink
                to="/menu"
                className={({ isActive }) =>
                  `flex min-h-[48px] items-center rounded-xl px-4 text-base font-medium transition-colors ${
                    isActive
                      ? 'text-qisir-primary bg-[#259B8A]/10'
                      : 'text-[#1A2622] hover:bg-white'
                  }`
                }
              >
                Menukaart
              </NavLink>
              {navCustomPages.map((page) => (
                <NavLink
                  key={page.id}
                  to={`/${page.slug}`}
                  className={({ isActive }) =>
                    `flex min-h-[48px] items-center rounded-xl px-4 text-base font-medium transition-colors ${
                      isActive
                        ? 'text-qisir-primary bg-[#259B8A]/10'
                        : 'text-[#1A2622] hover:bg-white'
                    }`
                  }
                >
                  {page.title}
                </NavLink>
              ))}
              <NavLink
                to="/contact"
                className={({ isActive }) =>
                  `flex min-h-[48px] items-center rounded-xl px-4 text-base font-medium transition-colors ${
                    isActive
                      ? 'text-qisir-primary bg-[#259B8A]/10'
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
                  <InstagramIcon className="text-qisir-primary h-4 w-4" />
                  <span>Instagram {instagramHandle}</span>
                </a>
              )}
              <NavLink
                to="/admin"
                className={({ isActive }) =>
                  `flex min-h-[48px] items-center gap-2.5 rounded-xl px-4 text-sm font-medium transition-colors ${
                    isActive
                      ? 'text-qisir-primary bg-[#259B8A]/10'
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

      {/* Dynamic Footer (zonder openbaar e-mailadres tegen spam) */}
      <footer className="mt-16 border-t border-[#E6E2D6] bg-white">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid gap-10 md:grid-cols-12">
            {/* Brand & Contact Details */}
            <div className="md:col-span-4">
              <Link
                to="/"
                className="inline-block"
                aria-label={settings.site_name}
              >
                <QisirLogo variant="footer" />
              </Link>
              {(settings.footer_text.trim() || settings.tagline.trim()) && (
                <p className="mt-4 max-w-sm whitespace-pre-line text-sm leading-relaxed text-[#51635C]">
                  {settings.footer_text.trim() ||
                    `${settings.tagline} · ${settings.hero_badge}`}
                </p>
              )}

              <div className="mt-5 space-y-2.5 text-sm text-[#51635C]">
                {settings.address.trim() && (
                  <div className="flex items-start gap-2.5">
                    <MapPin
                      className="text-qisir-primary mt-0.5 h-4 w-4 shrink-0"
                      aria-hidden="true"
                    />
                    <span className="whitespace-pre-line">{settings.address}</span>
                  </div>
                )}

                {settings.phone.trim() && (
                  <a
                    href={`tel:${settings.phone.replace(/[^+\d]/g, '')}`}
                    className="flex items-center gap-2.5 text-[#1A2622] transition-opacity hover:opacity-80"
                  >
                    <Phone
                      className="text-qisir-primary h-4 w-4 shrink-0"
                      aria-hidden="true"
                    />
                    <span>{settings.phone}</span>
                  </a>
                )}

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {instagramHref && (
                    <a
                      href={instagramHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-full border border-[#E6E2D6] bg-[#FAF9F5] px-4 py-2 text-sm font-semibold text-[#1A2622] transition-colors hover:border-[#259B8A]"
                    >
                      <InstagramIcon className="text-qisir-primary h-4 w-4" />
                      <span>{instagramHandle}</span>
                    </a>
                  )}

                  {whatsappHref && (
                    <a
                      href={whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-full border border-[#E6E2D6] bg-[#FAF9F5] px-4 py-2 text-sm font-semibold text-[#1A2622] transition-colors hover:border-[#259B8A]"
                    >
                      <MessageCircle
                        className="text-qisir-primary h-4 w-4"
                        aria-hidden="true"
                      />
                      <span>WhatsApp</span>
                    </a>
                  )}
                </div>
              </div>
            </div>

            {/* Opening Hours */}
            <div className="md:col-span-5">
              <h2 className="flex items-center gap-2 font-display text-sm font-semibold tracking-wider text-[#1A2622] uppercase">
                <Clock
                  className="text-qisir-primary h-4 w-4"
                  aria-hidden="true"
                />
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

            {/* Navigation + Custom Footer Pages */}
            <div className="md:col-span-3">
              <h2 className="font-display text-sm font-semibold tracking-wider text-[#1A2622] uppercase">
                Navigatie
              </h2>
              <ul className="mt-4 space-y-2.5 text-sm text-[#51635C]">
                <li>
                  <Link
                    to="/"
                    className="transition-colors hover:text-[#1A2622]"
                  >
                    Home
                  </Link>
                </li>
                <li>
                  <Link
                    to="/menu"
                    className="transition-colors hover:text-[#1A2622]"
                  >
                    Menukaart
                  </Link>
                </li>
                {footerCustomPages.map((page) => (
                  <li key={page.id}>
                    <Link
                      to={`/${page.slug}`}
                      className="transition-colors hover:text-[#1A2622]"
                    >
                      {page.title}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link
                    to="/contact"
                    id="footer-contact-link"
                    className="transition-colors hover:text-[#1A2622]"
                  >
                    Contact &amp; Catering
                  </Link>
                </li>
                <li>
                  <Link
                    to="/admin"
                    id="footer-admin-link"
                    className="inline-flex items-center gap-1.5 transition-colors hover:text-[#1A2622]"
                  >
                    <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Beheer (Admin)</span>
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-[#EFECE2] pt-6 text-xs text-[#51635C] sm:flex-row sm:items-center">
            <p>
              © {CURRENT_YEAR} {settings.site_name}. Alle rechten voorbehouden.
            </p>
            <p className="flex items-center gap-2">
              <span
                className="bg-qisir-gradient h-2 w-2 rounded-full"
                aria-hidden="true"
              />
              <span>{settings.hero_badge || '100% Halal & Dagvers'}</span>
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
