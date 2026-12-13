import { useEffect, useState, type ReactNode } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { useSiteSettings } from '../context/siteSettingsStore'
import { normalizeExternalUrl } from '../types/siteSettings'

function renderInlineBold(text: string): ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*)/g)
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-[#1A2622]">
          {part.slice(2, -2)}
        </strong>
      )
    }
    return part
  })
}

/**
 * Safely renders client-authored text with lightweight formatting:
 * - Lines starting with `## ` become section subheadings
 * - Consecutive lines starting with `- ` or `* ` become bullet lists
 * - `**bold**` renders bold text
 * - Blank lines separate paragraphs
 */
function FormattedPageContent({ content }: { content: string }) {
  const blocks = content
    .replace(/\r\n/g, '\n')
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter(Boolean)

  if (blocks.length === 0) return null

  return (
    <div className="space-y-5 text-base leading-relaxed text-[#51635C]">
      {blocks.map((block, bIdx) => {
        const lines = block
          .split('\n')
          .map((l) => l.trim())
          .filter(Boolean)

        if (lines.length === 1 && lines[0].startsWith('## ')) {
          return (
            <h2
              key={bIdx}
              className="pt-2 font-display text-2xl font-normal tracking-tight text-[#1A2622] sm:text-3xl"
            >
              {lines[0].slice(3).trim()}
            </h2>
          )
        }

        const isList = lines.every(
          (l) => l.startsWith('- ') || l.startsWith('* ')
        )
        if (isList) {
          return (
            <ul key={bIdx} className="space-y-2 pl-1">
              {lines.map((line, lIdx) => (
                <li key={lIdx} className="flex items-start gap-2.5">
                  <span
                    className="bg-qisir-gradient mt-2 h-2 w-2 shrink-0 rounded-full"
                    aria-hidden="true"
                  />
                  <span>{renderInlineBold(line.slice(2).trim())}</span>
                </li>
              ))}
            </ul>
          )
        }

        return (
          <p key={bIdx} className="whitespace-pre-line">
            {renderInlineBold(block)}
          </p>
        )
      })}
    </div>
  )
}

export function CustomPageView() {
  const { slug } = useParams<{ slug: string }>()
  const { settings, pages, pagesLoading } = useSiteSettings()
  const [imgError, setImgError] = useState(false)

  const normalizedSlug = (slug ?? '').trim().toLowerCase()
  const page = pages.find(
    (p) => p.is_published && p.slug.toLowerCase() === normalizedSlug
  )

  useEffect(() => {
    if (page) {
      document.title = `${page.title} — ${settings.site_name}`
    } else if (!pagesLoading) {
      document.title = `Pagina niet gevonden — ${settings.site_name}`
    }
  }, [page, pagesLoading, settings.site_name])

  if (pagesLoading) {
    return (
      <div className="mx-auto max-w-4xl px-4 pt-10 pb-16 sm:px-6 lg:px-8">
        <div className="space-y-4" aria-busy="true">
          <div className="qisir-skeleton h-4 w-32 rounded-md" />
          <div className="qisir-skeleton h-12 w-2/3 rounded-xl" />
          <div className="qisir-skeleton h-5 w-4/5 rounded-lg" />
          <div className="qisir-skeleton mt-8 h-64 w-full rounded-3xl" />
        </div>
      </div>
    )
  }

  if (!page) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center sm:px-6">
        <div className="qisir-card rounded-[32px] p-8 sm:p-12">
          <p className="text-qisir-primary text-xs font-semibold tracking-[0.2em] uppercase">
            404
          </p>
          <h1 className="mt-2 font-display text-3xl font-light text-[#1A2622] sm:text-4xl">
            Pagina niet gevonden
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#51635C]">
            De pagina die je zoekt bestaat niet (meer) of is tijdelijk niet
            gepubliceerd.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/"
              className="btn-qisir-primary inline-flex min-h-[48px] items-center gap-2 rounded-full px-6 py-2.5 text-sm font-semibold"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Terug naar Home</span>
            </Link>
            <Link
              to="/menu"
              className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-[#D8D3C5] bg-white px-6 py-2.5 text-sm font-semibold text-[#1A2622] hover:border-[#259B8A]"
            >
              <span>Bekijk de menukaart</span>
            </Link>
          </div>
        </div>
      </div>
    )
  }

  const ctaLink = page.cta_link?.trim() ?? ''
  const ctaLabel = page.cta_label?.trim() ?? ''
  const showImage = Boolean(page.image_url && !imgError)

  return (
    <article className="mx-auto max-w-4xl px-4 pt-8 pb-16 sm:px-6 sm:pt-12 lg:px-8">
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
          {page.title}
        </h1>

        {page.subtitle && (
          <p className="mt-4 max-w-2xl whitespace-pre-line text-base leading-relaxed text-[#51635C] sm:text-lg">
            {page.subtitle}
          </p>
        )}
      </header>

      {showImage && (
        <div className="mt-8 overflow-hidden rounded-[28px] border border-[#E6E2D6] bg-white p-2.5 shadow-md shadow-[#1A2622]/6">
          <div className="aspect-[16/9] overflow-hidden rounded-[20px] bg-[#FAF9F5]">
            <img
              src={page.image_url!}
              alt={page.title}
              className="h-full w-full object-cover"
              onError={() => setImgError(true)}
            />
          </div>
        </div>
      )}

      {page.content.trim() && (
        <div className="qisir-card mt-8 rounded-[32px] p-6 sm:p-10">
          <FormattedPageContent content={page.content} />
        </div>
      )}

      {ctaLabel && ctaLink && (
        <div className="mt-8">
          {ctaLink.startsWith('/') ? (
            <Link
              to={ctaLink}
              className="btn-qisir-primary inline-flex min-h-[50px] items-center gap-2 rounded-full px-7 py-3 text-base font-semibold"
            >
              <span>{ctaLabel}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          ) : (
            <a
              href={normalizeExternalUrl(ctaLink)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-qisir-primary inline-flex min-h-[50px] items-center gap-2 rounded-full px-7 py-3 text-base font-semibold"
            >
              <span>{ctaLabel}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
          )}
        </div>
      )}
    </article>
  )
}
