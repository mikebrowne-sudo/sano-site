/** @jest-environment node */

// A lead cleaner set without a job_workers row can't be paid (pay approval,
// hours confirmation and labour cost all read job_workers) and blocks the job
// edit. Duplicating a job no longer copies the lead; making a job from a
// quote adds the lead as a worker.

import { readFileSync } from 'fs'
import { join } from 'path'

jest.mock('@/lib/supabase-server')
jest.mock('next/cache', () => ({ revalidatePath: jest.fn() }))
jest.mock('next/navigation', () => ({ redirect: jest.fn(), notFound: jest.fn() }))
jest.mock('@/lib/require-admin', () => ({ assertAdminAction: jest.fn().mockResolvedValue(undefined) }))

import { duplicateJob } from '@/app/portal/jobs/_actions'
import { createClient } from '@/lib/supabase-server'
import { contractorInsuranceBlock } from '@/lib/contractor-insurance'

describe('duplicateJob', () => {
  it('copies the job but not the cleaner', async () => {
    const insert = jest.fn().mockReturnValue({ select: () => ({ single: jest.fn().mockResolvedValue({ data: { id: 'new' }, error: null }) }) })
    const source = { client_id: 'c', title: 'Clean', description: 'd', address: 'a', scheduled_time: null, duration_estimate: null, contractor_price: 120 }
    ;(createClient as unknown as jest.Mock).mockReturnValue({
      from: () => ({
        select: () => ({ eq: () => ({ single: jest.fn().mockResolvedValue({ data: source, error: null }) }) }),
        insert,
      }),
    })
    await duplicateJob('old')
    const row = insert.mock.calls[0][0] as Record<string, unknown>
    expect(row).toMatchObject({ client_id: 'c', title: 'Clean', status: 'draft', contractor_price: 120 })
    expect(row).not.toHaveProperty('contractor_id')
    expect(row).not.toHaveProperty('assigned_to')
  })
})

describe('create job from quote', () => {
  const src = readFileSync(join(process.cwd(), 'src/app/portal/quotes/[id]/_actions-job-setup.ts'), 'utf8')
  const afterInsert = src.slice(src.indexOf("// ── Insert the job"))

  it('adds the lead as a worker straight after creating the job', () => {
    const jobInsert = afterInsert.indexOf(".from('jobs')")
    const workerInsert = afterInsert.indexOf(".from('job_workers').insert(")
    expect(workerInsert).toBeGreaterThan(jobInsert)
    expect(afterInsert.slice(workerInsert, workerInsert + 300)).toContain('contractor_id: setup.contractor_id')
    expect(afterInsert.slice(workerInsert, workerInsert + 400)).toContain("pay_type: 'hourly'")
  })

  it('checks the cleaner’s insurance before anything is written', () => {
    const check = src.indexOf('await contractorInsuranceBlock(supabase, setup.contractor_id)')
    expect(check).toBeGreaterThan(-1)
    expect(check).toBeLessThan(src.indexOf('// ── Insert the job'))
    expect(src.slice(check, check + 120)).toContain('if (insuranceError) return { error: insuranceError }')
  })

  it('removes the job again if the worker row fails', () => {
    expect(afterInsert).toMatch(/if \(wErr\) \{\s+await supabase\.from\('jobs'\)\.delete\(\)\.eq\('id', job\.id as string\)/)
  })
})

describe('contractorInsuranceBlock', () => {
  const db = (row: unknown) => ({ from: () => ({ select: () => ({ eq: () => ({ single: jest.fn().mockResolvedValue({ data: row }) }) }) }) }) as never

  it('blocks a cleaner with no insurance expiry', async () => {
    expect(await contractorInsuranceBlock(db({ full_name: 'Ana Test', insurance_expiry: null }), 'x', '2026-12-12'))
      .toBe("Cannot assign — Ana Test has no insurance expiry on file. Update the contractor's insurance details first.")
  })
  it('blocks expired insurance', async () => {
    expect(await contractorInsuranceBlock(db({ full_name: 'Ana Test', insurance_expiry: '2026-12-11' }), 'x', '2026-12-12'))
      .toContain('insurance expired on 2026-12-11')
  })
  it('allows insurance that runs to today or later', async () => {
    expect(await contractorInsuranceBlock(db({ full_name: 'Ana Test', insurance_expiry: '2026-12-12' }), 'x', '2026-12-12')).toBeNull()
  })
  it('blocks an unknown cleaner', async () => {
    expect(await contractorInsuranceBlock(db(null), 'x', '2026-12-12')).toBe('Contractor not found.')
  })
})
