import { getCachedGlobal } from '@/utilities/getGlobals'
import React from 'react'

import { HeaderClient } from './Component.client'

export async function Header() {
  const [header, settings] = await Promise.all([
    getCachedGlobal('header', 1)(),
    getCachedGlobal('site-settings', 0)(),
  ])

  return <HeaderClient header={header} settings={settings} />
}
