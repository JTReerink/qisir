import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertCircle,
  ExternalLink,
  FilePlus2,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
} from 'lucide-react'
import { useSiteSettings } from '../../context/siteSettingsStore'
import {
  deleteSiteImageFromStorage,
  isSupabaseConfigured,
  supabase,
  uploadSiteImage,
} from '../../lib/supabase'
import { normalizeCustomPage, type CustomPage } from '../../types/siteSettings'
import { PageFormModal, type PageFormSubmitData } from './PageFormModal'

interface PagesTabProps {
  onToast: (message: string) => void
}

function formatPagesError(err: unknown): string {
  const msg = err instanceof Error ? err.message : String(err ?? '')
  if (
    msg.includes('does not exist') ||
    msg.includes('schema cache') ||
    msg.includes('PGRST205')
  ) {
    return 'De tabel "pages" bestaat nog niet in Supabase. Voer eenmalig supabase/upgrade_full_cms.sql uit in de Supabase SQL Editor.'
  }
  if (msg.includes('duplicate key') || msg.includes('pages_slug_key')) {
    return 'Er bestaat al een pagina met dit webadres (URL). Kies een uniek adres.'
  }
  return msg || 'Actie is mislukt. Probeer het opnieuw.'
}

export function PagesTab({ onToast }: PagesTabProps) {
  const { pages: contextPages, refreshPages, setLocalPages } = useSiteSettings()
  const [pages, setPages] = useState<CustomPage[]>(() =>
    isSupabaseConfigured ? [] : contextPages
  )
  const [loading, setLoading] = useState<boolean>(isSupabaseConfigured)
  const [error, setError] = useState<string | null>(null)

  const [modalOpen, setModalOpen] = useState(false)
  const [editingPage, setEditingPage] = useState<CustomPage | null>(null)
  const [saving, setSaving] = useState(false)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)

  const loadAllPages = useCallback(async (): Promise<CustomPage[]> => {
    if (!supabase) return contextPages

    const { data, error: fetchError } = await supabase
      .from('pages')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: true })

    if (fetchError) throw fetchError

    return (data ?? []).map((row) =>
      normalizeCustomPage(row as Record<string, unknown>)
    )
  }, [contextPages])

  const fetchPagesList = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase) return
    setLoading(true)
    setError(null)
    try {
      const list = await loadAllPages()
      setPages(list)
    } catch (err) {
      setError(formatPagesError(err))
    } finally {
      setLoading(false)
    }
  }, [loadAllPages])

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return

    let active = true
    loadAllPages()
      .then((list) => {
        if (!active) return
        setPages(list)
        setError(null)
      })
      .catch((err) => {
        if (!active) return
        setError(formatPagesError(err))
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [loadAllPages])

  const handleTogglePublished = async (page: CustomPage) => {
    const nextVal = !page.is_published
    setBusyId(page.id)
    setError(null)

    const nextList = pages.map((p) =>
      p.id === page.id ? { ...p, is_published: nextVal } : p
    )
    setPages(nextList)

    if (!isSupabaseConfigured || !supabase) {
      setLocalPages(nextList.filter((p) => p.is_published))
      setBusyId(null)
      onToast(
        `"${page.title}" is nu ${nextVal ? 'gepubliceerd' : 'opgeslagen als concept'}.`
      )
      return
    }

    try {
      const { error: updateError } = await supabase
        .from('pages')
        .update({ is_published: nextVal })
        .eq('id', page.id)

      if (updateError) throw updateError

      await refreshPages()
      onToast(
        `"${page.title}" is nu ${nextVal ? 'gepubliceerd' : 'opgeslagen als concept'}.`
      )
    } catch (err) {
      setPages(pages)
      setError(formatPagesError(err))
    } finally {
      setBusyId(null)
    }
  }

  const handleFormSubmit = async ({
    payload,
    compressedImage,
    removeExistingImage,
  }: PageFormSubmitData) => {
    setSaving(true)
    setError(null)

    if (!isSupabaseConfigured || !supabase) {
      const nextImg = compressedImage
        ? URL.createObjectURL(compressedImage.file)
        : removeExistingImage
          ? null
          : editingPage?.image_url ?? null

      let nextList: CustomPage[]
      if (editingPage) {
        nextList = pages.map((p) =>
          p.id === editingPage.id
            ? { ...p, ...payload, image_url: nextImg }
            : p
        )
        onToast(`Pagina "${payload.title}" bijgewerkt (demo-modus).`)
      } else {
        const created: CustomPage = {
          id: `demo-page-${Date.now()}`,
          ...payload,
          image_url: nextImg,
          created_at: new Date().toISOString(),
        }
        nextList = [...pages, created]
        onToast(`Pagina "${payload.title}" aangemaakt (demo-modus).`)
      }

      setPages(nextList)
      setLocalPages(nextList.filter((p) => p.is_published))
      setSaving(false)
      setModalOpen(false)
      setEditingPage(null)
      return
    }

    let uploadedUrl: string | null = null
    const oldImageUrl = editingPage?.image_url ?? null

    try {
      if (compressedImage) {
        const res = await uploadSiteImage(compressedImage.file, 'page')
        uploadedUrl = res.publicUrl
      }

      const finalImageUrl = uploadedUrl
        ? uploadedUrl
        : removeExistingImage
          ? null
          : oldImageUrl

      const writeBody = {
        ...payload,
        image_url: finalImageUrl,
      }

      if (editingPage) {
        const { error: updateError } = await supabase
          .from('pages')
          .update(writeBody)
          .eq('id', editingPage.id)

        if (updateError) throw updateError

        if (oldImageUrl && (uploadedUrl || removeExistingImage)) {
          await deleteSiteImageFromStorage(oldImageUrl)
        }

        onToast(`Pagina "${payload.title}" is opgeslagen!`)
      } else {
        const { error: insertError } = await supabase
          .from('pages')
          .insert(writeBody)

        if (insertError) throw insertError

        onToast(`Pagina "${payload.title}" is aangemaakt!`)
      }

      await fetchPagesList()
      await refreshPages()
      setModalOpen(false)
      setEditingPage(null)
    } catch (err) {
      if (uploadedUrl) await deleteSiteImageFromStorage(uploadedUrl)
      throw new Error(formatPagesError(err))
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (page: CustomPage) => {
    setBusyId(page.id)
    setError(null)

    if (!isSupabaseConfigured || !supabase) {
      const nextList = pages.filter((p) => p.id !== page.id)
      setPages(nextList)
      setLocalPages(nextList.filter((p) => p.is_published))
      setConfirmDeleteId(null)
      setBusyId(null)
      onToast(`Pagina "${page.title}" verwijderd (demo-modus).`)
      return
    }

    try {
      const { error: delError } = await supabase
        .from('pages')
        .delete()
        .eq('id', page.id)

      if (delError) throw delError

      if (page.image_url) {
        await deleteSiteImageFromStorage(page.image_url)
      }

      setPages((prev) => prev.filter((p) => p.id !== page.id))
      setConfirmDeleteId(null)
      await refreshPages()
      onToast(`Pagina "${page.title}" is verwijderd.`)
    } catch (err) {
      setError(formatPagesError(err))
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

      {/* Header + Add Page Button */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-medium text-[#1A2622]">
            Extra pagina&apos;s
          </h2>
          <p className="mt-0.5 text-sm text-[#51635C]">
            Voeg zelf nieuwe pagina&apos;s toe (zoals <strong>Over ons</strong>,{' '}
            <strong>Catering</strong> of <strong>Veelgestelde vragen</strong>) en
            kies of ze in het menu en de footer verschijnen.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void fetchPagesList()}
            disabled={loading}
            aria-label="Pagina's vernieuwen"
            className="inline-flex min-h-[48px] items-center justify-center rounded-2xl border border-[#E6E2D6] bg-white px-3.5 text-[#1A2622] hover:border-[#259B8A]/45"
          >
            <RefreshCw
              className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
          </button>

          <button
            type="button"
            id="admin-add-page-btn"
            onClick={() => {
              setEditingPage(null)
              setModalOpen(true)
            }}
            className="btn-qisir-primary inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-2xl px-5 py-2.5 text-sm font-semibold sm:flex-initial"
          >
            <Plus className="h-4.5 w-4.5" aria-hidden="true" />
            <span>Nieuwe pagina</span>
          </button>
        </div>
      </div>

      {/* Pages List */}
      {loading ? (
        <div className="space-y-3">
          {[0, 1].map((idx) => (
            <div
              key={idx}
              className="rounded-3xl border border-[#E8E4D9] bg-white p-5 space-y-2.5"
            >
              <div className="qisir-skeleton h-5 w-44 rounded-md" />
              <div className="qisir-skeleton h-4 w-1/2 rounded-md" />
            </div>
          ))}
        </div>
      ) : pages.length === 0 ? (
        <div className="qisir-card rounded-3xl p-10 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FAF9F5] text-[#259B8A]">
            <FilePlus2 className="h-6 w-6" aria-hidden="true" />
          </div>
          <h3 className="mt-4 font-display text-2xl font-medium text-[#1A2622]">
            Nog geen extra pagina&apos;s
          </h3>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#51635C]">
            Wil je bijvoorbeeld een aparte <strong>Over ons</strong>-pagina of een
            pagina over <strong>Verwenboxen &amp; Catering</strong>? Klik op de
            knop hieronder om je eerste eigen pagina aan te maken.
          </p>
          <button
            type="button"
            onClick={() => {
              setEditingPage(null)
              setModalOpen(true)
            }}
            className="btn-qisir-primary mt-6 inline-flex min-h-[48px] items-center gap-2 rounded-2xl px-6 py-2.5 text-sm font-semibold"
          >
            <Plus className="h-4.5 w-4.5" aria-hidden="true" />
            <span>Eerste pagina maken</span>
          </button>
        </div>
      ) : (
        <div className="space-y-3.5">
          {pages.map((page) => {
            const isConfirmingDelete = confirmDeleteId === page.id
            return (
              <article
                key={page.id}
                className={`qisir-card rounded-3xl p-4 sm:p-5 ${
                  page.is_published ? '' : 'bg-[#FAF9F5]/85'
                }`}
              >
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <code className="rounded-full bg-[#FAF9F5] px-2.5 py-0.5 text-xs font-semibold text-[#1C7C6E] ring-1 ring-[#E6E2D6]">
                        /{page.slug}
                      </code>
                      {page.show_in_nav && (
                        <span className="rounded-full bg-[#259B8A]/10 px-2.5 py-0.5 text-xs font-medium text-[#1C7C6E]">
                          In menu
                        </span>
                      )}
                      {page.show_in_footer && (
                        <span className="rounded-full bg-[#FAF9F5] px-2.5 py-0.5 text-xs font-medium text-[#51635C] ring-1 ring-[#E6E2D6]">
                          In footer
                        </span>
                      )}
                    </div>

                    <h3 className="mt-1.5 font-display text-xl font-medium text-[#1A2622]">
                      {page.title}
                    </h3>

                    {page.subtitle && (
                      <p className="mt-1 line-clamp-2 text-sm text-[#51635C]">
                        {page.subtitle}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-[#EFECE2] pt-3.5 md:shrink-0 md:border-t-0 md:pt-0">
                    {/* Published Switch */}
                    <div className="flex items-center gap-2.5 rounded-2xl bg-[#FAF9F5] px-3.5 py-2 ring-1 ring-[#E6E2D6]">
                      <span
                        className={`text-xs font-semibold ${
                          page.is_published
                            ? 'text-[#1C7C6E]'
                            : 'text-[#51635C]'
                        }`}
                      >
                        {page.is_published ? 'Gepubliceerd' : 'Concept'}
                      </span>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={page.is_published}
                        disabled={busyId === page.id}
                        onClick={() => void handleTogglePublished(page)}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                          page.is_published ? 'bg-[#259B8A]' : 'bg-[#D5D0C3]'
                        }`}
                      >
                        <span
                          className={`inline-block h-4.5 w-4.5 transform rounded-full bg-white shadow-xs transition-transform ${
                            page.is_published
                              ? 'translate-x-5.5'
                              : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>

                    <div className="flex items-center gap-2">
                      {page.is_published && (
                        <Link
                          to={`/${page.slug}`}
                          className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#E6E2D6] bg-white px-3 py-2 text-xs font-semibold text-[#51635C] hover:border-[#259B8A] hover:text-[#1A2622]"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                          <span>Bekijken</span>
                        </Link>
                      )}

                      <button
                        type="button"
                        onClick={() => {
                          setEditingPage(page)
                          setModalOpen(true)
                        }}
                        className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#D8D3C5] bg-white px-3.5 py-2 text-xs font-semibold text-[#1A2622] hover:border-[#259B8A]"
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Bewerken</span>
                      </button>

                      {isConfirmingDelete ? (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={busyId === page.id}
                            onClick={() => void handleDelete(page)}
                            className="min-h-[42px] rounded-xl bg-red-600 px-3 py-2 text-xs font-semibold text-white hover:bg-red-700"
                          >
                            Wissen
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="min-h-[42px] rounded-xl border border-[#D8D3C5] bg-white px-2.5 py-2 text-xs font-semibold text-[#51635C]"
                          >
                            Annuleer
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(page.id)}
                          aria-label={`${page.title} verwijderen`}
                          className="inline-flex min-h-[42px] min-w-[42px] items-center justify-center rounded-xl border border-[#E6E2D6] bg-white text-[#51635C] hover:border-red-200 hover:bg-red-50 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}

      {modalOpen && (
        <PageFormModal
          key={editingPage ? editingPage.id : 'new-page'}
          editingPage={editingPage}
          saving={saving}
          onClose={() => {
            if (!saving) {
              setModalOpen(false)
              setEditingPage(null)
            }
          }}
          onSubmit={handleFormSubmit}
        />
      )}
    </div>
  )
}
