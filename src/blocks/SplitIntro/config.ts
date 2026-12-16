import type { Block } from 'payload'

import { FixedToolbarFeature, InlineToolbarFeature, lexicalEditor } from '@payloadcms/richtext-lexical'

import { sectionTone, simpleLink } from '@/fields/simpleLink'

export const SplitIntro: Block = {
  slug: 'splitIntro',
  interfaceName: 'SplitIntroBlock',
  labels: { singular: 'Headline + text (side by side)', plural: 'Headline + text blocks' },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'eyebrow', type: 'text', admin: { width: '35%', placeholder: 'WHO WE ARE' } },
        sectionTone('white', '35%'),
      ],
    },
    {
      name: 'heading',
      type: 'textarea',
      required: true,
      admin: { description: 'Large statement on the left.' },
    },
    {
      name: 'body',
      type: 'richText',
      editor: lexicalEditor({
        features: ({ rootFeatures }) => [...rootFeatures, FixedToolbarFeature(), InlineToolbarFeature()],
      }),
    },
    simpleLink('cta', 'Button (optional)'),
  ],
}
