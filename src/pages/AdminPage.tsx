import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import type { Session } from '@supabase/supabase-js'
import {
  CheckCircle2,
  ExternalLink,
  FilePlus2,
  FileText,
  Inbox,
  Info,
  Loader2,
  LogOut,
  Palette,
  SlidersHorizontal,
  UtensilsCrossed,
} from 'lucide-react'
import { AdminLogin } from '../components/admin/AdminLogin'
import { BrandSettingsTab } from '../components/admin/BrandSettingsTab'
import { ContactSettingsTab } from '../components/admin/ContactSettingsTab'
import { DishesTab } from '../components/admin/DishesTab'
import { MessagesTab } from '../components/admin/MessagesTab'
import { PagesTab } from '../components/admin/PagesTab'
import { SiteContentTab } from '../components/admin/SiteContentTab'
import { useSiteSettings } from '../context/siteSettingsStore'
import { isSupabaseConfigured, supabase } from '../lib/supabase'

type AdminTab = 'dishes' | 'brand' | 'site' | 'pages' | 'contact' | 'messages'

export function AdminPage() {
  const { settings, loading: settingsLoading } = useSiteSettings()
  const [session, setSession] = useState<Session | null>(null)
  const [authLoading, setAuthLoading] = useState<boolean>(isSupabaseConfigured)
  const [demoMode, setDemoMode] = useState(false)

  const [activeTab, setActiveTab] = useState<AdminTab>('dishes')
  const [toastMessage, setToastMessage] = useState<string | null>(null)
  const [unreadCount, setUnreadCount] = useState<number>(
    isSupabaseConfigured ? 0 : 1
  )

  useEffect(() => {
    document.title = `Beheer — ${settings.site_name}`
  }, [settings.site_name])

  // Auto-hide toast notifications
  useEffect(() => {
    if (!toastMessage) return
    const timer = window.setTimeout(() => setToastMessage(null), 4000)
    return () => window.clearTimeout(timer)
  }, [toastMessage])

  // Subscribe to Supabase Auth session
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return

    let mounted = true

    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (mounted) {
          setSession(data.session)
          setAuthLoading(false)
        }
      })
      .catch(() => {
        if (mounted) setAuthLoading(false)
      })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (mounted) {
        setSession(nextSession)
        setAuthLoading(false)
      }
    })

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [])

  const isAuthenticated =
    Boolean(session) || (!isSupabaseConfigured && demoMode)

  // Fetch initial unread message count for the Messages tab badge
  useEffect(() => {
    if (!isAuthenticated || !isSupabaseConfigured || !supabase) return

    let active = true
    const client = supabase

    void (async () => {
      try {
        const { count, error } = await client
          .from('contact_messages')
          .select('id', { count: 'exact', head: true })
          .eq('is_read', false)

        if (!active || error) return
        setUnreadCount(count ?? 0)
      } catch {
        // Ignore if table not created yet
      }
    })()

    return () => {
      active = false
    }
  }, [isAuthenticated])

  const handleToast = useCallback((msg: string) => {
    setToastMessage(msg)
  }, [])

  const handleSignOut = async () => {
    if (demoMode && !isSupabaseConfigured) {
      setDemoMode(false)
      return
    }
    if (supabase) {
      await supabase.auth.signOut()
    }
  }

  if (authLoading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 px-4">
        <Loader2
          className="h-8 w-8 animate-spin text-[#259B8A]"
          aria-hidden="true"
        />
        <p className="text-sm font-medium text-[#51635C]">
          Beheerderssessie controleren...
        </p>
      </div>
    )
  }

  if (!isAuthenticated) {
    return (
      <AdminLogin
        onEnterDemoMode={
          !isSupabaseConfigured ? () => setDemoMode(true) : undefined
        }
      />
    )
  }

  const settingsKey = settingsLoading
    ? 'loading'
    : JSON.stringify([
        settings.is_coming_soon,
        settings.coming_soon_tagline,
        settings.coming_soon_box_text,
        settings.public_email,
        settings.site_name,
        settings.logo_url,
        settings.favicon_url,
        settings.primary_color,
        settings.secondary_color,
        settings.announcement_enabled,
        settings.hero_title,
        settings.hero_image_url,
        settings.about_image_url,
        settings.highlight_blocks.length,
        settings.menu_title,
        settings.contact_fields.length,
        settings.opening_hours.length,
      ])

  const tabs: Array<{
    id: AdminTab
    label: string
    icon: typeof UtensilsCrossed
    badge?: number
  }> = [
    { id: 'dishes', label: 'Gerechten', icon: UtensilsCrossed },
    { id: 'brand', label: 'Huisstijl & Logo', icon: Palette },
    { id: 'site', label: 'Teksten & Foto’s', icon: FileText },
    { id: 'pages', label: 'Extra pagina’s', icon: FilePlus2 },
    { id: 'contact', label: 'Contact & Formulier', icon: SlidersHorizontal },
    { id: 'messages', label: 'Berichten', icon: Inbox, badge: unreadCount },
  ]

  const previewTarget =
    activeTab === 'dishes'
      ? { to: '/menu', label: 'Bekijk menukaart' }
      : activeTab === 'contact'
        ? { to: '/contact', label: 'Bekijk contactpagina' }
        : { to: '/', label: 'Bekijk website' }

  return (
    <div className="mx-auto max-w-6xl px-4 pt-6 pb-16 sm:px-6 sm:pt-10 lg:px-8">
      {/* Admin Header */}
      <header className="flex flex-col gap-4 border-b border-[#E6E2D6] pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-qisir-primary text-xs font-semibold tracking-[0.2em] uppercase">
            {settings.site_name} · Beheer
          </p>
          <h1 className="mt-1 font-display text-3xl font-normal text-[#1A2622] sm:text-4xl">
            Website beheren
          </h1>
          <p className="mt-1 text-sm text-[#51635C]">
            {session?.user?.email
              ? `Ingelogd als ${session.user.email}`
              : 'Lokale demo-modus (wijzigingen worden niet opgeslagen in Supabase)'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to={previewTarget.to}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl border border-[#D8D3C5] bg-white px-4 py-2 text-sm font-semibold text-[#1A2622] transition-colors hover:border-[#259B8A]"
          >
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
            <span>{previewTarget.label}</span>
          </Link>

          <button
            type="button"
            id="admin-signout-btn"
            onClick={() => void handleSignOut()}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl border border-[#D8D3C5] bg-white px-4 py-2 text-sm font-semibold text-[#51635C] transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-700"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>Uitloggen</span>
          </button>
        </div>
      </header>

      {/* Demo mode banner */}
      {!isSupabaseConfigured && (
        <div
          role="status"
          className="mt-5 flex items-start gap-3 rounded-2xl border border-[#259B8A]/25 bg-[#259B8A]/6 px-4 py-3 text-sm text-[#1A2622]"
        >
          <Info
            className="mt-0.5 h-4 w-4 shrink-0 text-[#259B8A]"
            aria-hidden="true"
          />
          <p>
            Je gebruikt de <strong className="font-semibold">demo-modus</strong>.
            Alle tabbladen werken lokaal; koppel Supabase via{' '}
            <code className="rounded bg-white px-1 text-xs">.env</code> voor
            permanente opslag.
          </p>
        </div>
      )}

      {/* Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          className="mt-5 flex items-center gap-2.5 rounded-2xl border border-[#259B8A]/30 bg-[#259B8A]/10 px-4 py-3 text-sm font-medium text-[#1A2622]"
        >
          <CheckCircle2
            className="h-4.5 w-4.5 shrink-0 text-[#259B8A]"
            aria-hidden="true"
          />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* 6 Clean Mobile-Friendly CMS Tabs */}
      <nav
        aria-label="Beheeronderdelen"
        className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6"
        role="tablist"
      >
        {tabs.map((tab) => {
          const Icon = tab.icon
          const active = activeTab === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              id={`admin-tab-${tab.id}`}
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`flex min-h-[52px] items-center justify-center gap-1.5 rounded-2xl px-3 py-2.5 text-xs font-semibold transition-all sm:text-sm ${
                active
                  ? 'btn-qisir-primary'
                  : 'border border-[#E6E2D6] bg-white text-[#1A2622] hover:border-[#259B8A]/45 hover:bg-[#FAF9F5]'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="truncate">{tab.label}</span>
              {typeof tab.badge === 'number' && tab.badge > 0 && (
                <span
                  className={`ml-0.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-xs font-bold ${
                    active
                      ? 'bg-white text-[#1C7C6E]'
                      : 'bg-[#259B8A] text-white'
                  }`}
                >
                  {tab.badge}
                </span>
              )}
            </button>
          )
        })}
      </nav>

      {/* Active Tab Content */}
      <div className="mt-6">
        {activeTab === 'dishes' && <DishesTab onToast={handleToast} />}

        {activeTab === 'brand' &&
          (settingsLoading ? (
            <div className="qisir-card flex items-center justify-center gap-3 rounded-3xl p-12 text-sm text-[#51635C]">
              <Loader2 className="h-5 w-5 animate-spin text-[#259B8A]" />
              <span>Huisstijl laden...</span>
            </div>
          ) : (
            <BrandSettingsTab
              key={`brand-${settingsKey}`}
              onToast={handleToast}
            />
          ))}

        {activeTab === 'site' &&
          (settingsLoading ? (
            <div className="qisir-card flex items-center justify-center gap-3 rounded-3xl p-12 text-sm text-[#51635C]">
              <Loader2 className="h-5 w-5 animate-spin text-[#259B8A]" />
              <span>Website-instellingen laden...</span>
            </div>
          ) : (
            <SiteContentTab key={`site-${settingsKey}`} onToast={handleToast} />
          ))}

        {activeTab === 'pages' && <PagesTab onToast={handleToast} />}

        {activeTab === 'contact' &&
          (settingsLoading ? (
            <div className="qisir-card flex items-center justify-center gap-3 rounded-3xl p-12 text-sm text-[#51635C]">
              <Loader2 className="h-5 w-5 animate-spin text-[#259B8A]" />
              <span>Contactinstellingen laden...</span>
            </div>
          ) : (
            <ContactSettingsTab
              key={`contact-${settingsKey}`}
              onToast={handleToast}
            />
          ))}

        {activeTab === 'messages' && (
          <MessagesTab
            onToast={handleToast}
            onUnreadCountChange={setUnreadCount}
          />
        )}
      </div>
    </div>
  )
}
