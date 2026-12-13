import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { SiteSettingsProvider } from './context/SiteSettingsContext'
import { AdminPage } from './pages/AdminPage'
import { ContactPage } from './pages/ContactPage'
import { CustomPageView } from './pages/CustomPageView'
import { HomePage } from './pages/HomePage'
import { MenuPage } from './pages/MenuPage'

export function App() {
  return (
    <SiteSettingsProvider>
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/menu" element={<MenuPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/admin" element={<AdminPage />} />
            <Route path="/:slug" element={<CustomPageView />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </SiteSettingsProvider>
  )
}

export default App
