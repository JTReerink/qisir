import { useState, type FormEvent } from 'react'
import { AlertCircle, Eye, EyeOff, Info, Loader2, Lock, Mail } from 'lucide-react'
import { isSupabaseConfigured, supabase } from '../../lib/supabase'
import { QisirLogo } from '../QisirLogo'

interface AdminLoginProps {
  onEnterDemoMode?: () => void
}

function translateAuthError(message: string): string {
  const lower = message.toLowerCase()
  if (lower.includes('invalid login credentials')) {
    return 'Onjuist e-mailadres of wachtwoord. Controleer je gegevens en probeer het opnieuw.'
  }
  if (lower.includes('email not confirmed')) {
    return 'Dit e-mailadres is nog niet bevestigd in Supabase Auth.'
  }
  if (lower.includes('too many requests') || lower.includes('rate limit')) {
    return 'Te veel inpogingen achter elkaar. Wacht een paar minuten en probeer het opnieuw.'
  }
  if (lower.includes('network') || lower.includes('fetch')) {
    return 'Kan geen verbinding maken met Supabase. Controleer je internetverbinding.'
  }
  return `Inloggen mislukt: ${message}`
}

export function AdminLogin({ onEnterDemoMode }: AdminLoginProps) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)

    const trimmedEmail = email.trim()
    if (!trimmedEmail || !password) {
      setError('Vul zowel je e-mailadres als je wachtwoord in.')
      return
    }

    if (!isSupabaseConfigured || !supabase) {
      setError(
        'Supabase is nog niet geconfigureerd. Stel VITE_SUPABASE_URL en VITE_SUPABASE_ANON_KEY in.'
      )
      return
    }

    setSubmitting(true)
    try {
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: trimmedEmail,
        password,
      })

      if (signInError) {
        setError(translateAuthError(signInError.message))
      }
    } catch {
      setError(
        'Er ging iets mis tijdens het inloggen. Controleer je verbinding en probeer het opnieuw.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center px-4 py-12 sm:px-6">
      <div className="qisir-card rounded-[32px] p-7 sm:p-9">
        <div className="flex flex-col items-center text-center">
          <QisirLogo variant="header" />
          <h1 className="mt-5 font-display text-3xl font-normal text-[#1A2622]">
            Beheerderslogin
          </h1>
          <p className="mt-2 text-sm text-[#51635C]">
            Log in met je QISIR-beheerdersaccount om gerechten, prijzen en foto&apos;s te
            beheren.
          </p>
        </div>

        {!isSupabaseConfigured && (
          <div
            role="status"
            className="mt-6 rounded-2xl border border-[#259B8A]/25 bg-[#259B8A]/6 p-4 text-sm text-[#1A2622]"
          >
            <div className="flex items-start gap-2.5">
              <Info
                className="mt-0.5 h-4 w-4 shrink-0 text-[#259B8A]"
                aria-hidden="true"
              />
              <div>
                <p className="font-semibold">Supabase nog niet gekoppeld</p>
                <p className="mt-1 text-xs leading-relaxed text-[#51635C]">
                  Voeg <code className="rounded bg-white px-1">VITE_SUPABASE_URL</code>{' '}
                  en{' '}
                  <code className="rounded bg-white px-1">VITE_SUPABASE_ANON_KEY</code>{' '}
                  toe om met Supabase Auth in te loggen.
                </p>
                {onEnterDemoMode && (
                  <button
                    type="button"
                    id="admin-enter-demo-btn"
                    onClick={onEnterDemoMode}
                    className="mt-3 inline-flex min-h-[42px] w-full items-center justify-center rounded-xl border border-[#259B8A] bg-white px-4 py-2 text-xs font-semibold text-[#259B8A] transition-colors hover:bg-[#259B8A] hover:text-white"
                  >
                    Demo-modus openen om dashboard lokaal te testen
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mt-6 flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-800"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
          <div>
            <label
              htmlFor="admin-email"
              className="block text-sm font-semibold text-[#1A2622]"
            >
              E-mailadres
            </label>
            <div className="relative mt-1.5">
              <Mail
                className="pointer-events-none absolute top-1/2 left-3.5 h-4.5 w-4.5 -translate-y-1/2 text-[#51635C]"
                aria-hidden="true"
              />
              <input
                id="admin-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="naam@qisiramsterdam.nl"
                className="min-h-[50px] w-full rounded-2xl border border-[#D8D3C5] bg-[#FAF9F5] py-3 pr-4 pl-11 text-base text-[#1A2622] transition-colors placeholder:text-[#51635C]/60 focus:border-[#259B8A] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="block text-sm font-semibold text-[#1A2622]"
            >
              Wachtwoord
            </label>
            <div className="relative mt-1.5">
              <Lock
                className="pointer-events-none absolute top-1/2 left-3.5 h-4.5 w-4.5 -translate-y-1/2 text-[#51635C]"
                aria-hidden="true"
              />
              <input
                id="admin-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="min-h-[50px] w-full rounded-2xl border border-[#D8D3C5] bg-[#FAF9F5] py-3 pr-12 pl-11 text-base text-[#1A2622] transition-colors placeholder:text-[#51635C]/60 focus:border-[#259B8A] focus:bg-white focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Verberg wachtwoord' : 'Toon wachtwoord'}
                className="absolute top-1/2 right-2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-xl text-[#51635C] hover:bg-[#EFECE2] hover:text-[#1A2622]"
              >
                {showPassword ? (
                  <EyeOff className="h-4.5 w-4.5" aria-hidden="true" />
                ) : (
                  <Eye className="h-4.5 w-4.5" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            id="admin-login-submit"
            disabled={submitting}
            className="btn-qisir-primary flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl px-6 py-3 text-base font-semibold disabled:cursor-not-allowed disabled:opacity-65"
          >
            {submitting ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                <span>Inloggen...</span>
              </>
            ) : (
              <span>Inloggen</span>
            )}
          </button>
        </form>
      </div>
    </div>
  )
}
