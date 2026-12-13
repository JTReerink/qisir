import { useEffect, useRef, useState, type FormEvent } from 'react'
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from 'lucide-react'
import { InstagramIcon } from '../components/InstagramIcon'
import { useSiteSettings } from '../context/siteSettingsStore'
import { isSupabaseConfigured, supabase } from '../lib/supabase'
import {
  formatInstagramHandle,
  normalizeExternalUrl,
  normalizeWhatsAppUrl,
  type ContactField,
} from '../types/siteSettings'

export function ContactPage() {
  const { settings, loading: settingsLoading } = useSiteSettings()
  const [values, setValues] = useState<Record<string, string>>({})
  const [honeypot, setHoneypot] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [submitted, setSubmitted] = useState(false)
  const formCardRef = useRef<HTMLElement | null>(null)

  const instagramHref = normalizeExternalUrl(settings.instagram_url)
  const instagramHandle = formatInstagramHandle(settings.instagram_url)
  const whatsappHref = normalizeWhatsAppUrl(settings.whatsapp_url)

  useEffect(() => {
    document.title = `${settings.contact_title || 'Contact'} — ${settings.site_name}`
  }, [settings.contact_title, settings.site_name])

  const handleChange = (fieldId: string, value: string) => {
    setValues((prev) => ({ ...prev, [fieldId]: value }))
  }

  const handleReset = () => {
    setValues({})
    setHoneypot('')
    setErrorMessage(null)
    setSubmitted(false)
  }

  const reportValidationError = (message: string, fieldId?: string) => {
    setErrorMessage(message)
    formCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    if (fieldId) {
      window.setTimeout(() => {
        document.getElementById(`contact-field-${fieldId}`)?.focus()
      }, 150)
    }
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setErrorMessage(null)

    // Anti-spam honeypot: bots filling the hidden field get silent fake success
    if (honeypot.trim().length > 0) {
      setSubmitted(true)
      return
    }

    // Validate required fields cleanly in Dutch
    for (const field of settings.contact_fields) {
      const val = (values[field.id] ?? '').trim()
      if (field.required && !val) {
        reportValidationError(
          `Vul het verplichte veld "${field.label}" in.`,
          field.id
        )
        return
      }
      if (
        field.type === 'email' &&
        val &&
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)
      ) {
        reportValidationError(
          `Vul een geldig e-mailadres in bij "${field.label}".`,
          field.id
        )
        return
      }
    }

    // Build readable form_data map (label -> value) plus structured field array for email formatting
    const formData: Record<string, string> = {}
    const structuredFields: Array<{
      id: string
      label: string
      type: ContactField['type']
      value: string
    }> = []

    for (const field of settings.contact_fields) {
      const val = (values[field.id] ?? '').trim()
      const uniqueKey = Object.prototype.hasOwnProperty.call(formData, field.label)
        ? `${field.label} (${field.id})`
        : field.label
      formData[uniqueKey] = val
      structuredFields.push({
        id: field.id,
        label: field.label,
        type: field.type,
        value: val,
      })
    }

    setSubmitting(true)
    try {
      // 1. Save directly into Supabase `contact_messages` (column `form_data`)
      if (isSupabaseConfigured && supabase) {
        const { error: insertError } = await supabase
          .from('contact_messages')
          .insert({ form_data: formData })

        if (insertError) {
          throw new Error(
            'Je bericht kon helaas niet worden opgeslagen. Probeer het over een moment nog eens.'
          )
        }
      }

      // 2. Notify Cloudflare Worker endpoint POST /api/contact to send email via Resend
      try {
        await fetch('/api/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            formData,
            fields: structuredFields,
            honeypot,
          }),
        })
      } catch (apiErr) {
        // Message is already persisted in Supabase; do not block visitor confirmation
        console.warn('E-mailmelding via /api/contact niet bereikbaar:', apiErr)
      }

      setSubmitted(true)
      setValues({})
    } catch (err) {
      console.error('Fout bij verzenden contactformulier:', err)
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Er ging iets mis bij het versturen. Probeer het opnieuw.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  const renderField = (field: ContactField) => {
    const inputId = `contact-field-${field.id}`
    const value = values[field.id] ?? ''
    const baseInputClass =
      'mt-1.5 w-full rounded-2xl border border-[#D8D3C5] bg-[#FAF9F5] px-4 py-3 text-base text-[#1A2622] transition-colors placeholder:text-[#51635C]/65 focus:border-[#259B8A] focus:bg-white focus:outline-none'

    return (
      <div key={field.id}>
        <label
          htmlFor={inputId}
          className="block text-sm font-semibold text-[#1A2622]"
        >
          {field.label}
          {field.required && (
            <span className="ml-1 text-red-600" aria-hidden="true">
              *
            </span>
          )}
        </label>

        {field.type === 'textarea' ? (
          <textarea
            id={inputId}
            name={field.id}
            rows={4}
            required={field.required}
            value={value}
            onChange={(e) => handleChange(field.id, e.target.value)}
            placeholder={field.placeholder || ''}
            className={`${baseInputClass} leading-relaxed`}
          />
        ) : field.type === 'select' ? (
          <select
            id={inputId}
            name={field.id}
            required={field.required}
            value={value}
            onChange={(e) => handleChange(field.id, e.target.value)}
            className={`${baseInputClass} min-h-[50px]`}
          >
            <option value="">
              {field.placeholder?.trim() || 'Maak een keuze...'}
            </option>
            {(field.options ?? []).map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        ) : (
          <input
            id={inputId}
            name={field.id}
            type={field.type}
            required={field.required}
            value={value}
            onChange={(e) => handleChange(field.id, e.target.value)}
            placeholder={field.placeholder || ''}
            className={`${baseInputClass} min-h-[50px]`}
          />
        )}
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-6xl px-4 pt-8 pb-12 sm:px-6 sm:pt-12 lg:px-8">
      {/* Page Header */}
      <header className="border-b border-[#E6E2D6] pb-8">
        <div className="flex items-center gap-3">
          <span
            className="bg-qisir-gradient inline-block h-[2px] w-8 rounded-full"
            aria-hidden="true"
          />
          <span className="text-qisir-primary text-xs font-semibold tracking-[0.2em] uppercase">
            {settings.site_name}
          </span>
        </div>
        <h1 className="mt-3 font-display text-4xl font-light tracking-tight text-[#1A2622] sm:text-5xl">
          {settings.contact_title || 'Neem contact op'}
        </h1>
        {settings.contact_subtitle.trim() && (
          <p className="mt-3 max-w-2xl whitespace-pre-line text-base leading-relaxed text-[#51635C]">
            {settings.contact_subtitle}
          </p>
        )}
      </header>

      <div className="mt-10 grid gap-8 lg:grid-cols-12 lg:items-start">
        {/* Left / Top: Contact Details from site_settings */}
        <aside className="space-y-5 lg:col-span-5">
          {/* Adres */}
          <div className="qisir-card rounded-3xl p-6">
            <div className="flex items-center gap-3">
              <span className="bg-qisir-gradient-soft text-qisir-primary flex h-10 w-10 items-center justify-center rounded-xl">
                <MapPin className="h-5 w-5" aria-hidden="true" />
              </span>
              <h2 className="font-display text-xl font-medium text-[#1A2622]">
                Locatie
              </h2>
            </div>
            <address className="mt-4 whitespace-pre-line text-sm leading-relaxed not-italic text-[#51635C]">
              {settings.address.trim() || 'Amsterdam'}
            </address>
          </div>

          {/* Openingstijden */}
          <div className="qisir-card rounded-3xl p-6">
            <div className="flex items-center gap-3">
              <span className="bg-qisir-gradient-soft text-qisir-primary flex h-10 w-10 items-center justify-center rounded-xl">
                <Clock className="h-5 w-5" aria-hidden="true" />
              </span>
              <h2 className="font-display text-xl font-medium text-[#1A2622]">
                Openingstijden
              </h2>
            </div>

            {settings.opening_hours.length > 0 ? (
              <dl className="mt-4 space-y-2.5 text-sm">
                {settings.opening_hours.map((row, idx) => (
                  <div
                    key={`${row.day}-${idx}`}
                    className="flex items-baseline justify-between gap-4 border-b border-[#F2EFE6] pb-2 last:border-b-0 last:pb-0"
                  >
                    <dt className="text-[#51635C]">{row.day}</dt>
                    <dd className="tabular-price shrink-0 text-right font-semibold text-[#1A2622]">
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

          {/* Telefoon, E-mail, WhatsApp & Instagram */}
          {(settings.phone.trim() ||
            settings.public_email.trim() ||
            whatsappHref ||
            instagramHref) && (
            <div className="qisir-card rounded-3xl p-6">
              <h2 className="font-display text-xl font-medium text-[#1A2622]">
                Direct contact
              </h2>
              <ul className="mt-4 space-y-3 text-sm">
                {settings.phone.trim() && (
                  <li>
                    <a
                      href={`tel:${settings.phone.replace(/[^+\d]/g, '')}`}
                      className="flex items-center gap-2.5 font-medium text-[#1A2622] transition-opacity hover:opacity-75"
                    >
                      <Phone
                        className="text-qisir-primary h-4 w-4 shrink-0"
                        aria-hidden="true"
                      />
                      <span>{settings.phone}</span>
                    </a>
                  </li>
                )}
                {settings.public_email.trim() && (
                  <li>
                    <a
                      href={`mailto:${settings.public_email.trim()}`}
                      className="flex items-center gap-2.5 font-medium text-[#1A2622] transition-opacity hover:opacity-75"
                    >
                      <Mail
                        className="text-qisir-primary h-4 w-4 shrink-0"
                        aria-hidden="true"
                      />
                      <span>{settings.public_email.trim()}</span>
                    </a>
                  </li>
                )}
                {whatsappHref && (
                  <li>
                    <a
                      href={whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2.5 font-medium text-[#1A2622] transition-opacity hover:opacity-75"
                    >
                      <MessageCircle
                        className="text-qisir-primary h-4 w-4 shrink-0"
                        aria-hidden="true"
                      />
                      <span>WhatsApp-bericht sturen</span>
                    </a>
                  </li>
                )}
                {instagramHref && (
                  <li>
                    <a
                      href={instagramHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2.5 font-medium text-[#1A2622] transition-opacity hover:opacity-75"
                    >
                      <InstagramIcon className="text-qisir-primary h-4 w-4" />
                      <span>{instagramHandle}</span>
                    </a>
                  </li>
                )}
              </ul>
            </div>
          )}
        </aside>

        {/* Right / Main: Dynamic Contact Form */}
        <section
          ref={formCardRef}
          aria-labelledby="contact-form-heading"
          className="qisir-card scroll-mt-24 rounded-[32px] p-6 sm:p-8 lg:col-span-7"
        >
          {settingsLoading ? (
            <div className="space-y-5" aria-busy="true" aria-label="Contactformulier wordt geladen">
              <div className="qisir-skeleton h-7 w-48 rounded-lg" />
              <div className="qisir-skeleton h-12 w-full rounded-2xl" />
              <div className="qisir-skeleton h-12 w-full rounded-2xl" />
              <div className="qisir-skeleton h-28 w-full rounded-2xl" />
              <div className="qisir-skeleton h-12 w-44 rounded-2xl" />
            </div>
          ) : submitted ? (
            <div className="py-8 text-center" role="status">
              <div className="bg-qisir-gradient mx-auto flex h-14 w-14 items-center justify-center rounded-2xl text-white shadow-md">
                <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
              </div>
              <h2 className="mt-5 font-display text-3xl font-normal text-[#1A2622]">
                Bericht verzonden
              </h2>
              <p className="mx-auto mt-3 max-w-md whitespace-pre-line text-sm leading-relaxed text-[#51635C] sm:text-base">
                {settings.contact_success_message ||
                  'Bedankt voor je bericht! We nemen zo snel mogelijk contact met je op.'}
              </p>
              <button
                type="button"
                id="contact-send-another"
                onClick={handleReset}
                className="mt-7 inline-flex min-h-[48px] items-center justify-center rounded-full border border-[#D8D3C5] bg-white px-6 py-2.5 text-sm font-semibold text-[#1A2622] transition-colors hover:border-[#259B8A] hover:text-[#259B8A]"
              >
                Nog een bericht versturen
              </button>
            </div>
          ) : (
            <>
              <h2
                id="contact-form-heading"
                className="font-display text-2xl font-normal text-[#1A2622]"
              >
                Stuur een bericht
              </h2>
              <p className="mt-1 text-sm text-[#51635C]">
                Velden met een <span className="text-red-600">*</span> zijn verplicht.
              </p>

              {errorMessage && (
                <div
                  role="alert"
                  className="mt-5 flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
                >
                  <AlertCircle
                    className="mt-0.5 h-4.5 w-4.5 shrink-0"
                    aria-hidden="true"
                  />
                  <span>{errorMessage}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
                {/* Anti-spam honeypot field — must stay empty */}
                <div
                  className="pointer-events-none absolute -left-[9999px] h-0 w-0 overflow-hidden opacity-0"
                  aria-hidden="true"
                >
                  <label htmlFor="contact-website-hp">Website</label>
                  <input
                    id="contact-website-hp"
                    name="website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                  />
                </div>

                {settings.contact_fields.length === 0 ? (
                  <p className="rounded-2xl bg-[#FAF9F5] p-4 text-sm text-[#51635C]">
                    Het contactformulier heeft momenteel nog geen velden ingesteld.
                  </p>
                ) : (
                  settings.contact_fields.map(renderField)
                )}

                <div className="pt-2">
                  <button
                    type="submit"
                    id="contact-submit-btn"
                    disabled={submitting || settings.contact_fields.length === 0}
                    className="btn-qisir-primary inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl px-7 py-3 text-base font-semibold disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                  >
                    {submitting ? (
                      <>
                        <Loader2
                          className="h-5 w-5 animate-spin"
                          aria-hidden="true"
                        />
                        <span>Versturen...</span>
                      </>
                    ) : (
                      <>
                        <Send className="h-4.5 w-4.5" aria-hidden="true" />
                        <span>Bericht versturen</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </>
          )}
        </section>
      </div>
    </div>
  )
}
