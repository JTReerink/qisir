interface AssetsFetcher {
  fetch: (input: Request | string | URL) => Promise<Response>
}

interface WorkerEnv {
  ASSETS?: AssetsFetcher
  SUPABASE_URL?: string
  VITE_SUPABASE_URL?: string
  SUPABASE_SERVICE_ROLE_KEY?: string
  CONTACT_FALLBACK_EMAIL?: string
  RESEND_API_KEY?: string
  RESEND_FROM_EMAIL?: string
}

interface SubmittedField {
  id?: string
  label?: string
  type?: string
  value?: string
}

interface ContactPayload {
  formData?: Record<string, unknown>
  fields?: SubmittedField[]
  honeypot?: string
  website?: string
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  })
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function isLikelyEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
}

async function fetchRecipientEmail(env: WorkerEnv): Promise<string | null> {
  const supabaseUrl = (env.SUPABASE_URL || env.VITE_SUPABASE_URL || '')
    .trim()
    .replace(/\/+$/, '')
  const serviceRoleKey = (env.SUPABASE_SERVICE_ROLE_KEY || '').trim()

  if (supabaseUrl && serviceRoleKey) {
    try {
      const restUrl = `${supabaseUrl}/rest/v1/private_settings?id=eq.1&select=contact_recipient_email`
      const res = await fetch(restUrl, {
        method: 'GET',
        headers: {
          apikey: serviceRoleKey,
          Authorization: `Bearer ${serviceRoleKey}`,
          Accept: 'application/json',
        },
      })

      if (res.ok) {
        const rows = (await res.json()) as Array<{
          contact_recipient_email?: string | null
        }>
        const dbEmail = rows?.[0]?.contact_recipient_email?.trim()
        if (dbEmail && isLikelyEmail(dbEmail)) {
          return dbEmail
        }
      } else {
        console.warn(
          'Supabase private_settings ophalen mislukt met status:',
          res.status
        )
      }
    } catch (err) {
      console.warn('Fout bij ophalen contact_recipient_email uit Supabase:', err)
    }
  }

  const fallback = (env.CONTACT_FALLBACK_EMAIL || '').trim()
  return fallback && isLikelyEmail(fallback) ? fallback : null
}

function normalizeEntries(payload: ContactPayload): {
  entries: Array<{ label: string; value: string; type?: string }>
  replyTo?: string
  senderName?: string
} {
  const entries: Array<{ label: string; value: string; type?: string }> = []

  if (Array.isArray(payload.fields) && payload.fields.length > 0) {
    for (const f of payload.fields) {
      const label = String(f.label ?? f.id ?? 'Veld').trim()
      const value = String(f.value ?? '').trim()
      entries.push({ label, value, type: f.type })
    }
  } else if (payload.formData && typeof payload.formData === 'object') {
    for (const [k, v] of Object.entries(payload.formData)) {
      entries.push({
        label: String(k).trim(),
        value: String(v ?? '').trim(),
      })
    }
  }

  let replyTo: string | undefined
  let senderName: string | undefined

  for (const entry of entries) {
    if (!replyTo && entry.value && (entry.type === 'email' || isLikelyEmail(entry.value))) {
      if (isLikelyEmail(entry.value)) {
        replyTo = entry.value.trim()
      }
    }
    if (!senderName && entry.value && /naam|name/i.test(entry.label)) {
      senderName = entry.value.trim()
    }
  }

  return { entries, replyTo, senderName }
}

function buildEmailHtml(
  entries: Array<{ label: string; value: string }>
): string {
  const rowsHtml = entries
    .map(
      ({ label, value }) => `
      <tr>
        <td style="padding:10px 14px;border-bottom:1px solid #EFECE2;font-weight:600;color:#1A2622;vertical-align:top;width:36%;font-size:14px;">
          ${escapeHtml(label)}
        </td>
        <td style="padding:10px 14px;border-bottom:1px solid #EFECE2;color:#33443E;vertical-align:top;font-size:14px;white-space:pre-wrap;">
          ${value ? escapeHtml(value) : '<span style="color:#8A9993;">(niet ingevuld)</span>'}
        </td>
      </tr>`
    )
    .join('')

  return `<!doctype html>
<html lang="nl">
  <body style="margin:0;padding:24px;background-color:#FAF9F5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#1A2622;">
    <div style="max-width:600px;margin:0 auto;background:#FFFFFF;border:1px solid #E6E2D6;border-radius:18px;overflow:hidden;">
      <div style="background:linear-gradient(125deg,#259B8A 0%,#BFC849 100%);padding:20px 24px;color:#FFFFFF;">
        <div style="font-size:12px;letter-spacing:0.18em;text-transform:uppercase;opacity:0.9;">QISIR Amsterdam</div>
        <h1 style="margin:6px 0 0;font-size:22px;font-weight:500;">Nieuw bericht via het contactformulier</h1>
      </div>
      <div style="padding:20px 24px;">
        <table style="width:100%;border-collapse:collapse;">
          <tbody>${rowsHtml}</tbody>
        </table>
      </div>
      <div style="padding:14px 24px;background:#FAF9F5;border-top:1px solid #EFECE2;font-size:12px;color:#51635C;">
        Dit bericht is ook opgeslagen in het QISIR Admin Dashboard onder <strong>Berichten</strong>.
      </div>
    </div>
  </body>
</html>`
}

function buildEmailText(
  entries: Array<{ label: string; value: string }>
): string {
  const lines = entries.map(
    ({ label, value }) => `${label}: ${value || '(niet ingevuld)'}`
  )
  return `Nieuw bericht via QISIR Amsterdam\n\n${lines.join('\n')}\n`
}

async function handleContactPost(
  request: Request,
  env: WorkerEnv
): Promise<Response> {
  let payload: ContactPayload
  try {
    payload = (await request.json()) as ContactPayload
  } catch {
    return jsonResponse(
      { ok: false, emailSent: false, error: 'Ongeldige JSON-aanvraag.' },
      400
    )
  }

  // Anti-spam honeypot check
  const hp = String(payload.honeypot ?? payload.website ?? '').trim()
  if (hp.length > 0) {
    return jsonResponse({ ok: true, emailSent: false }, 200)
  }

  const { entries, replyTo, senderName } = normalizeEntries(payload)
  if (entries.length === 0) {
    return jsonResponse(
      { ok: false, emailSent: false, error: 'Geen formuliergegevens ontvangen.' },
      400
    )
  }

  const resendApiKey = (env.RESEND_API_KEY || '').trim()
  if (!resendApiKey) {
    return jsonResponse(
      {
        ok: true,
        emailSent: false,
        reason: 'RESEND_API_KEY not configured',
      },
      200
    )
  }

  const recipientEmail = await fetchRecipientEmail(env)
  if (!recipientEmail) {
    return jsonResponse(
      {
        ok: true,
        emailSent: false,
        reason: 'No recipient email configured',
      },
      200
    )
  }

  const fromEmail =
    (env.RESEND_FROM_EMAIL || '').trim() ||
    'QISIR Amsterdam <onboarding@resend.dev>'

  const subject = senderName
    ? `Nieuw contactbericht van ${senderName} — QISIR Amsterdam`
    : 'Nieuw contactbericht — QISIR Amsterdam'

  const resendBody: Record<string, unknown> = {
    from: fromEmail,
    to: [recipientEmail],
    subject,
    html: buildEmailHtml(entries),
    text: buildEmailText(entries),
  }

  if (replyTo) {
    resendBody.reply_to = replyTo
  }

  const resendResponse = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${resendApiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(resendBody),
  })

  if (!resendResponse.ok) {
    const errText = await resendResponse.text().catch(() => '')
    console.error('Resend API fout:', resendResponse.status, errText)
    return jsonResponse(
      {
        ok: false,
        emailSent: false,
        error: 'E-mail versturen via Resend is mislukt.',
      },
      502
    )
  }

  return jsonResponse({ ok: true, emailSent: true }, 200)
}

export default {
  async fetch(request: Request, env: WorkerEnv): Promise<Response> {
    const url = new URL(request.url)

    if (url.pathname === '/api/contact') {
      if (request.method === 'OPTIONS') {
        return new Response(null, { status: 204 })
      }
      if (request.method !== 'POST') {
        return jsonResponse(
          { ok: false, error: 'Alleen POST-verzoeken zijn toegestaan.' },
          405
        )
      }
      return handleContactPost(request, env)
    }

    if (env.ASSETS) {
      return env.ASSETS.fetch(request)
    }

    return new Response('Not Found', { status: 404 })
  },
}
