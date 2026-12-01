import type { CollectionConfig } from 'payload'

import { authenticated } from '../access/authenticated'
import { isAdmin } from '../access/roles'

/**
 * Norma Reyes Scholarship applications.
 *
 * The public website form will create these through a server action (Local API),
 * so the REST/GraphQL `create` endpoint stays closed to anonymous visitors.
 * Staff review, score and update the status here.
 */
export const ScholarshipApplications: CollectionConfig<'scholarship-applications'> = {
  slug: 'scholarship-applications',
  labels: { singular: 'Scholarship Application', plural: 'Scholarship Applications' },
  access: {
    create: authenticated,
    read: authenticated,
    update: authenticated,
    delete: isAdmin,
  },
  admin: {
    group: 'Submissions',
    defaultColumns: ['applicantName', 'agency', 'cycle', 'status', 'createdAt'],
    useAsTitle: 'applicantName',
    listSearchableFields: ['applicantName', 'email', 'agency'],
    description: 'Applications submitted through the Scholarship page. Use the Status field to track review.',
  },
  defaultSort: '-createdAt',
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'status',
          type: 'select',
          required: true,
          defaultValue: 'new',
          options: [
            { label: 'New', value: 'new' },
            { label: 'Under review', value: 'reviewing' },
            { label: 'Awarded', value: 'awarded' },
            { label: 'Not selected', value: 'declined' },
          ],
        },
        {
          name: 'cycle',
          label: 'Conference year',
          type: 'number',
          required: true,
          defaultValue: () => new Date().getFullYear(),
        },
      ],
    },
    {
      type: 'collapsible',
      label: 'Applicant',
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'applicantName', label: 'Full name', type: 'text', required: true },
            { name: 'email', type: 'email', required: true },
            { name: 'phone', type: 'text' },
          ],
        },
        {
          type: 'row',
          fields: [
            { name: 'agency', label: 'Agency', type: 'text', required: true },
            { name: 'jobTitle', label: 'Title / Position', type: 'text', required: true },
            { name: 'jurisdiction', label: 'City / State / Country', type: 'text' },
          ],
        },
        { name: 'isMember', label: 'Agency is a current IATR member', type: 'checkbox' },
      ],
    },
    {
      type: 'collapsible',
      label: 'Eligibility & need',
      fields: [
        {
          name: 'statementOfNeed',
          label: 'Statement of fiscal need and regulatory necessity',
          type: 'textarea',
          required: true,
        },
        {
          name: 'travelRequestDeclined',
          label: 'Applicant requested agency approval to attend and was declined',
          type: 'checkbox',
        },
        {
          name: 'ethicsCompliance',
          label: 'Applicant confirms acceptance complies with local ethics rules',
          type: 'checkbox',
        },
        {
          type: 'row',
          fields: [
            { name: 'supervisorName', type: 'text' },
            { name: 'supervisorEmail', type: 'email' },
          ],
        },
      ],
    },
    {
      type: 'collapsible',
      label: 'Staff review (not visible to applicant)',
      fields: [
        { name: 'reviewNotes', type: 'textarea' },
        { name: 'awardAmount', type: 'number', min: 0, admin: { description: 'USD' } },
      ],
    },
  ],
  timestamps: true,
}
