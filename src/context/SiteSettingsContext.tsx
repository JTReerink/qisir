import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { isSupabaseConfigured, supabase } from '../lib/supabase'
import {
  DEFAULT_SITE_SETTINGS,
  normalizeSiteSettings,
  type SiteSettings,
} from '../types/siteSettings'
import {
  SiteSettingsContext,
  type SiteSettingsContextValue,
} from './siteSettingsStore'

async function fetchSiteSettingsFromSupabase(): Promise<SiteSettings> {
  if (!supabase) return DEFAULT_SITE_SETTINGS

  const { data, error } = await supabase
    .from('site_settings')
    .select('*')
    .eq('id', 1)
    .maybeSingle()

  if (error) {
    throw error
  }

  return normalizeSiteSettings(data as Record<string, unknown> | null)
}

export function SiteSettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS)
  const [loading, setLoading] = useState<boolean>(isSupabaseConfigured)
  const [error, setError] = useState<string | null>(null)

  const refreshSettings = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase) {
      setLoading(false)
      setError(null)
      return
    }

    setLoading(true)
    setError(null)
    try {
      const next = await fetchSiteSettingsFromSupabase()
      setSettings(next)
    } catch (err) {
      console.error('Kon site_settings niet laden:', err)
      setError('Kon website-instellingen niet vernieuwen uit Supabase.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return

    let active = true
    fetchSiteSettingsFromSupabase()
      .then((next) => {
        if (!active) return
        setSettings(next)
        setError(null)
      })
      .catch((err) => {
        if (!active) return
        console.error('Kon site_settings niet laden:', err)
        setError('Kon website-instellingen niet laden uit Supabase.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  // Sync live brand colors & custom favicon with the document
  useEffect(() => {
    const root = document.documentElement
    root.style.setProperty('--qisir-primary', settings.primary_color)
    root.style.setProperty('--qisir-secondary', settings.secondary_color)

    const themeMeta = document.querySelector<HTMLMetaElement>(
      'meta[name="theme-color"]'
    )
    if (themeMeta) {
      themeMeta.content = settings.primary_color
    }

    const iconLink =
      document.querySelector<HTMLLinkElement>('link[rel="icon"]')
    if (iconLink) {
      const targetHref = settings.favicon_url || '/favicon.svg'
      if (iconLink.getAttribute('href') !== targetHref) {
        iconLink.setAttribute('href', targetHref)
        iconLink.removeAttribute('type')
      }
    }
  }, [settings.primary_color, settings.secondary_color, settings.favicon_url])

  const value = useMemo<SiteSettingsContextValue>(
    () => ({
      settings,
      loading,
      error,
      refreshSettings,
      setLocalSettings: setSettings,
    }),
    [settings, loading, error, refreshSettings]
  )

  return (
    <SiteSettingsContext.Provider value={value}>
      {children}
    </SiteSettingsContext.Provider>
  )
}
