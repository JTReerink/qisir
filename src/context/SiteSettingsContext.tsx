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
  normalizeCustomPage,
  normalizeSiteSettings,
  type CustomPage,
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

async function fetchPublishedPagesFromSupabase(): Promise<CustomPage[]> {
  if (!supabase) return []

  const { data, error } = await supabase
    .from('pages')
    .select('*')
    .eq('is_published', true)
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true })

  if (error) {
    // Gracefully return empty list if the `pages` table hasn't been created yet
    console.warn('Kon extra pagina’s nog niet ophalen:', error.message)
    return []
  }

  return (data ?? []).map((row) =>
    normalizeCustomPage(row as Record<string, unknown>)
  )
}

export function SiteSettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS)
  const [pages, setPages] = useState<CustomPage[]>([])
  const [loading, setLoading] = useState<boolean>(isSupabaseConfigured)
  const [pagesLoading, setPagesLoading] =
    useState<boolean>(isSupabaseConfigured)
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

  const refreshPages = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase) {
      setPagesLoading(false)
      return
    }

    setPagesLoading(true)
    try {
      const nextPages = await fetchPublishedPagesFromSupabase()
      setPages(nextPages)
    } finally {
      setPagesLoading(false)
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

    fetchPublishedPagesFromSupabase()
      .then((nextPages) => {
        if (!active) return
        setPages(nextPages)
      })
      .finally(() => {
        if (active) setPagesLoading(false)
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
      pages,
      loading,
      pagesLoading,
      error,
      refreshSettings,
      refreshPages,
      setLocalSettings: setSettings,
      setLocalPages: setPages,
    }),
    [
      settings,
      pages,
      loading,
      pagesLoading,
      error,
      refreshSettings,
      refreshPages,
    ]
  )

  return (
    <SiteSettingsContext.Provider value={value}>
      {children}
    </SiteSettingsContext.Provider>
  )
}
