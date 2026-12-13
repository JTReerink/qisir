import { useEffect, useState, type FormEvent } from 'react'
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  Check,
  Info,
  Loader2,
  Mail,
  Plus,
  Save,
  Trash2,
} from 'lucide-react'
import { useSiteSettings } from '../../context/siteSettingsStore'
import { isSupabaseConfigured, supabase } from '../../lib/supabase'
import type {
  ContactField,
  ContactFieldType,
} from '../../types/siteSettings'

interface ContactSettingsTabProps {
  onToast: (message: string) => void
}

interface EditableField extends ContactField {
  optionsText: string
}

const FIELD_TYPE_OPTIONS: Array<{ value: ContactFieldType; label: string }> = [
  { value: 'text', label: 'Tekst' },
  { value: 'email', label: 'E-mail' },
  { value: 'tel', label: 'Telefoon' },
  { value: 'textarea', label: 'Groot tekstvak' },
  { value: 'select', label: 'Keuzelijst' },
]

function toEditableFields(fields: ContactField[]): EditableField[] {
  return fields.map((f) => ({
    ...f,
    placeholder: f.placeholder ?? '',
    required: Boolean(f.required),
    optionsText: Array.isArray(f.options) ? f.options.join(', ') : '',
  }))
}

function makeFieldId(label: string, index: number): string {
  const slug = label
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/(^_|_$)/g, '')
  return slug || `veld_${index + 1}`
}

export function ContactSettingsTab({ onToast }: ContactSettingsTabProps) {
  const { settings, setLocalSettings, refreshSettings } = useSiteSettings()

  const [recipientEmail, setRecipientEmail] = useState('')
  const [loadingPrivate, setLoadingPrivate] =
    useState<boolean>(isSupabaseConfigured)

  const [contactTitle, setContactTitle] = useState(settings.contact_title)
  const [contactSubtitle, setContactSubtitle] = useState(
    settings.contact_subtitle
  )
  const [contactSuccessMessage, setContactSuccessMessage] = useState(
    settings.contact_success_message
  )
  const [fields, setFields] = useState<EditableField[]>(() =>
    toEditableFields(settings.contact_fields)
  )

  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return

    let active = true
    const client = supabase

    void (async () => {
      try {
        const { data, error: fetchError } = await client
          .from('private_settings')
          .select('contact_recipient_email')
          .eq('id', 1)
          .maybeSingle()

        if (!active) return
        if (fetchError) {
          console.warn('Kon private_settings niet lezen:', fetchError.message)
        } else if (data && typeof data.contact_recipient_email === 'string') {
          setRecipientEmail(data.contact_recipient_email)
        }
      } catch (err) {
        if (active) console.warn('Kon private_settings niet lezen:', err)
      } finally {
        if (active) setLoadingPrivate(false)
      }
    })()

    return () => {
      active = false
    }
  }, [])

  const updateField = (index: number, patch: Partial<EditableField>) => {
    setFields((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, ...patch } : item))
    )
  }

  const moveField = (index: number, direction: -1 | 1) => {
    setFields((prev) => {
      const target = index + direction
      if (target < 0 || target >= prev.length) return prev
      const copy = [...prev]
      const [moved] = copy.splice(index, 1)
      copy.splice(target, 0, moved)
      return copy
    })
  }

  const removeField = (index: number) => {
    setFields((prev) => prev.filter((_, idx) => idx !== index))
  }

  const addField = () => {
    const uniqueSuffix = Date.now().toString(36).slice(-4)
    setFields((prev) => [
      ...prev,
      {
        id: `veld_${prev.length + 1}_${uniqueSuffix}`,
        label: 'Nieuw veld',
        type: 'text',
        placeholder: '',
        required: false,
        optionsText: '',
      },
    ])
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)

    const trimmedEmail = recipientEmail.trim()
    if (trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Vul een geldig e-mailadres in als ontvanger voor contactberichten.')
      return
    }

    // Validate & normalize dynamic contact fields
    const usedIds = new Set<string>()
    const normalizedFields: ContactField[] = []

    for (let i = 0; i < fields.length; i++) {
      const f = fields[i]
      const label = f.label.trim()
      if (!label) {
        setError(`Geef formulierveld #${i + 1} een duidelijke naam (label).`)
        return
      }

      const baseId = (f.id || makeFieldId(label, i)).trim()
      let uniqueId = baseId
      let counter = 2
      while (usedIds.has(uniqueId)) {
        uniqueId = `${baseId}_${counter}`
        counter++
      }
      usedIds.add(uniqueId)

      let options: string[] | undefined
      if (f.type === 'select') {
        options = f.optionsText
          .split(',')
          .map((opt) => opt.trim())
          .filter(Boolean)
        if (options.length === 0) {
          setError(
            `Voeg minimaal één optie (komma-gescheiden) toe bij keuzelijst "${label}".`
          )
          return
        }
      }

      normalizedFields.push({
        id: uniqueId,
        label,
        type: f.type,
        placeholder: f.placeholder?.trim() ?? '',
        required: Boolean(f.required),
        ...(options ? { options } : {}),
      })
    }

    setSaving(true)

    if (!isSupabaseConfigured || !supabase) {
      setLocalSettings({
        ...settings,
        contact_title: contactTitle.trim(),
        contact_subtitle: contactSubtitle.trim(),
        contact_success_message: contactSuccessMessage.trim(),
        contact_fields: normalizedFields,
      })
      setSaving(false)
      onToast('Contact- en formulierinstellingen bijgewerkt (demo-modus).')
      return
    }

    try {
      // 1. Save recipient email in `private_settings` (id = 1)
      const { error: privateError } = await supabase
        .from('private_settings')
        .upsert(
          {
            id: 1,
            contact_recipient_email: trimmedEmail,
          },
          { onConflict: 'id' }
        )

      if (privateError) throw privateError

      // 2. Save public contact copy & fields in `site_settings` (id = 1)
      const { error: siteError } = await supabase
        .from('site_settings')
        .upsert(
          {
            id: 1,
            contact_title: contactTitle.trim(),
            contact_subtitle: contactSubtitle.trim(),
            contact_success_message: contactSuccessMessage.trim(),
            contact_fields: normalizedFields,
          },
          { onConflict: 'id' }
        )

      if (siteError) throw siteError

      await refreshSettings()
      onToast('Contact- en formulierinstellingen zijn opgeslagen!')
    } catch (err) {
      console.error('Fout bij opslaan contactinstellingen:', err)
      setError(
        err instanceof Error
          ? err.message
          : 'Opslaan is mislukt. Controleer of private_settings en site_settings in Supabase bestaan.'
      )
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
        >
          <AlertCircle
            className="mt-0.5 h-4.5 w-4.5 shrink-0"
            aria-hidden="true"
          />
          <span>{error}</span>
        </div>
      )}

      {/* Email Recipient (private_settings) */}
      <section className="qisir-card space-y-4 rounded-3xl p-5 sm:p-7">
        <div className="flex items-start gap-3">
          <span className="bg-qisir-gradient-soft mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[#259B8A]">
            <Mail className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="font-display text-2xl font-medium text-[#1A2622]">
              E-mailinstellingen (privé)
            </h2>
            <p className="mt-0.5 text-sm text-[#51635C]">
              Wordt veilig opgeslagen in <code className="text-xs">private_settings</code> en is niet zichtbaar voor bezoekers.
            </p>
          </div>
        </div>

        <div>
          <label
            htmlFor="contact-recipient-email"
            className="block text-sm font-semibold text-[#1A2622]"
          >
            Ontvangend e-mailadres voor contactberichten
          </label>
          <input
            id="contact-recipient-email"
            type="email"
            disabled={loadingPrivate}
            value={recipientEmail}
            onChange={(e) => setRecipientEmail(e.target.value)}
            placeholder={
              loadingPrivate ? 'Laden...' : 'bijv. info@qisiramsterdam.nl'
            }
            className="mt-1.5 min-h-[50px] w-full rounded-2xl border border-[#D8D3C5] bg-[#FAF9F5] px-4 py-3 text-base text-[#1A2622] focus:border-[#259B8A] focus:bg-white focus:outline-none disabled:opacity-60"
          />
        </div>

        <div className="flex items-start gap-2.5 rounded-2xl bg-[#FAF9F5] p-3.5 text-xs leading-relaxed text-[#51635C] ring-1 ring-[#E6E2D6]">
          <Info
            className="mt-0.5 h-4 w-4 shrink-0 text-[#259B8A]"
            aria-hidden="true"
          />
          <p>
            Alle ingezonden berichten worden altijd opgeslagen onder het tabblad{' '}
            <strong className="text-[#1A2622]">Berichten</strong>. Zodra je in
            Cloudflare Workers de secrets{' '}
            <code className="rounded bg-white px-1">RESEND_API_KEY</code> en{' '}
            <code className="rounded bg-white px-1">SUPABASE_SERVICE_ROLE_KEY</code>{' '}
            instelt, ontvang je ze ook direct op dit e-mailadres.
          </p>
        </div>
      </section>

      {/* Contact Page Copy */}
      <section className="qisir-card space-y-4 rounded-3xl p-5 sm:p-7">
        <div>
          <h2 className="font-display text-2xl font-medium text-[#1A2622]">
            Teksten op de contactpagina
          </h2>
          <p className="mt-1 text-sm text-[#51635C]">
            Pas de koptekst, introductie en het bevestigingsbericht na verzending aan.
          </p>
        </div>

        <div>
          <label
            htmlFor="contact-page-title"
            className="block text-sm font-semibold text-[#1A2622]"
          >
            Paginatitel (contact_title)
          </label>
          <input
            id="contact-page-title"
            type="text"
            value={contactTitle}
            onChange={(e) => setContactTitle(e.target.value)}
            className="mt-1.5 min-h-[48px] w-full rounded-2xl border border-[#D8D3C5] bg-[#FAF9F5] px-4 py-2.5 text-base text-[#1A2622] focus:border-[#259B8A] focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="contact-page-subtitle"
            className="block text-sm font-semibold text-[#1A2622]"
          >
            Introductietekst (contact_subtitle)
          </label>
          <textarea
            id="contact-page-subtitle"
            rows={3}
            value={contactSubtitle}
            onChange={(e) => setContactSubtitle(e.target.value)}
            className="mt-1.5 w-full rounded-2xl border border-[#D8D3C5] bg-[#FAF9F5] px-4 py-3 text-base leading-relaxed text-[#1A2622] focus:border-[#259B8A] focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="contact-success-msg"
            className="block text-sm font-semibold text-[#1A2622]"
          >
            Bevestigingsbericht na verzenden (contact_success_message)
          </label>
          <textarea
            id="contact-success-msg"
            rows={3}
            value={contactSuccessMessage}
            onChange={(e) => setContactSuccessMessage(e.target.value)}
            className="mt-1.5 w-full rounded-2xl border border-[#D8D3C5] bg-[#FAF9F5] px-4 py-3 text-base leading-relaxed text-[#1A2622] focus:border-[#259B8A] focus:bg-white focus:outline-none"
          />
        </div>
      </section>

      {/* Visual Form Builder for contact_fields */}
      <section className="qisir-card space-y-5 rounded-3xl p-5 sm:p-7">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-2xl font-medium text-[#1A2622]">
              Formulier-bouwer
            </h2>
            <p className="mt-1 text-sm text-[#51635C]">
              Bepaal zelf welke velden bezoekers zien op{' '}
              <code className="text-xs">/contact</code> en in welke volgorde.
            </p>
          </div>

          <button
            type="button"
            id="add-contact-field-btn"
            onClick={addField}
            className="inline-flex min-h-[46px] shrink-0 items-center justify-center gap-2 rounded-2xl border border-[#259B8A]/35 bg-[#259B8A]/10 px-4 py-2 text-sm font-semibold text-[#1C7C6E] transition-colors hover:bg-[#259B8A]/15"
          >
            <Plus className="h-4.5 w-4.5" aria-hidden="true" />
            <span>Veld toevoegen</span>
          </button>
        </div>

        {fields.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#D8D3C5] bg-[#FAF9F5] p-6 text-center text-sm text-[#51635C]">
            Nog geen formuliervelden. Klik op <strong>Veld toevoegen</strong> om
            velden aan je contactformulier toe te voegen.
          </div>
        ) : (
          <div className="space-y-4">
            {fields.map((field, index) => (
              <div
                key={field.id}
                className="rounded-2xl border border-[#E6E2D6] bg-[#FAF9F5] p-4 sm:p-5"
              >
                {/* Field Header + Reorder / Delete Controls */}
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[#E6E2D6]/80 pb-3">
                  <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-[#259B8A] uppercase">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-[#1A2622] ring-1 ring-[#E6E2D6]">
                      {index + 1}
                    </span>
                    <span>{field.label.trim() || 'Naamloos veld'}</span>
                  </span>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={index === 0}
                      onClick={() => moveField(index, -1)}
                      aria-label={`Verplaats veld ${index + 1} omhoog`}
                      className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E6E2D6] bg-white text-[#1A2622] transition-colors hover:border-[#259B8A] disabled:opacity-35"
                    >
                      <ArrowUp className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      disabled={index === fields.length - 1}
                      onClick={() => moveField(index, 1)}
                      aria-label={`Verplaats veld ${index + 1} omlaag`}
                      className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E6E2D6] bg-white text-[#1A2622] transition-colors hover:border-[#259B8A] disabled:opacity-35"
                    >
                      <ArrowDown className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeField(index)}
                      aria-label={`Verwijder veld ${index + 1}`}
                      className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E6E2D6] bg-white text-[#51635C] transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <div className="grid gap-3.5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor={`fb-label-${field.id}`}
                      className="block text-xs font-semibold text-[#1A2622]"
                    >
                      Label *
                    </label>
                    <input
                      id={`fb-label-${field.id}`}
                      type="text"
                      value={field.label}
                      onChange={(e) =>
                        updateField(index, { label: e.target.value })
                      }
                      placeholder="Bijv. Naam of Aantal personen"
                      className="mt-1 min-h-[46px] w-full rounded-xl border border-[#D8D3C5] bg-white px-3.5 py-2 text-sm text-[#1A2622] focus:border-[#259B8A] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor={`fb-type-${field.id}`}
                      className="block text-xs font-semibold text-[#1A2622]"
                    >
                      Veldtype
                    </label>
                    <select
                      id={`fb-type-${field.id}`}
                      value={field.type}
                      onChange={(e) =>
                        updateField(index, {
                          type: e.target.value as ContactFieldType,
                        })
                      }
                      className="mt-1 min-h-[46px] w-full rounded-xl border border-[#D8D3C5] bg-white px-3.5 py-2 text-sm text-[#1A2622] focus:border-[#259B8A] focus:outline-none"
                    >
                      {FIELD_TYPE_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor={`fb-placeholder-${field.id}`}
                      className="block text-xs font-semibold text-[#1A2622]"
                    >
                      Placeholder (hulptekst)
                    </label>
                    <input
                      id={`fb-placeholder-${field.id}`}
                      type="text"
                      value={field.placeholder ?? ''}
                      onChange={(e) =>
                        updateField(index, { placeholder: e.target.value })
                      }
                      placeholder="Bijv. Vul hier je gegevens in..."
                      className="mt-1 min-h-[46px] w-full rounded-xl border border-[#D8D3C5] bg-white px-3.5 py-2 text-sm text-[#1A2622] focus:border-[#259B8A] focus:outline-none"
                    />
                  </div>

                  <div className="flex items-end">
                    <label className="flex min-h-[46px] w-full cursor-pointer items-center gap-2.5 rounded-xl border border-[#D8D3C5] bg-white px-3.5 py-2 text-sm font-medium text-[#1A2622] select-none">
                      <input
                        type="checkbox"
                        checked={Boolean(field.required)}
                        onChange={(e) =>
                          updateField(index, { required: e.target.checked })
                        }
                        className="sr-only"
                      />
                      <span
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                          field.required
                            ? 'border-[#259B8A] bg-[#259B8A] text-white'
                            : 'border-[#C9C3B4] bg-white'
                        }`}
                        aria-hidden="true"
                      >
                        {field.required && (
                          <Check className="h-3.5 w-3.5 stroke-[3]" />
                        )}
                      </span>
                      <span>Verplicht veld</span>
                    </label>
                  </div>
                </div>

                {/* Comma-separated options when select is chosen */}
                {field.type === 'select' && (
                  <div className="mt-3.5 rounded-xl border border-[#259B8A]/25 bg-white p-3.5">
                    <label
                      htmlFor={`fb-options-${field.id}`}
                      className="block text-xs font-semibold text-[#1A2622]"
                    >
                      Keuze-opties (komma-gescheiden) *
                    </label>
                    <input
                      id={`fb-options-${field.id}`}
                      type="text"
                      value={field.optionsText}
                      onChange={(e) =>
                        updateField(index, { optionsText: e.target.value })
                      }
                      placeholder="Algemene vraag, Catering & Verwenbox, Allergie, Overig"
                      className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#D8D3C5] bg-[#FAF9F5] px-3.5 py-2 text-sm text-[#1A2622] focus:border-[#259B8A] focus:bg-white focus:outline-none"
                    />
                    {field.optionsText.trim() && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {field.optionsText
                          .split(',')
                          .map((o) => o.trim())
                          .filter(Boolean)
                          .map((opt, oIdx) => (
                            <span
                              key={`${opt}-${oIdx}`}
                              className="rounded-full bg-[#259B8A]/10 px-2.5 py-0.5 text-xs font-medium text-[#1C7C6E]"
                            >
                              {opt}
                            </span>
                          ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      <div className="flex justify-end">
        <button
          type="submit"
          id="save-contact-settings-btn"
          disabled={saving}
          className="btn-qisir-primary inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl px-8 py-3 text-base font-semibold disabled:opacity-60 sm:w-auto"
        >
          {saving ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
              <span>Opslaan...</span>
            </>
          ) : (
            <>
              <Save className="h-5 w-5" aria-hidden="true" />
              <span>Contact &amp; formulier opslaan</span>
            </>
          )}
        </button>
      </div>
    </form>
  )
}
