// Daily "unbilled work" email to Michael + Carol — PURE (no I/O) so it's
// testable. The cron (api/cron/daily-notifications) loads the jobs, calls
// this, and sends. Nothing to send → null (no email on a clean day).

import {
  EMAIL_MIN_DAYS, STAGE_LABELS, STAGE_NEXT_STEP, summariseUnbilled,
  type UnbilledJob, type UnbilledStage,
} from './unbilled-jobs'

export const UNBILLED_DIGEST_RECIPIENTS = ['michael@sano.nz', 'carol@sano.nz']

const esc = (s: string) => s
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&#39;')

const money = (n: number) => new Intl.NumberFormat('en-NZ', { style: 'currency', currency: 'NZD' }).format(n)

const fmtDate = (ymd: string) => new Date(`${ymd}T12:00:00Z`).toLocaleDateString('en-NZ', {
  weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC',
})

const STAGES: UnbilledStage[] = ['not_invoiced', 'invoice_draft', 'not_done']

export function buildUnbilledDigestEmail(
  all: UnbilledJob[],
  siteUrl: string,
): { subject: string; html: string; text: string; count: number } | null {
  const jobs = all.filter((j) => j.daysPast >= EMAIL_MIN_DAYS)
  if (jobs.length === 0) return null

  const base = siteUrl.replace(/\/$/, '')
  const s = summariseUnbilled(jobs)
  const plural = jobs.length === 1 ? 'job' : 'jobs'
  const subject = `Unbilled work: ${jobs.length} past ${plural} not invoiced${s.knownValue > 0 ? ` (${money(s.knownValue)})` : ''}`

  const linkFor = (j: UnbilledJob) => j.stage === 'invoice_draft' && j.invoiceId
    ? `${base}/portal/invoices/${j.invoiceId}`
    : `${base}/portal/jobs/${j.id}`

  const sections = STAGES.map((stage) => {
    const rows = jobs.filter((j) => j.stage === stage)
    if (rows.length === 0) return ''
    const trs = rows.map((j) => `
      <tr>
        <td style="padding:6px 8px;border-bottom:1px solid #e5e7eb"><a href="${esc(linkFor(j))}" style="color:#3d5a45;font-weight:600">${esc(j.invoiceNumber ?? j.jobNumber)}</a></td>
        <td style="padding:6px 8px;border-bottom:1px solid #e5e7eb">${esc(j.clientName)}</td>
        <td style="padding:6px 8px;border-bottom:1px solid #e5e7eb">${esc(j.address ?? '—')}</td>
        <td style="padding:6px 8px;border-bottom:1px solid #e5e7eb;white-space:nowrap">${esc(fmtDate(j.scheduledDate))} · ${j.daysPast} days ago</td>
        <td style="padding:6px 8px;border-bottom:1px solid #e5e7eb;text-align:right;white-space:nowrap">${j.jobPrice != null ? esc(money(j.jobPrice)) : '<em>no price</em>'}</td>
      </tr>`).join('')
    return `
      <h3 style="margin:20px 0 4px;font-size:15px;color:#1f2937">${esc(STAGE_LABELS[stage])} (${rows.length})</h3>
      <p style="margin:0 0 6px;color:#6b7280;font-size:13px">Next: ${esc(STAGE_NEXT_STEP[stage])}.</p>
      <table style="border-collapse:collapse;font-size:13px;width:100%">${trs}</table>`
  }).join('')

  const html = `
    <div style="font-family:Arial,sans-serif;color:#1f2937;max-width:760px">
      <p>These jobs are ${EMAIL_MIN_DAYS}+ days past their date and haven't been billed yet.</p>
      ${sections}
      <p style="margin-top:20px">Free job (family, re-clean, test)? Open it and tap <strong>No charge</strong> so it stops showing here.</p>
      <p><a href="${esc(base)}/portal/alerts#unbilled" style="color:#3d5a45;font-weight:600">Open Unbilled work in the portal</a></p>
    </div>`

  const text = [
    `These jobs are ${EMAIL_MIN_DAYS}+ days past their date and haven't been billed yet.`,
    ...STAGES.flatMap((stage) => {
      const rows = jobs.filter((j) => j.stage === stage)
      if (rows.length === 0) return []
      return [
        '',
        `${STAGE_LABELS[stage]} (${rows.length}) — next: ${STAGE_NEXT_STEP[stage]}`,
        ...rows.map((j) => `- ${j.invoiceNumber ?? j.jobNumber} · ${j.clientName} · ${j.address ?? '—'} · ${j.scheduledDate} (${j.daysPast} days) · ${j.jobPrice != null ? money(j.jobPrice) : 'no price'}`),
      ]
    }),
    '',
    `Open: ${base}/portal/alerts#unbilled`,
  ].join('\n')

  return { subject, html, text, count: jobs.length }
}
