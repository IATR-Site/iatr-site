import { createLocalReq, getPayload, Payload } from 'payload'
import config from '@/payload.config'

import { describe, it, beforeAll, expect } from 'vitest'

import { resolveTierNamesOnImport } from '@/collections/Members'

// Read-only checks: nothing here creates, changes or deletes data.
let payload: Payload

describe('Members', () => {
  beforeAll(async () => {
    payload = await getPayload({ config: await config })
  })

  it('is hidden from logged-out visitors', async () => {
    await expect(payload.find({ collection: 'members', overrideAccess: false })).rejects.toThrow()
  })

  it('lets anyone read membership tier names and prices', async () => {
    const tiers = await payload.find({ collection: 'membership-tiers', overrideAccess: false })
    expect(tiers.docs.length).toBeGreaterThan(0)
  })

  it('turns tier names from an imported spreadsheet into tier IDs', async () => {
    const { docs: tiers } = await payload.find({ collection: 'membership-tiers', limit: 1, depth: 0 })
    const tier = tiers[0]
    if (!tier) throw new Error('Expected at least one membership tier')

    const req = await createLocalReq({}, payload)
    const result = await resolveTierNamesOnImport({
      batchNumber: 1,
      data: [
        { tier: tier.name.toUpperCase() }, // name, any case
        { tier: `  ${tier.name}  ` }, // stray spaces
        { tier: String(tier.id) }, // already an ID
        { tier: 'No Such Tier' }, // unknown: left alone so the row fails validation
      ] as never,
      format: 'csv',
      originalData: [],
      req,
      totalBatches: 1,
    })

    const tiersOut = (result as { tier?: unknown }[]).map((row) => row.tier)
    expect(tiersOut).toEqual([tier.id, tier.id, String(tier.id), 'No Such Tier'])
  })
})
