import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  AlertCircle,
  CheckCheck,
  Inbox,
  Mail,
  MailOpen,
  RefreshCw,
  Trash2,
} from 'lucide-react'
import { isSupabaseConfigured, supabase } from '../../lib/supabase'
import type { ContactMessage } from '../../types/siteSettings'

interface MessagesTabProps {
  onToast: (message: string) => void
  onUnreadCountChange: (count: number) => void
}

const DEMO_MESSAGES: ContactMessage[] = [
  {
    id: 'demo-msg-1',
    is_read: false,
    created_at: '2026-12-13T11:30:00Z',
    form_data: {
      Naam: 'Nadia El Amrani',
      'E-mailadres': 'nadia@voorbeeld.nl',
      Telefoonnummer: '06 12345678',
      'Waar gaat je bericht over?': 'Catering & Verwenbox',
      Bericht:
        'Hoi QISIR! We organiseren volgende week vrijdag een teamlunch voor 14 personen in Amsterdam-West. Kunnen we twee grote Verwenboxen bestellen?',
    },
  },
  {
    id: 'demo-msg-2',
    is_read: true,
    created_at: '2026-12-12T16:15:00Z',
    form_data: {
      Naam: 'Thomas de Vries',
      'E-mailadres': 'thomas@voorbeeld.nl',
      'Waar gaat je bericht over?': 'Allergie of dieetwens',
      Bericht:
        'Hebben jullie ook een glutenvrije variant van de salades beschikbaar voor afhalen?',
    },
  },
]

function formatDutchDate(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return iso
  return new Intl.DateTimeFormat('nl-NL', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

function isEmailValue(val: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim())
}

function isPhoneValue(key: string, val: string): boolean {
  return (
    /telefoon|phone|mobiel|tel/i.test(key) &&
    /^[+\d\s().-]{7,}$/.test(val.trim())
  )
}

export function MessagesTab({
  onToast,
  onUnreadCountChange,
}: MessagesTabProps) {
  const [messages, setMessages] = useState<ContactMessage[]>(() =>
    isSupabaseConfigured ? [] : DEMO_MESSAGES
  )
  const [loading, setLoading] = useState<boolean>(isSupabaseConfigured)
  const [error, setError] = useState<string | null>(null)
  const [filterMode, setFilterMode] = useState<'all' | 'unread'>('all')
  const [busyId, setBusyId] = useState<string | null>(null)
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)

  const syncUnreadCount = useCallback(
    (list: ContactMessage[]) => {
      onUnreadCountChange(list.filter((m) => !m.is_read).length)
    },
    [onUnreadCountChange]
  )

  const loadMessages = useCallback(async (): Promise<ContactMessage[]> => {
    if (!supabase) return DEMO_MESSAGES

    const { data, error: fetchError } = await supabase
      .from('contact_messages')
      .select('*')
      .order('created_at', { ascending: false })

    if (fetchError) throw fetchError

    return (data ?? []).map((row) => ({
      id: String(row.id),
      form_data:
        row.form_data && typeof row.form_data === 'object'
          ? (row.form_data as Record<string, unknown>)
          : {},
      is_read: Boolean(row.is_read),
      created_at: String(row.created_at ?? ''),
    }))
  }, [])

  const refreshMessages = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase) {
      syncUnreadCount(messages)
      return
    }

    setLoading(true)
    setError(null)
    try {
      const list = await loadMessages()
      setMessages(list)
      syncUnreadCount(list)
    } catch (err) {
      console.error('Fout bij ophalen contactberichten:', err)
      setError(
        'Kon de ingezonden berichten niet ophalen uit Supabase. Controleer of de tabel contact_messages bestaat.'
      )
    } finally {
      setLoading(false)
    }
  }, [loadMessages, messages, syncUnreadCount])

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      syncUnreadCount(DEMO_MESSAGES)
      return
    }

    let active = true
    loadMessages()
      .then((list) => {
        if (!active) return
        setMessages(list)
        syncUnreadCount(list)
        setError(null)
      })
      .catch((err) => {
        if (!active) return
        console.error('Fout bij ophalen contactberichten:', err)
        setError(
          'Kon de ingezonden berichten niet ophalen uit Supabase. Controleer of de tabel contact_messages bestaat.'
        )
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [loadMessages, syncUnreadCount])

  const unreadCount = useMemo(
    () => messages.filter((m) => !m.is_read).length,
    [messages]
  )

  const visibleMessages = useMemo(
    () =>
      filterMode === 'unread'
        ? messages.filter((m) => !m.is_read)
        : messages,
    [messages, filterMode]
  )

  const handleToggleRead = async (msg: ContactMessage) => {
    const nextRead = !msg.is_read
    setBusyId(msg.id)
    setError(null)

    const nextList = messages.map((item) =>
      item.id === msg.id ? { ...item, is_read: nextRead } : item
    )
    setMessages(nextList)
    syncUnreadCount(nextList)

    if (!isSupabaseConfigured || !supabase) {
      setBusyId(null)
      onToast(
        nextRead
          ? 'Bericht gemarkeerd als gelezen.'
          : 'Bericht gemarkeerd als ongelezen.'
      )
      return
    }

    try {
      const { error: updateError } = await supabase
        .from('contact_messages')
        .update({ is_read: nextRead })
        .eq('id', msg.id)

      if (updateError) throw updateError

      onToast(
        nextRead
          ? 'Bericht gemarkeerd als gelezen.'
          : 'Bericht gemarkeerd als ongelezen.'
      )
    } catch (err) {
      setMessages(messages)
      syncUnreadCount(messages)
      console.error('Fout bij aanpassen leesstatus:', err)
      setError('Kon de leesstatus van dit bericht niet aanpassen.')
    } finally {
      setBusyId(null)
    }
  }

  const handleDelete = async (msg: ContactMessage) => {
    setBusyId(msg.id)
    setError(null)

    if (!isSupabaseConfigured || !supabase) {
      const nextList = messages.filter((item) => item.id !== msg.id)
      setMessages(nextList)
      syncUnreadCount(nextList)
      setConfirmDeleteId(null)
      setBusyId(null)
      onToast('Bericht verwijderd (demo-modus).')
      return
    }

    try {
      const { error: deleteError } = await supabase
        .from('contact_messages')
        .delete()
        .eq('id', msg.id)

      if (deleteError) throw deleteError

      const nextList = messages.filter((item) => item.id !== msg.id)
      setMessages(nextList)
      syncUnreadCount(nextList)
      setConfirmDeleteId(null)
      onToast('Bericht definitief verwijderd.')
    } catch (err) {
      console.error('Fout bij verwijderen bericht:', err)
      setError('Kon dit bericht niet verwijderen. Probeer het opnieuw.')
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="space-y-5">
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

      {/* Filter & Refresh Header */}
      <div className="qisir-card flex flex-wrap items-center justify-between gap-3 rounded-3xl p-4 sm:p-5">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setFilterMode('all')}
            className={`min-h-[42px] rounded-full px-4 py-2 text-sm font-semibold transition-all ${
              filterMode === 'all'
                ? 'btn-qisir-primary'
                : 'border border-[#E6E2D6] bg-[#FAF9F5] text-[#1A2622]'
            }`}
          >
            Alle berichten ({messages.length})
          </button>
          <button
            type="button"
            onClick={() => setFilterMode('unread')}
            className={`min-h-[42px] rounded-full px-4 py-2 text-sm font-semibold transition-all ${
              filterMode === 'unread'
                ? 'btn-qisir-primary'
                : 'border border-[#E6E2D6] bg-[#FAF9F5] text-[#1A2622]'
            }`}
          >
            Ongelezen ({unreadCount})
          </button>
        </div>

        <button
          type="button"
          onClick={() => void refreshMessages()}
          disabled={loading}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-2xl border border-[#E6E2D6] bg-[#FAF9F5] px-4 py-2 text-sm font-semibold text-[#1A2622] hover:border-[#259B8A]/45"
        >
          <RefreshCw
            className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`}
            aria-hidden="true"
          />
          <span>Vernieuwen</span>
        </button>
      </div>

      {/* Messages List */}
      {loading ? (
        <div className="space-y-4">
          {[0, 1, 2].map((idx) => (
            <div
              key={idx}
              className="rounded-3xl border border-[#E8E4D9] bg-white p-5 space-y-3"
            >
              <div className="qisir-skeleton h-5 w-40 rounded-md" />
              <div className="qisir-skeleton h-4 w-full rounded-md" />
              <div className="qisir-skeleton h-4 w-2/3 rounded-md" />
            </div>
          ))}
        </div>
      ) : visibleMessages.length === 0 ? (
        <div className="qisir-card rounded-3xl p-10 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FAF9F5] text-[#259B8A]">
            <Inbox className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="mt-4 font-display text-2xl font-medium text-[#1A2622]">
            {filterMode === 'unread'
              ? 'Geen ongelezen berichten'
              : 'Nog geen ingezonden berichten'}
          </h2>
          <p className="mt-2 text-sm text-[#51635C]">
            {filterMode === 'unread'
              ? 'Alle berichten zijn gelezen.'
              : 'Zodra een bezoeker het contactformulier op /contact invult, verschijnt het bericht hier.'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {visibleMessages.map((msg) => {
            const entries = Object.entries(msg.form_data)
            const isDeletingThis = confirmDeleteId === msg.id

            return (
              <article
                key={msg.id}
                className={`qisir-card rounded-3xl p-5 sm:p-6 transition-all ${
                  msg.is_read
                    ? 'bg-white'
                    : 'border-[#259B8A]/45 bg-white ring-1 ring-[#259B8A]/15'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFECE2] pb-3.5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    {!msg.is_read ? (
                      <span className="bg-qisir-gradient inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold text-white">
                        <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Ongelezen</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FAF9F5] px-3 py-1 text-xs font-semibold text-[#51635C] ring-1 ring-[#E6E2D6]">
                        <CheckCheck className="h-3.5 w-3.5 text-[#259B8A]" aria-hidden="true" />
                        <span>Gelezen</span>
                      </span>
                    )}
                    <time
                      dateTime={msg.created_at}
                      className="text-xs font-medium text-[#51635C]"
                    >
                      {formatDutchDate(msg.created_at)}
                    </time>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={busyId === msg.id}
                      onClick={() => void handleToggleRead(msg)}
                      className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#D8D3C5] bg-white px-3.5 py-2 text-xs font-semibold text-[#1A2622] transition-colors hover:border-[#259B8A] hover:text-[#259B8A] disabled:opacity-50"
                    >
                      {msg.is_read ? (
                        <>
                          <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Markeer ongelezen</span>
                        </>
                      ) : (
                        <>
                          <MailOpen className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Markeer gelezen</span>
                        </>
                      )}
                    </button>

                    {isDeletingThis ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={busyId === msg.id}
                          onClick={() => void handleDelete(msg)}
                          className="min-h-[42px] rounded-xl bg-red-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-60"
                        >
                          Bevestig wissen
                        </button>
                        <button
                          type="button"
                          disabled={busyId === msg.id}
                          onClick={() => setConfirmDeleteId(null)}
                          className="min-h-[42px] rounded-xl border border-[#D8D3C5] bg-white px-3 py-2 text-xs font-semibold text-[#51635C]"
                        >
                          Annuleren
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={busyId === msg.id}
                        onClick={() => setConfirmDeleteId(msg.id)}
                        aria-label="Bericht verwijderen"
                        className="inline-flex min-h-[42px] min-w-[42px] items-center justify-center rounded-xl border border-[#E6E2D6] bg-white px-3 py-2 text-xs font-semibold text-[#51635C] hover:border-red-200 hover:bg-red-50 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Form Data Rows */}
                <dl className="mt-4 space-y-3 text-sm">
                  {entries.map(([key, rawVal]) => {
                    const value = String(rawVal ?? '').trim()
                    return (
                      <div
                        key={key}
                        className="grid gap-1 sm:grid-cols-12 sm:gap-4"
                      >
                        <dt className="font-semibold text-[#1A2622] sm:col-span-4">
                          {key}
                        </dt>
                        <dd className="whitespace-pre-line break-words text-[#51635C] sm:col-span-8">
                          {!value ? (
                            <span className="italic opacity-70">
                              (niet ingevuld)
                            </span>
                          ) : isEmailValue(value) ? (
                            <a
                              href={`mailto:${value}`}
                              className="font-medium text-[#259B8A] underline underline-offset-2"
                            >
                              {value}
                            </a>
                          ) : isPhoneValue(key, value) ? (
                            <a
                              href={`tel:${value.replace(/[^+\d]/g, '')}`}
                              className="font-medium text-[#259B8A] underline underline-offset-2"
                            >
                              {value}
                            </a>
                          ) : (
                            value
                          )}
                        </dd>
                      </div>
                    )
                  })}
                </dl>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}
