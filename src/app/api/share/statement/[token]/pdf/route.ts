import { NextRequest, NextResponse } from 'next/server'
import { getServiceSupabase } from '@/lib/supabase-service'
import { sanitizePdfFilename } from '@/lib/pdf/sanitize-filename'
import { renderPdfFromUrl, RenderPdfError, type RenderPdfTimings } from '@/lib/pdf/render-pdf'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

export async function GET(request: NextRequest, { params }: { params: { token: string } }) {
  const { data: st } = await getServiceSupabase()
    .from('statements')
    .select('statement_number')
    .eq('share_token', params.token)
    .maybeSingle()
  if (!st) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const url = new URL(request.url)
  const timings: RenderPdfTimings = { launchMs: 0, gotoMs: 0, captures: 0, captureMs: 0 }
  try {
    const buffer = await renderPdfFromUrl(`${url.origin}/share/statement/${params.token}?pdf=1`, { anchorClosingBlock: true, timings })
    const filename = `${sanitizePdfFilename(`Sano Statement - ${st.statement_number}`)}.pdf`
    return new NextResponse(Buffer.from(buffer), {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${filename}"; filename*=UTF-8''${encodeURIComponent(filename)}`,
        'Cache-Control': 'no-store',
        // Where the render time went — PDFs must fit inside the send time limit.
        'Server-Timing': `launch;dur=${timings.launchMs}, goto;dur=${timings.gotoMs}, capture;dur=${timings.captureMs};desc="${timings.captures} captures"`,
      },
    })
  } catch (err) {
    if (err instanceof RenderPdfError) return NextResponse.json({ error: err.message }, { status: err.status })
    const message = err instanceof Error ? err.message : 'Unknown error'
    return NextResponse.json({ error: `PDF generation failed: ${message}` }, { status: 500 })
  }
}
