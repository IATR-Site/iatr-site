import type { Field, SelectField } from 'payload'

/**
 * An optional button/link as two plain text fields. Unlike `link()`, nothing is
 * required, so editors can leave it empty. `url` accepts "/membership" or a full URL.
 */
export const simpleLink = (name = 'cta', label = 'Button'): Field => ({
  name,
  label,
  type: 'group',
  admin: { hideGutter: true },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'label', type: 'text', admin: { width: '50%', placeholder: 'Learn more' } },
        { name: 'url', label: 'Link', type: 'text', admin: { width: '50%', placeholder: '/membership' } },
      ],
    },
  ],
})

/** Shared "background" choice for page sections. */
export const sectionTone = (
  defaultValue: 'white' | 'mist' | 'navy' = 'white',
  width?: string,
): SelectField => ({
  name: 'tone',
  label: 'Background',
  type: 'select',
  defaultValue,
  options: [
    { label: 'White', value: 'white' },
    { label: 'Light grey', value: 'mist' },
    { label: 'Navy', value: 'navy' },
  ],
  admin: { description: 'Alternate backgrounds between sections to separate them.', ...(width ? { width } : {}) },
})

/** Eyebrow + heading + intro fields used at the top of most sections. */
export const sectionHeadingFields: Field[] = [
  {
    type: 'row',
    fields: [
      { name: 'eyebrow', type: 'text', admin: { width: '35%', placeholder: 'SMALL LABEL' } },
      { name: 'heading', type: 'text', admin: { width: '65%' } },
    ],
  },
  { name: 'intro', type: 'textarea' },
]
