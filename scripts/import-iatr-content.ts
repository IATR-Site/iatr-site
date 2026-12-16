/**
 * Import content extracted from the old iatr.global WordPress site.
 *
 *   pnpm payload run scripts/import-iatr-content.ts <content-folder>
 *
 * <content-folder> holds content.json + images/ produced by the extraction step.
 * Safe to re-run: records are matched by slug / name / filename and updated in place.
 * Videos are intentionally NOT imported (they were members-only on the old site).
 * Membership tier prices are NOT touched (managed by staff in the admin).
 */
import config from '@payload-config'
import { convertMarkdownToLexical, editorConfigFactory } from '@payloadcms/richtext-lexical'
import fs from 'fs'
import os from 'os'
import path from 'path'
import { getPayload, type Payload } from 'payload'
import sharp from 'sharp'

type Json = Record<string, any> // eslint-disable-line @typescript-eslint/no-explicit-any

const dir = process.argv[2]
if (!dir || !fs.existsSync(path.join(dir, 'content.json'))) {
  console.error('Usage: pnpm payload run scripts/import-iatr-content.ts <folder with content.json>')
  process.exit(1)
}
const c: Json = JSON.parse(fs.readFileSync(path.join(dir, 'content.json'), 'utf8'))
const ctx = { disableRevalidate: true } // running outside Next.js
const log = (...a: unknown[]) => console.log('•', ...a)
const notes: string[] = []

let payload: Payload
let editorConfig: Awaited<ReturnType<typeof editorConfigFactory.default>>
// Inline images in the old content point at the old server and aren't supported by these
// rich-text fields; each record's main image is imported separately, so drop them.
const stripImages = (markdown: string) =>
  markdown
    .replace(/\[?!\[[^\]]*\]\([^)]*\)\]?(\([^)]*\))?/g, '')
    .replace(/\n{3,}/g, '\n\n')
const md = (markdown?: string | null) =>
  convertMarkdownToLexical({ editorConfig, markdown: stripImages(markdown ?? '').trim() || ' ' }) as any // eslint-disable-line @typescript-eslint/no-explicit-any

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/\b(dr|esq|ph\.?\s?d|mr|ms|mrs|jr|sr)\b\.?/g, '')
    .replace(/[^a-z ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

/** Trim to `max` characters at a sentence (or word) boundary, for card summaries. */
const shorten = (text: string, max = 380) => {
  const t = text
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1') // [label](url) -> label
    .replace(/\s*\(?https?:\/\/[^\s)]+\)?/g, '') // bare URLs
    .replace(/[*_`#>]+/g, '') // emphasis, headings, quotes
    .replace(/\s+/g, ' ')
    .replace(/\s+([,.;:])/g, '$1')
    .trim()
  if (t.length <= max) return t
  const cut = t.slice(0, max)
  const sentence = cut.lastIndexOf('. ')
  return sentence > max * 0.5 ? cut.slice(0, sentence + 1) : `${cut.slice(0, cut.lastIndexOf(' '))}…`
}

const dateOnly = (d?: string | null) => (d ? new Date(`${d.slice(0, 10)}T12:00:00.000Z`).toISOString() : undefined)

async function upsert(collection: any, where: Json, data: Json, extra: Json = {}) { // eslint-disable-line @typescript-eslint/no-explicit-any
  const found = await payload.find({ collection, where, limit: 1, depth: 0, overrideAccess: true })
  if (found.docs[0]) {
    return payload.update({ collection, id: found.docs[0].id, data, context: ctx, overrideAccess: true, ...extra })
  }
  return payload.create({ collection, data, context: ctx, overrideAccess: true, ...extra })
}

// ---------- files ----------
const mediaCache = new Map<string, number>()
async function media(file?: string | null, alt?: string): Promise<number | undefined> {
  if (!file) return undefined
  const abs = path.join(dir, file)
  if (!fs.existsSync(abs)) {
    notes.push(`Missing image ${file}`)
    return undefined
  }
  if (mediaCache.has(abs)) return mediaCache.get(abs)
  const filename = path.basename(abs)
  // Repaired images are stored as .jpg, so look for that name too on re-runs.
  const repairedName = filename.replace(/\.\w+$/, '.jpg')
  const found = await payload.find({
    collection: 'media',
    where: { or: [{ filename: { equals: filename } }, { filename: { equals: repairedName } }] },
    limit: 1,
    depth: 0,
  })
  let doc = found.docs[0]
  if (!doc) {
    try {
      doc = await payload.create({ collection: 'media', data: { alt: alt ?? '' }, filePath: abs, context: ctx })
    } catch {
      // A few images on the old site are slightly corrupt; re-save them with a lenient decoder.
      const repaired = path.join(tmp, filename.replace(/\.\w+$/, '.jpg'))
      try {
        await sharp(abs, { failOn: 'none' }).flatten({ background: '#ffffff' }).jpeg({ quality: 88 }).toFile(repaired)
        doc = await payload.create({ collection: 'media', data: { alt: alt ?? '' }, filePath: repaired, context: ctx })
        notes.push(`Repaired a damaged image from the old site: ${file}`)
      } catch {
        notes.push(`Skipped an unreadable image from the old site: ${file}`)
        return undefined
      }
    }
  }
  mediaCache.set(abs, doc.id)
  return doc.id
}

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'iatr-pdf-'))
async function pdf(url?: string | null, title?: string): Promise<number | undefined> {
  if (!url || !/\.pdf($|\?)/i.test(url)) return undefined
  const filename = decodeURIComponent(url.split('/').pop()!.split('?')[0]!)
  const found = await payload.find({ collection: 'documents', where: { filename: { equals: filename } }, limit: 1, depth: 0 })
  if (found.docs[0]) return found.docs[0].id
  // The old server rejects some User-Agents and may answer with an HTML page instead of the file.
  let bytes: Buffer | null = null
  for (const ua of ['curl/8.7.1', 'Mozilla/5.0 (IATR site migration)']) {
    const res = await fetch(url, { headers: { 'User-Agent': ua } })
    if (!res.ok || Number(res.headers.get('content-length') ?? 0) > 40_000_000) continue
    const b = Buffer.from(await res.arrayBuffer())
    if (b.subarray(0, 5).toString() === '%PDF-') {
      // Some files on the old server have blank padding after the end-of-file marker.
      // PDF readers ignore it, but Payload's upload check doesn't, so trim it (lossless).
      const eof = b.lastIndexOf('%%EOF')
      const after = eof >= 0 ? b.subarray(eof + 5) : null
      bytes = after && after.length > 2 && after.every((x) => x === 0 || x === 10 || x === 13 || x === 32)
        ? b.subarray(0, eof + 5)
        : b
      if (bytes !== b) notes.push(`Trimmed ${after!.length} blank bytes after end of PDF: ${filename}`)
      break
    }
  }
  if (!bytes) {
    notes.push(`Could not download a valid PDF (left as a link to the old site): ${url}`)
    return undefined
  }
  const local = path.join(tmp, filename)
  fs.writeFileSync(local, bytes)
  const doc = await payload.create({
    collection: 'documents',
    data: { title: title ?? filename },
    filePath: local,
    context: ctx,
  })
  log('PDF', filename)
  return doc.id
}

// ---------- page helpers ----------
const link = (label: string, url: string) => ({ link: { type: 'custom' as const, label, url } })
const hero = (type: string, eyebrow: string | null, markdown: string, opts: Json = {}) => ({
  type,
  eyebrow,
  richText: md(markdown),
  links: opts.links ?? [],
  media: opts.media,
})
// The page header supplies the H1, and the Content block only allows H2–H4.
const bodyMarkdown = (markdown: string) => markdown.replace(/^#\s+(.*)$/gm, '## $1')
const contentBlock = (markdown: string) => ({
  blockType: 'content',
  columns: [{ size: 'full', richText: md(bodyMarkdown(markdown)), enableLink: false }],
})

async function page(slug: string, title: string, heroData: Json, layout: Json[], description?: string) {
  await upsert(
    'pages',
    { slug: { equals: slug } },
    {
      title,
      slug,
      hero: heroData,
      layout,
      meta: { title, description: description?.slice(0, 160) },
      _status: 'published',
    },
  )
  log('Page', `/${slug === 'home' ? '' : slug}`)
}

async function main() {
  payload = await getPayload({ config })
  editorConfig = await editorConfigFactory.default({ config: payload.config })

  // ---------- topics ----------
  const topicId = new Map<string, number>()
  for (const title of new Set([
    ...c.reports.flatMap((r: Json) => r.categories as string[]),
    ...c.news.flatMap((n: Json) => n.categories as string[]),
  ])) {
    const nice = title === 'newsletter' ? 'Newsletter' : title
    const doc = await upsert('categories', { title: { equals: nice } }, { title: nice })
    topicId.set(title, doc.id)
  }

  // ---------- people (merge duplicates by normalized name) ----------
  const personId = new Map<string, number>()
  const merged = new Map<string, Json>()
  for (const p of c.people as Json[]) {
    const key = norm(p.name)
    const existing = merged.get(key)
    if (existing) {
      existing.groups.add(p.group)
      continue
    }
    merged.set(key, { ...p, groups: new Set([p.group]) })
  }
  let order = 0
  for (const p of merged.values()) {
    order += 10
    const groups = [...p.groups].filter((g: string) => ['leadership', 'advisory-board', 'board'].includes(g))
    const doc = await upsert(
      'people',
      { name: { equals: p.name } },
      {
        name: p.name,
        position: p.position ?? undefined,
        organization: p.organization ?? undefined,
        photo: await media(p.photoFile, p.name),
        bio: p.bio ? md(p.bio) : undefined,
        groups,
        sortOrder: groups.includes('leadership') ? order : 100 + order,
        linkedin: p.linkedin ?? undefined,
      },
    )
    personId.set(norm(p.name), doc.id)
  }
  log('People', merged.size)

  // ---------- committees ----------
  for (const cm of c.committees as Json[]) {
    const chairs = (cm.chairs as string[])
      .map((name) => {
        const key = norm(name)
        const id = personId.get(key) ?? [...personId.entries()].find(([k]) => k.includes(key) || key.includes(k))?.[1]
        if (!id) notes.push(`Committee chair not matched to a person: ${name} (${cm.name})`)
        return id
      })
      .filter(Boolean)
    await upsert('committees', { name: { equals: cm.name } }, { name: cm.name, description: cm.description ?? undefined, chairs })
  }
  log('Committees', c.committees.length)

  // ---------- events ----------
  const typeMap: Record<string, string> = { conference: 'conference', 'committee-meeting': 'committee-meeting' }
  for (const e of c.events as Json[]) {
    if (!e.startDate) {
      notes.push(`Event skipped (no date on old site): ${e.title}`)
      continue
    }
    const past = new Date(e.endDate ?? e.startDate) < new Date()
    const virtual = e.virtual || /online|virtual/i.test(e.location ?? '')
    const longDescription = (e.description ?? '').length > 380 ? e.description : ''
    const bodyParts = [e.theme ? `**Theme:** ${e.theme}` : '', longDescription, e.body ?? '']
    for (const l of (e.links ?? []) as Json[]) {
      if (l.url && !l.url.startsWith('#') && !/iatr\.global/.test(l.url)) bodyParts.push(`[${l.label}](${l.url})`)
    }
    const registrationUrl = e.registrationUrl && !/iatr\.global/.test(e.registrationUrl) ? e.registrationUrl : null
    await upsert(
      'events',
      { slug: { equals: e.slug } },
      {
        title: e.title,
        slug: e.slug,
        eventType: typeMap[e.type] ?? 'other',
        startDate: e.startDate.length > 10 ? new Date(e.startDate).toISOString() : dateOnly(e.startDate),
        endDate: dateOnly(e.endDate),
        summary: shorten(e.description || e.theme || e.title),
        heroImage: await media(e.image?.file, e.image?.alt ?? e.title),
        description: md(bodyParts.filter(Boolean).join('\n\n')),
        location: virtual
          ? { format: 'virtual' }
          : { format: 'in-person', venue: e.venue ?? undefined, city: e.location ?? undefined },
        agendaPdf: await pdf(e.agendaPdfUrl, `${e.title} – program`),
        registration: {
          status: past ? 'closed' : registrationUrl ? 'open' : 'soon',
          url: registrationUrl ?? undefined,
        },
        _status: 'published',
      },
    )
  }
  log('Events', c.events.length)

  // ---------- reports ----------
  for (const r of c.reports as Json[]) {
    const file = await pdf(r.pdfUrl, r.title)
    let body = r.body ?? ''
    if (!file && r.pdfUrl) {
      body += `\n\n[Read the full document](${r.pdfUrl})`
      notes.push(`Report kept as an external link (not a PDF): ${r.title}`)
    }
    await upsert(
      'reports',
      { slug: { equals: r.slug } },
      {
        title: r.title,
        slug: r.slug,
        summary: shorten(r.summary || r.title),
        coverImage: await media(r.image?.file, r.title),
        file,
        body: md(body),
        publishedAt: dateOnly(r.date),
        topics: r.categories.map((t: string) => topicId.get(t)).filter(Boolean),
        _status: 'published',
      },
    )
  }
  log('Reports', c.reports.length)

  // ---------- news ----------
  for (const n of c.news as Json[]) {
    const fullStory = await pdf(n.fullStoryPdfUrl, n.title)
    let body = n.body ?? n.excerpt ?? ''
    if (fullStory) {
      const doc = await payload.findByID({ collection: 'documents', id: fullStory, depth: 0 })
      body += `\n\n[Read the full story (PDF)](${doc.url})`
    }
    const image = await media(n.image?.file, n.title)
    await upsert(
      'posts',
      { slug: { equals: n.slug } },
      {
        title: n.title,
        slug: n.slug,
        content: md(body),
        heroImage: image,
        publishedAt: dateOnly(n.date),
        categories: n.categories.map((t: string) => topicId.get(t)).filter(Boolean),
        meta: { title: n.title, description: n.excerpt?.slice(0, 160), image },
        _status: 'published',
      },
    )
  }
  log('News', c.news.length)

  // ---------- contact form ----------
  const contactForm = await upsert(
    'forms',
    { title: { equals: 'Contact' } },
    {
      title: 'Contact',
      submitButtonLabel: 'Send message',
      confirmationType: 'message',
      confirmationMessage: md("## Thank you\n\nWe've received your message and will get back to you soon."),
      fields: [
        { blockType: 'text', name: 'name', label: 'Full name', required: true, width: 50 },
        { blockType: 'email', name: 'email', label: 'Email', required: true, width: 50 },
        { blockType: 'text', name: 'organization', label: 'Agency or company', width: 50 },
        { blockType: 'text', name: 'subject', label: 'Subject', width: 50 },
        { blockType: 'textarea', name: 'message', label: 'Message', required: true, width: 100 },
      ],
    },
  )

  // ---------- pages ----------
  const heroes = c.pageHeroes as Json
  const about = c.about as Json
  const m = c.membership as Json
  const s = c.scholarship as Json
  const home = c.home as Json
  const whoWeAre = home.sections[0]
  // Dues and the 2027 early-renewal discount conflict across the old site's pages, so pricing
  // wording is left out until IATR confirms it (prices themselves live in Membership Tiers).
  const membershipIntro =
    'Membership is open to government agencies that regulate transportation and to the companies and organizations that work with them.'
  const notAboutPricing = (text: string) => !/discount|december 31|january 1|price/i.test(text)

  const sectors = [
    ['taxi', 'Taxicabs, liveries, black cars & limousines'],
    ['accessible', 'Paratransit & NEMT'],
    ['bike', 'Micro-transit & micromobility'],
    ['bus', 'Buses & motorcoaches'],
    ['rideshare', 'Transportation network companies'],
    ['robot', 'Autonomous vehicles & robotaxis'],
    ['delivery', 'Delivery robots & last-mile logistics'],
    ['drone', 'Drones, flying taxis & advanced air mobility'],
    ['car', 'Car sharing & pedicabs'],
    ['network', 'Mobility-as-a-Service & data standards'],
  ].map(([icon, title]) => ({ icon, title }))

  await page(
    'home',
    'Home',
    hero(
      'highImpact',
      'International Association of Transportation Regulators',
      '# Multimodal mobility innovation for all.\n\nThe professional association for the government officials who license and regulate for-hire ground transportation and emerging mobility, sharing what works since 1989.',
      {
        links: [link('Become a member', '/membership'), { link: { type: 'custom', label: 'Upcoming events', url: '/events', appearance: 'outline' } }],
        media: await media(home.heroImage?.file, 'City highway interchange at dusk'),
      },
    ),
    [
      {
        blockType: 'splitIntro',
        eyebrow: 'Who we are',
        tone: 'white',
        heading: 'Where the regulators of taxis, ride-hail, paratransit and tomorrow’s mobility learn from each other.',
        body: md(whoWeAre.body.split('\n\n')[0]),
        cta: { label: 'About IATR', url: '/about-us' },
      },
      {
        blockType: 'stats',
        tone: 'navy',
        eyebrow: 'IATR at a glance',
        heading: 'Decades of shared regulatory know-how',
        items: [
          { value: '1989', label: 'Founded', description: 'An educational association run by and for regulators.' },
          { value: '40th', label: 'Annual Conference', description: 'Houston, September 2027.' },
          { value: '100s', label: 'Member agencies', description: 'Cities, states, provinces, airports and national bodies.' },
          { value: `${c.committees.length}`, label: 'Committees & working groups', description: 'Regional and topic groups that meet year-round.' },
        ],
      },
      {
        blockType: 'featureGrid',
        tone: 'white',
        style: 'tiles',
        columns: '4',
        eyebrow: 'What our members regulate',
        heading: 'Every way people and goods move through a city',
        intro: 'IATR members license, regulate or contract with traditional for-hire transportation and the newest forms of mobility.',
        items: sectors,
      },
      { blockType: 'eventSpotlight', eyebrow: 'Save the date', tone: 'mist' },
      {
        blockType: 'featureGrid',
        tone: 'white',
        style: 'cards',
        columns: '3',
        eyebrow: 'Why join',
        heading: 'What IATR membership gives your agency',
        items: (m.benefitCards as Json[]).slice(0, 3).map((b, i) => ({
          icon: ['calendar', 'file', 'users'][i],
          title: b.title,
          text: b.body,
          link: { label: 'Membership benefits', url: '/membership' },
        })),
      },
      {
        blockType: 'latestUpdates',
        tone: 'mist',
        eyebrow: 'Latest',
        heading: 'Research, reports and news',
        sources: ['reports', 'posts'],
        limit: 3,
      },
      {
        blockType: 'membershipTiers',
        tone: 'navy',
        eyebrow: 'Membership',
        heading: 'Join IATR',
        intro: membershipIntro,
        benefits: (m.tiers[0].benefits as string[]).slice(0, 5).map((text) => ({ text })),
        cta: { label: 'Membership details', url: '/membership' },
      },
      {
        blockType: 'cta',
        richText: md(
          `## ${s.name}\n\nSince ${s.established}, IATR has helped government regulators attend the Annual Conference when their agency can’t fund the trip.`,
        ),
        links: [link('About the scholarship', '/scholarship')],
      },
    ],
    whoWeAre.body.split('\n\n')[0],
  )

  await page(
    'about-us',
    'About IATR',
    hero('mediumImpact', 'About', `# About IATR\n\n${whoWeAre.body.split('\n\n')[0]}`, {
      media: await media(heroes['about-us']?.file, 'Transportation regulators at an IATR event'),
      links: [link('Our mission', '/mission'), { link: { type: 'custom', label: 'Leadership', url: '/leadership-team', appearance: 'outline' } }],
    }),
    [
      // The first paragraph is already the page header's intro.
      contentBlock(about.aboutUs.replace(/^# About Us\s*/, '').split('\n\n').slice(1).join('\n\n')),
      { blockType: 'featureGrid', tone: 'mist', style: 'tiles', columns: '4', eyebrow: 'Industries', heading: 'What IATR members regulate', items: sectors },
      { blockType: 'cta', richText: md('## Join the conversation\n\nBecome a member and connect with regulators around the world.'), links: [link('Become a member', '/membership'), { link: { type: 'custom', label: 'Contact us', url: '/contact-us', appearance: 'outline' } }] },
    ],
  )

  await page('mission', 'Mission', hero('lowImpact', 'About', '# Our mission'), [contentBlock(about.mission.replace(/^# [^\n]*\n+/, ''))])

  const pm = about.presidentMessage
  await page(
    'message-from-the-president',
    'Message from the President',
    hero('lowImpact', 'About', `# ${pm.heading}`),
    [contentBlock(`${pm.body}\n\n**${pm.author}**, ${pm.title}`)],
  )

  await page(
    'leadership-team',
    'Leadership Team',
    hero('mediumImpact', 'About', '# Leadership team\n\nThe people who lead the International Association of Transportation Regulators.', {
      media: await media(heroes['leadership-team']?.file, 'IATR leadership'),
    }),
    [{ blockType: 'peopleGrid', group: 'leadership', tone: 'white' }],
  )

  await page(
    'advisory-board',
    'Advisory Board',
    hero('mediumImpact', 'About', `# Advisory Board\n\n${c.advisoryBoardIntro}`, {
      media: await media(heroes['advisory-board']?.file, 'IATR Advisory Board'),
    }),
    [{ blockType: 'peopleGrid', group: 'advisory-board', tone: 'white' }],
  )

  await page(
    'iatr-committees',
    'Committees',
    hero('mediumImpact', 'Get involved', `# Committees & working groups\n\n${c.committeeMeetingsNote}`, {
      media: await media(heroes['iatr-committees']?.file, 'IATR committee meeting'),
    }),
    [{ blockType: 'committeesList', tone: 'white' }],
  )

  await page(
    'membership',
    'Membership',
    hero('mediumImpact', 'Membership', `# Join or renew your IATR membership\n\n${membershipIntro}`, {
      media: await media(m.benefitsImage?.file, 'IATR members at the Annual Conference'),
      links: [link('Contact us to join', '/contact-us')],
    }),
    [
      { blockType: 'splitIntro', eyebrow: 'What is IATR?', tone: 'white', heading: 'An educational association for the regulators of every kind of mobility.', body: md(m.whatIsIatr) },
      {
        blockType: 'membershipTiers',
        tone: 'navy',
        eyebrow: 'Membership options',
        heading: 'Choose your membership',
        benefits: (m.benefits as string[]).filter(notAboutPricing).map((text) => ({ text })),
        cta: { label: 'Contact us to join', url: '/contact-us' },
        note: `Questions? Email ${m.contactEmail}. Agencies paying by purchase order or check can request an invoice.`,
      },
      {
        blockType: 'featureGrid',
        tone: 'white',
        style: 'cards',
        columns: '3',
        eyebrow: 'Benefits',
        heading: 'What members get',
        items: (m.benefitCards as Json[]).map((b, i) => ({ icon: ['calendar', 'file', 'users', 'megaphone', 'education', 'network', 'globe'][i % 7], title: b.title, text: b.body })),
      },
      {
        blockType: 'featureGrid',
        tone: 'mist',
        style: 'cards',
        columns: '3',
        eyebrow: 'How to join',
        heading: 'Three steps',
        items: (m.howToJoin as Json[]).map((step, i) => ({
          title: `${i + 1}. ${step.title.replace(/ by December 31$/i, '')}`,
          text: step.body.split('. ').filter(notAboutPricing).join('. '),
        })),
      },
      contentBlock(
        `## Frequently asked questions\n\n${(m.faq as Json[])
          .filter((f) => notAboutPricing(f.question) && notAboutPricing(f.answer))
          .map((f) => `### ${f.question}\n\n${f.answer}`)
          .join('\n\n')}`,
      ),
    ],
    membershipIntro,
  )

  await page(
    'scholarship',
    s.name,
    hero('mediumImpact', 'Get involved', `# ${s.name}\n\nHelping government regulators attend the IATR Annual Conference since ${s.established}.`, {
      media: await media(s.image?.file ?? s.heroImage?.file, s.name),
      links: [link('Ask about applying', '/contact-us')],
    }),
    [
      contentBlock(
        `${s.description.replace(/^# Scholarships\s*/, '')}\n\n## ${s.eligibilityHeading}\n\n${(s.eligibility as string[]).map((x) => `- ${x}`).join('\n')}\n\n## How to apply\n\nThe application deadline for the next Annual Conference will be posted here. ${s.howToApply ?? ''}`,
      ),
    ],
  )
  notes.push(`Scholarship: the old deadline (${s.deadlineText}) was left out because it has passed. Add the new deadline.`)

  const h = c.hackathon as Json
  await page(
    'hackathon',
    h.title,
    hero('mediumImpact', 'Get involved', `# ${h.title}\n\n${h.theme}`, { media: await media(h.heroImage?.file, h.title) }),
    [contentBlock((h.sections as Json[]).map((sec) => `## ${sec.heading}\n\n${sec.body}`).join('\n\n') + (h.contactEmail ? `\n\nQuestions? Email [${h.contactEmail}](mailto:${h.contactEmail}).` : ''))],
  )

  const cp = c.contactPage as Json
  await page('contact-us', 'Contact Us', hero('lowImpact', 'Contact', '# Contact IATR\n\nQuestions about membership, events or the scholarship? Send us a message.'), [
    {
      blockType: 'content',
      columns: [
        { size: 'oneThird', enableLink: false, richText: md(`### Email\n\n[${cp.email}](mailto:${cp.email})\n\n### Mailing address\n\n${(c.site.contact.addressLines as string[]).join('  \n')}`) },
        { size: 'twoThirds', enableLink: false, richText: md(' ') },
      ],
    },
    { blockType: 'formBlock', form: contactForm.id, enableIntro: true, introContent: md('## Send a message') },
  ])

  await page(
    'subscribe-to-newsletter',
    'Subscribe to the Newsletter',
    hero('lowImpact', 'Stay informed', '# Subscribe to the IATR newsletter\n\nRegulatory updates, industry news and event announcements, in your inbox.'),
    [contentBlock(`To join the mailing list, email [${cp.email}](mailto:${cp.email}?subject=Newsletter%20subscription) with your name and agency, or use the contact form.`)],
  )
  notes.push('Newsletter: the old site used an embedded Constant Contact form; add a hosted Constant Contact sign-up link in Site Settings to replace the email instructions.')

  // ---------- globals ----------
  await payload.updateGlobal({
    slug: 'site-settings',
    context: ctx,
    data: {
      contact: {
        email: c.site.contact.email,
        mailingAddress: (c.site.contact.addressLines as string[]).join('\n'),
      },
      newsletterSignupUrl: '/subscribe-to-newsletter',
    },
  })

  const nav = (label: string, url: string, children: [string, string, string?][] = []) => ({
    link: { type: 'custom' as const, label, url },
    children: children.map(([l, u, d]) => ({ link: { type: 'custom' as const, label: l, url: u }, description: d })),
  })
  await payload.updateGlobal({
    slug: 'header',
    context: ctx,
    data: {
      navItems: [
        nav('About', '/about-us', [
          ['About IATR', '/about-us', 'Who we are and who we serve'],
          ['Mission', '/mission'],
          ['Message from the President', '/message-from-the-president'],
          ['Leadership Team', '/leadership-team'],
          ['Advisory Board', '/advisory-board'],
          ['Committees', '/iatr-committees', 'Regional and topic working groups'],
        ]),
        nav('Events', '/events', [
          ['40th Annual Conference · Houston 2027', '/events/iatr-2027-conference', 'September 21–24, 2027'],
          ['All events', '/events', 'Upcoming and past conferences'],
          ['Committee meetings', '/iatr-committees'],
        ]),
        nav('Resources', '/reports', [
          ['Reports Library', '/reports', 'Research and model regulations'],
          ['Press & News', '/posts'],
        ]),
        nav('Get Involved', '/membership', [
          ['Membership', '/membership', 'Join or renew'],
          ['Norma Reyes Scholarship', '/scholarship', 'Help attending the conference'],
          ['Hackathon', '/hackathon'],
          ['Newsletter', '/subscribe-to-newsletter'],
        ]),
        nav('Contact', '/contact-us'),
      ],
      cta: { label: 'Become a Member', url: '/membership' },
      utilityLinks: [
        { link: { type: 'custom', label: 'Newsletter', url: '/subscribe-to-newsletter' } },
        { link: { type: 'custom', label: 'Contact', url: '/contact-us' } },
      ],
    },
  })

  const col = (heading: string, links: [string, string][]) => ({
    heading,
    links: links.map(([label, url]) => ({ link: { type: 'custom' as const, label, url } })),
  })
  await payload.updateGlobal({
    slug: 'footer',
    context: ctx,
    data: {
      blurb:
        'A non-profit, professional association of government transportation officials, promoting the exchange of information and best practices since 1989.',
      columns: [
        col('About', [['About IATR', '/about-us'], ['Mission', '/mission'], ['Leadership', '/leadership-team'], ['Advisory Board', '/advisory-board'], ['Committees', '/iatr-committees']]),
        col('Resources', [['Events', '/events'], ['Reports Library', '/reports'], ['Press & News', '/posts']]),
        col('Get involved', [['Membership', '/membership'], ['Scholarship', '/scholarship'], ['Hackathon', '/hackathon'], ['Newsletter', '/subscribe-to-newsletter']]),
      ],
    },
  })
  log('Header, footer and site settings')

  fs.rmSync(tmp, { recursive: true, force: true })
  console.log('\nDone.' + (notes.length ? `\n\nNotes:\n- ${notes.join('\n- ')}` : ''))
  process.exit(0)
}

// Top-level await: `payload run` exits as soon as the module finishes importing.
try {
  await main()
} catch (err) {
  console.error(err)
  process.exit(1)
}
