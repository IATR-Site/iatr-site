'use client'
import { Footer } from '@/payload-types'
import { RowLabelProps, useRowLabel } from '@payloadcms/ui'

export const RowLabel: React.FC<RowLabelProps> = () => {
  const data = useRowLabel<NonNullable<Footer['columns']>[number]>()
  const heading = data?.data?.heading
  return <div>{heading ? `Column: ${heading}` : 'Column'}</div>
}
