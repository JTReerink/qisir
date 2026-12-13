import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AdminLayout } from './components/AdminLayout'
import { Layout } from './components/Layout'
import { SiteSettingsProvider } from './context/SiteSettingsContext'
import { useSiteSettings } from './context/siteSettingsStore'
import { AdminPage } from './pages/AdminPage'
import { ComingSoonPage } from './pages/ComingSoonPage'
import { ContactPage } from './pages/ContactPage'
import { CustomPageView } from './pages/CustomPageView'
import { HomePage } from './pages/HomePage'
import { MenuPage } from './pages/MenuPage'

function RootRoute() {
  const { settings, loading } = useSiteSettings()

  if (loading) {
    return (
      <div
        className="min-h-viewport flex items-center justify-center bg-[#FAF9F5]"
        aria-busy="true"
        aria-label="Website wordt geladen"
      >
        <div
          className="h-8 w-8 animate-spin rounded-full border-2 border-[#259B8A]/25 border-t-[#259B8A]"
          aria-hidden="true"
        />
      </div>
    )
  }

  if (settings.is_coming_soon) {
    return <ComingSoonPage />
  }

  return (
    <Layout>
      <HomePage />
    </Layout>
  )
}

export function App() {
  return (
    <SiteSettingsProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<RootRoute />} />
          <Route
            path="/menu"
            element={
              <Layout>
                <MenuPage />
              </Layout>
            }
          />
          <Route
            path="/contact"
            element={
              <Layout>
                <ContactPage />
              </Layout>
            }
          />
          <Route
            path="/admin"
            element={
              <AdminLayout>
                <AdminPage />
              </AdminLayout>
            }
          />
          <Route
            path="/:slug"
            element={
              <Layout>
                <CustomPageView />
              </Layout>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </SiteSettingsProvider>
  )
}

export default App
