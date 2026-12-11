import { notFound } from 'next/navigation'
import { AccountsReturnBar } from '../../../accounts/_components/AccountsReturnBar'
import { createClient } from '@/lib/supabase-server'
import { isAdminUser } from '@/lib/is-admin'
import { PortalPageHeader } from '../../../_components/PortalPageHeader'
import { SendStatementForm } from './_components/SendStatementForm'
import { loadStatementFormProps } from './_load'

export const dynamic = 'force-dynamic'

export default async function SendStatementPage({ params, searchParams }: { params: { id: string }; searchParams?: { from?: string } }) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!isAdminUser(user)) notFound()

  const loaded = await loadStatementFormProps(supabase, params.id)
  if (!loaded) notFound()

  return (
    <div>
      <AccountsReturnBar from={searchParams?.from} type="customer" id={params.id} />
      <PortalPageHeader
        backHref={`/portal/clients/${params.id}`}
        backLabel={`Back to ${loaded.clientName}`}
        title="Send statement"
        subtitle={`${loaded.clientName}: one email with every outstanding invoice, their PDFs, and one payment reference.`}
      />
      <SendStatementForm {...loaded.props} />
    </div>
  )
}
