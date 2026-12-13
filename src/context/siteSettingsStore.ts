import { createContext, useContext } from 'react'
import {
  DEFAULT_SITE_SETTINGS,
  type CustomPage,
  type SiteSettings,
} from '../types/siteSettings'

export interface SiteSettingsContextValue {
  settings: SiteSettings
  pages: CustomPage[]
  loading: boolean
  pagesLoading: boolean
  error: string | null
  refreshSettings: () => Promise<void>
  refreshPages: () => Promise<void>
  setLocalSettings: (next: SiteSettings) => void
  setLocalPages: (next: CustomPage[]) => void
}

export const SiteSettingsContext = createContext<SiteSettingsContextValue>({
  settings: DEFAULT_SITE_SETTINGS,
  pages: [],
  loading: false,
  pagesLoading: false,
  error: null,
  refreshSettings: async () => {},
  refreshPages: async () => {},
  setLocalSettings: () => {},
  setLocalPages: () => {},
})

export function useSiteSettings(): SiteSettingsContextValue {
  return useContext(SiteSettingsContext)
}
