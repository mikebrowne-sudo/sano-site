import type { SupabaseClient } from '@supabase/supabase-js'
import { nzToday } from '@/lib/nz-date'

/**
 * Why a cleaner can't be put on a job: no insurance expiry on file, or it has
 * passed. Null when they're fine. Used wherever a cleaner becomes a worker on
 * a job — the job edit form, Assign, and making a job from a quote.
 */
export async function contractorInsuranceBlock(
  supabase: Pick<SupabaseClient, 'from'>,
  contractorId: string,
  today: string = nzToday(),
): Promise<string | null> {
  const { data } = await supabase
    .from('contractors')
    .select('full_name, insurance_expiry')
    .eq('id', contractorId)
    .single()
  if (!data) return 'Contractor not found.'
  if (!data.insurance_expiry) {
    return `Cannot assign — ${data.full_name} has no insurance expiry on file. Update the contractor's insurance details first.`
  }
  if ((data.insurance_expiry as string) < today) {
    return `Cannot assign — ${data.full_name}'s insurance expired on ${data.insurance_expiry}. Update the contractor's insurance details first.`
  }
  return null
}
