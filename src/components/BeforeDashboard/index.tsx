import { Banner } from '@payloadcms/ui/elements/Banner'
import React from 'react'

import './index.scss'

const baseClass = 'before-dashboard'

/** Quick-start guide shown at the top of the admin dashboard for IATR staff. */
const BeforeDashboard: React.FC = () => {
  return (
    <div className={baseClass}>
      <Banner className={`${baseClass}__banner`} type="success">
        <h4>Welcome to the IATR website admin</h4>
      </Banner>
      Common tasks:
      <ul className={`${baseClass}__instructions`}>
        <li>
          <strong>Add a report:</strong> Content → Reports → Create New. Upload the PDF, add a short
          summary, then Publish.
        </li>
        <li>
          <strong>Add or update an event:</strong> Content → Events. Past events move to the archive
          automatically after their end date.
        </li>
        <li>
          <strong>Post a conference video:</strong> Content → Videos → paste the YouTube link.
        </li>
        <li>
          <strong>Add or update a member:</strong> Membership → Members. To download the member list
          as a spreadsheet, open the ⋯ menu above the list and choose Export.
        </li>
        <li>
          <strong>Review scholarship applications:</strong> Submissions → Scholarship Applications.
          Change the Status as you review.
        </li>
        <li>
          <strong>Change the announcement bar, contact info or social links:</strong> Settings → Site
          Settings.
        </li>
      </ul>
      Use <strong>Save Draft</strong> and <strong>Preview</strong> to check your work before you
      click <strong>Publish</strong>. Every change is kept in the Versions tab, so mistakes can be
      undone.{' '}
      <a href="/" target="_blank" rel="noopener noreferrer">
        View the website ↗
      </a>
    </div>
  )
}

export default BeforeDashboard
