/**
 * Copy uploads saved on this computer (public/media, public/documents) into the
 * Supabase Storage bucket, at the same keys Payload's S3 adapter uses
 * (media/<file>, documents/<file>). Needed once, for files that were uploaded
 * while S3 storage was off locally. Files already in the bucket are skipped.
 *
 *   pnpm tsx scripts/sync-uploads-to-storage.ts           # dry run: lists what would upload
 *   pnpm tsx scripts/sync-uploads-to-storage.ts --upload  # actually upload
 *
 * Reads S3_BUCKET, S3_ENDPOINT, S3_REGION, S3_ACCESS_KEY_ID, S3_SECRET_ACCESS_KEY from .env.
 */
import { HeadObjectCommand, PutObjectCommand, S3Client } from '@aws-sdk/client-s3'
import 'dotenv/config'
import fs from 'fs'
import path from 'path'

const upload = process.argv.includes('--upload')
const { S3_BUCKET, S3_ENDPOINT, S3_REGION, S3_ACCESS_KEY_ID, S3_SECRET_ACCESS_KEY } = process.env

if (!S3_BUCKET || !S3_ENDPOINT || !S3_ACCESS_KEY_ID || !S3_SECRET_ACCESS_KEY) {
  console.error('Set S3_BUCKET, S3_ENDPOINT, S3_REGION, S3_ACCESS_KEY_ID and S3_SECRET_ACCESS_KEY in .env first.')
  process.exit(1)
}

const s3 = new S3Client({
  endpoint: S3_ENDPOINT,
  region: S3_REGION || 'us-east-1',
  forcePathStyle: true,
  credentials: { accessKeyId: S3_ACCESS_KEY_ID, secretAccessKey: S3_SECRET_ACCESS_KEY },
})

const types: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.pdf': 'application/pdf',
}

const exists = async (Key: string) => {
  try {
    await s3.send(new HeadObjectCommand({ Bucket: S3_BUCKET, Key }))
    return true
  } catch {
    return false
  }
}

let uploaded = 0
let skipped = 0
for (const prefix of ['media', 'documents']) {
  const dir = path.join(process.cwd(), 'public', prefix)
  if (!fs.existsSync(dir)) continue
  for (const name of fs.readdirSync(dir)) {
    const file = path.join(dir, name)
    if (!fs.statSync(file).isFile() || name.startsWith('.')) continue
    const Key = `${prefix}/${name}`
    if (await exists(Key)) {
      skipped++
      continue
    }
    if (upload) {
      await s3.send(
        new PutObjectCommand({
          Bucket: S3_BUCKET,
          Key,
          Body: fs.readFileSync(file),
          ContentType: types[path.extname(name).toLowerCase()] ?? 'application/octet-stream',
        }),
      )
    }
    uploaded++
    console.log(`${upload ? 'Uploaded' : 'Would upload'} ${Key}`)
  }
}
console.log(`\n${upload ? 'Uploaded' : 'Would upload'} ${uploaded} file(s); ${skipped} already in the bucket.`)
if (!upload && uploaded) console.log('Run again with --upload to copy them.')
