import { createContext, useContext } from 'react'
import {
  DEFAULT_SITE_SETTINGS,
  type SiteSettings,
} from '../types/siteSettings'

export interface SiteSettingsContextValue {
  settings: SiteSettings
  loading: boolean
  error: string | null
  refreshSettings: () => Promise<void>
  setLocalSettings: (next: SiteSettings) => void
}

export const SiteSettingsContext = createContext<SiteSettingsContextValue>({
  settings: DEFAULT_SITE_SETTINGS,
  loading: false,
  error: null,
  refreshSettings: async () => {},
  setLocalSettings: () => {},
})

export function useSiteSettings(): SiteSettingsContextValue {
  return useContext(SiteSettingsContext)
}
