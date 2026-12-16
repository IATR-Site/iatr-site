import React, { Fragment } from 'react'

import type { Page } from '@/payload-types'

import { ArchiveBlock } from '@/blocks/ArchiveBlock/Component'
import { CallToActionBlock } from '@/blocks/CallToAction/Component'
import { ContentBlock } from '@/blocks/Content/Component'
import { EventSpotlightBlock } from '@/blocks/EventSpotlight/Component'
import { FeatureGridBlock } from '@/blocks/FeatureGrid/Component'
import { FormBlock } from '@/blocks/Form/Component'
import { LatestUpdatesBlock } from '@/blocks/LatestUpdates/Component'
import { MediaBlock } from '@/blocks/MediaBlock/Component'
import { MembershipTiersComponent } from '@/blocks/MembershipTiers/Component'
import { CommitteesListComponent, PeopleGridComponent } from '@/blocks/PeopleGrid/Component'
import { SplitIntroBlock } from '@/blocks/SplitIntro/Component'
import { StatsBlock } from '@/blocks/Stats/Component'

const blockComponents = {
  archive: ArchiveBlock,
  committeesList: CommitteesListComponent,
  content: ContentBlock,
  cta: CallToActionBlock,
  eventSpotlight: EventSpotlightBlock,
  featureGrid: FeatureGridBlock,
  formBlock: FormBlock,
  latestUpdates: LatestUpdatesBlock,
  mediaBlock: MediaBlock,
  membershipTiers: MembershipTiersComponent,
  peopleGrid: PeopleGridComponent,
  splitIntro: SplitIntroBlock,
  stats: StatsBlock,
}

// Blocks that draw their own full-width section (background + padding).
// The template's older blocks get a simple vertical margin instead.
const selfSpacing = new Set([
  'committeesList',
  'content',
  'cta',
  'eventSpotlight',
  'featureGrid',
  'latestUpdates',
  'membershipTiers',
  'peopleGrid',
  'splitIntro',
  'stats',
])

export const RenderBlocks: React.FC<{
  blocks: Page['layout'][0][]
}> = (props) => {
  const { blocks } = props

  if (!blocks?.length) return null

  return (
    <Fragment>
      {blocks.map((block, index) => {
        const { blockType } = block
        if (!blockType || !(blockType in blockComponents)) return null
        const Block = blockComponents[blockType as keyof typeof blockComponents]
        const rendered = (
          // @ts-expect-error each block component receives its own block's fields
          <Block {...block} disableInnerContainer />
        )
        return selfSpacing.has(blockType) ? (
          <Fragment key={block.id ?? index}>{rendered}</Fragment>
        ) : (
          <div className="my-12 md:my-16" key={block.id ?? index}>
            {rendered}
          </div>
        )
      })}
    </Fragment>
  )
}
