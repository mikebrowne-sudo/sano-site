// Focused tests for the urgent fixes in InvoiceDocument:
//   1. client_reference renders as a dedicated row in the document
//      meta-grid header (next to Invoice # / Issued / Due) when set.
//   2. The Issued date falls back to invoice.created_at when
//      invoice.date_issued is null — covers PDFs downloaded outside
//      the send-flow's pre-render stamp.
//   3. The reference is removed from the "Billed to" address block
//      so it doesn't render twice.

import { render, screen } from '@testing-library/react'
import { InvoiceDocument, type InvoiceDocumentInput } from '@/components/document/InvoiceDocument'

function makeInvoice(partial: Partial<InvoiceDocumentInput> = {}): InvoiceDocumentInput {
  return {
    invoice_number: 'INV-0099',
    date_issued: '2026-06-15',
    due_date: '2026-06-29',
    created_at: null,
    payment_type: 'on_account',
    base_price: 100,
    discount: 0,
    gst_included: false,
    notes: null,
    service_address: '123 Example Rd, Auckland',
    scheduled_clean_date: null,
    contact_name: null,
    contact_email: null,
    contact_phone: null,
    accounts_contact_name: null,
    accounts_email: null,
    client_reference: null,
    clients: {
      name: 'Test Client',
      company_name: null,
      service_address: '123 Example Rd, Auckland',
      phone: null,
      email: 'client@example.com',
    },
    ...partial,
  }
}

describe('InvoiceDocument — client_reference in the meta-grid header', () => {
  it('renders "Your reference / PO" in the header when client_reference is set', () => {
    render(
      <InvoiceDocument
        wrapper="share-page"
        invoice={makeInvoice({ client_reference: 'PO-12345' })}
        items={[]}
      />,
    )
    expect(screen.getAllByText('Your reference / PO').length).toBeGreaterThanOrEqual(1)
    // The value appears in the meta-grid header AND in the Payment
    // Details block (bank-transfer reference). Both are intentional.
    expect(screen.getAllByText('PO-12345').length).toBeGreaterThanOrEqual(1)
  })

  it('does not render the meta-grid reference row when client_reference is null', () => {
    render(
      <InvoiceDocument
        wrapper="share-page"
        invoice={makeInvoice({ client_reference: null })}
        items={[]}
      />,
    )
    expect(screen.queryByText('Your reference / PO')).toBeNull()
  })

  it('does not render the meta-grid reference row for whitespace-only values', () => {
    render(
      <InvoiceDocument
        wrapper="share-page"
        invoice={makeInvoice({ client_reference: '   ' })}
        items={[]}
      />,
    )
    expect(screen.queryByText('Your reference / PO')).toBeNull()
  })

  it('does NOT include "Reference: …" inside the Billed-to address block', () => {
    // Previously this rendered as one of the PartyBlock detail lines —
    // verify that's gone so client_reference no longer renders twice.
    render(
      <InvoiceDocument
        wrapper="share-page"
        invoice={makeInvoice({ client_reference: 'PO-12345' })}
        items={[]}
      />,
    )
    expect(screen.queryByText(/^Reference: PO-12345$/)).toBeNull()
  })
})

describe('InvoiceDocument — service description renders in full (not promoted into the heading)', () => {
  it('shows the whole service description in its own block and uses a generic heading when there is no clean type', () => {
    render(
      <InvoiceDocument
        wrapper="share-page"
        invoice={makeInvoice({ service_description: 'Full deep clean including oven and all interior windows' })}
        items={[]}
      />,
    )
    // The operator's full description renders verbatim…
    expect(screen.getByText('Full deep clean including oven and all interior windows')).toBeInTheDocument()
    // …and the line-item heading is the generic label, NOT the description text.
    expect(screen.getByText('Cleaning service')).toBeInTheDocument()
  })

  it('uses the structured clean type as the heading and still shows the full description', () => {
    render(
      <InvoiceDocument
        wrapper="share-page"
        invoice={makeInvoice({ type_of_clean: 'End of Tenancy Clean', service_description: 'Includes oven, fridge and skirting boards' })}
        items={[]}
      />,
    )
    expect(screen.getByText('End of Tenancy Clean')).toBeInTheDocument()
    expect(screen.getByText('Includes oven, fridge and skirting boards')).toBeInTheDocument()
  })
})

describe('InvoiceDocument — Issued date fallback to created_at', () => {
  it('uses date_issued when present', () => {
    render(
      <InvoiceDocument
        wrapper="share-page"
        invoice={makeInvoice({ date_issued: '2026-06-15', created_at: '2026-05-01T10:00:00Z' })}
        items={[]}
      />,
    )
    expect(screen.getByText('15 June 2026')).toBeInTheDocument()
    expect(screen.queryByText('1 May 2026')).toBeNull()
  })

  it('falls back to created_at when date_issued is null', () => {
    render(
      <InvoiceDocument
        wrapper="share-page"
        invoice={makeInvoice({ date_issued: null, created_at: '2026-05-01T10:00:00Z' })}
        items={[]}
      />,
    )
    expect(screen.getByText('1 May 2026')).toBeInTheDocument()
  })

  it('renders em-dash only when BOTH date_issued and created_at are null', () => {
    render(
      <InvoiceDocument
        wrapper="share-page"
        invoice={makeInvoice({ date_issued: null, created_at: null })}
        items={[]}
      />,
    )
    // The em-dash from DocumentLayout's fmtDate should appear next
    // to the "Issued" label. We don't have a real date in the
    // meta-grid in this scenario.
    expect(screen.queryByText('15 June 2026')).toBeNull()
    expect(screen.queryByText('1 May 2026')).toBeNull()
    expect(screen.getByText('Issued')).toBeInTheDocument()
  })
})

describe('InvoiceDocument — per-invoice Billed-to override', () => {
  const elbe = {
    name: 'Anna Ksenofontova',
    company_name: 'ELBE limited',
    service_address: '1 Example St',
    phone: null,
    email: 'anna@example.com',
  }

  it('shows client name + company by default', () => {
    render(<InvoiceDocument wrapper="share-page" invoice={makeInvoice({ clients: elbe })} items={[]} />)
    expect(screen.getByText('Anna Ksenofontova')).toBeInTheDocument()
    expect(screen.getByText(/ELBE limited/)).toBeInTheDocument()
  })

  it('bills to the company with Attn to the person when overridden', () => {
    const { container } = render(
      <InvoiceDocument
        wrapper="share-page"
        invoice={makeInvoice({
          clients: elbe,
          contact_name: 'ELBE limited',
          bill_to_name: 'ELBE limited',
          bill_to_attention: 'Anna Ksenofontova',
        })}
        items={[]}
      />,
    )
    const names = Array.from(container.querySelectorAll('.doc-party-name')).map((n) => n.textContent)
    expect(names).toContain('ELBE limited')
    expect(names).not.toContain('Anna Ksenofontova')
    expect(screen.getByText(/Attn: Anna Ksenofontova/)).toBeInTheDocument()
    // Company line is dropped so the company name isn't repeated.
    expect(container.textContent?.match(/ELBE limited/g)?.length).toBe(1)
  })

  it('suppresses an Attn line that just repeats the billed-to name', () => {
    render(
      <InvoiceDocument
        wrapper="share-page"
        invoice={makeInvoice({ clients: elbe, bill_to_name: 'ELBE limited', contact_name: 'ELBE limited' })}
        items={[]}
      />,
    )
    expect(screen.queryByText(/Attn:/)).not.toBeInTheDocument()
  })
})

describe('InvoiceDocument — terms + billed-to tidy-ups', () => {
  const ot = {
    name: 'Oranga Tamariki - Ministry For Children',
    company_name: 'Oranga Tamariki - Ministry For Children',
    service_address: '157 Celtic Crescent',
    phone: null,
    email: 'kelsey@example.com',
  }

  it('states the real due date in the terms (not a fixed 14 days)', () => {
    render(<InvoiceDocument wrapper="share-page" invoice={makeInvoice({ due_date: '2026-10-20' })} items={[]} />)
    expect(screen.getByText(/Payment is due by 20 October 2026\./)).toBeInTheDocument()
    expect(screen.queryByText(/within 14 days/)).not.toBeInTheDocument()
  })

  it('keeps the prepaid wording for cash sales', () => {
    render(<InvoiceDocument wrapper="share-page" invoice={makeInvoice({ payment_type: 'cash_sale' })} items={[]} />)
    expect(screen.getByText(/Payment is required prior to the clean\./)).toBeInTheDocument()
  })

  it('does not repeat the company line when it equals the client name', () => {
    const { container } = render(<InvoiceDocument wrapper="share-page" invoice={makeInvoice({ clients: ot })} items={[]} />)
    expect(container.textContent?.match(/Oranga Tamariki - Ministry For Children/g)?.length).toBe(1)
  })

  it('prints Attn from the invoice contact', () => {
    render(<InvoiceDocument wrapper="share-page" invoice={makeInvoice({ clients: ot, contact_name: 'Kelsey Harvey' })} items={[]} />)
    expect(screen.getByText(/Attn: Kelsey Harvey/)).toBeInTheDocument()
  })
})

describe('InvoiceDocument — billed-to address', () => {
  const propertyManager = {
    name: 'Barfoot & Thompson - Otahuhu',
    company_name: 'Barfoot & Thompson',
    service_address: 'Unit F/584 Massey Rd, Mangere',
    billing_address: '519 Great South Road, Ōtāhuhu',
    billing_same_as_service: false,
    phone: null,
    email: 'pm@example.com',
  }

  it('bills to the client billing address when it differs from service', () => {
    const { container } = render(
      <InvoiceDocument
        wrapper="share-page"
        invoice={makeInvoice({ clients: propertyManager, service_address: 'Unit E/584 Massey Rd, Mangere' })}
        items={[]}
      />,
    )
    expect(container.textContent).toContain('519 Great South Road, Ōtāhuhu')
    // The stale client service address no longer leaks onto the invoice;
    // the invoice's own service address still shows.
    expect(container.textContent).not.toContain('Unit F/584 Massey Rd')
    expect(container.textContent).toContain('Unit E/584 Massey Rd, Mangere')
  })

  it('falls back to the service address when billing is the same as service', () => {
    const { container } = render(
      <InvoiceDocument
        wrapper="share-page"
        invoice={makeInvoice({
          clients: { ...propertyManager, billing_same_as_service: true },
          service_address: 'Unit E/584 Massey Rd, Mangere',
        })}
        items={[]}
      />,
    )
    expect(container.textContent).not.toContain('519 Great South Road')
    expect(container.textContent).toContain('Unit F/584 Massey Rd, Mangere')
  })

  it('falls back to the service address when the billing address is blank', () => {
    const { container } = render(
      <InvoiceDocument
        wrapper="share-page"
        invoice={makeInvoice({ clients: { ...propertyManager, billing_address: '  ' } })}
        items={[]}
      />,
    )
    expect(container.textContent).toContain('Unit F/584 Massey Rd, Mangere')
  })
})
