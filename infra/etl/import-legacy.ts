/**
 * ETL — Import legacy MySQL dump → PostgreSQL
 *
 * Reads legacy/qualitydiag.sql and populates:
 * - cities       ← communes (deduplicated by name+cp+lat+lng)
 * - cms_pages    ← text (diagnostic page content)
 * - seo_metadata ← text (meta titles/descriptions per diagnostic page)
 * - redirects    ← urls (old .html slugs → new /diagnostics/[slug] paths)
 * - articles     ← actualites
 * - prospects    ← contact (archived)
 *
 * Usage:
 *   pnpm run       # run against local Postgres
 *   pnpm dry-run   # print SQL without executing
 */

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import pg from 'pg'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const SQL_PATH = path.resolve(__dirname, '../../legacy/qualitydiag.sql')
const DRY_RUN = process.argv.includes('--dry-run')

const DB_CONFIG = {
  host: process.env.DB_HOST ?? 'localhost',
  port: Number(process.env.DB_PORT ?? 5432),
  database: process.env.DB_NAME ?? 'qualitydiag',
  user: process.env.DB_USER ?? 'qualitydiag',
  password: process.env.DB_PASSWORD ?? 'qualitydiag',
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function decodeHtmlEntities(str: string): string {
  return str
    .replace(/&eacute;/g, 'é').replace(/&egrave;/g, 'è').replace(/&agrave;/g, 'à')
    .replace(/&acirc;/g, 'â').replace(/&ecirc;/g, 'ê').replace(/&icirc;/g, 'î')
    .replace(/&ocirc;/g, 'ô').replace(/&ucirc;/g, 'û').replace(/&ugrave;/g, 'ù')
    .replace(/&ccedil;/g, 'ç').replace(/&rsquo;/g, '’').replace(/&lsquo;/g, '‘')
    .replace(/&rdquo;/g, '”').replace(/&ldquo;/g, '“').replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&Eacute;/g, 'É')
    .replace(/&Egrave;/g, 'È').replace(/&Agrave;/g, 'À').replace(/&Ccedil;/g, 'Ç')
    .replace(/&Icirc;/g, 'Î').replace(/&Ocirc;/g, 'Ô').replace(/&Ugrave;/g, 'Ù')
    .replace(/\r\n/g, '\n').replace(/\r/g, '\n')
}

function stripHtml(html: string): string {
  return decodeHtmlEntities(html)
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim()
}

function slugify(str: string): string {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

/** Extract all value tuples from a MySQL INSERT INTO ... VALUES (...),(...)
 *  Uses a line-by-line approach to avoid regex issues with HTML entities (;)
 */
function extractInserts(sql: string, tableName: string): string[][] {
  const lines = sql.split('\n')
  const results: string[][] = []
  let collecting = false
  let buffer = ''

  for (const rawLine of lines) {
    const line = rawLine.trimEnd()

    // Start of an INSERT block for this table
    if (line.startsWith(`INSERT INTO \`${tableName}\``) && line.includes('VALUES')) {
      collecting = true
      buffer = ''
      continue
    }

    if (!collecting) continue

    // Stop collecting on blank line, comment, or new statement
    if (line === '' || line.startsWith('--') || line.startsWith('INSERT INTO') || line.startsWith('CREATE') || line.startsWith('ALTER') || line.startsWith('DROP')) {
      collecting = false
      buffer = ''
      continue
    }

    // Accumulate — a row may span multiple physical lines (embedded \n in strings)
    buffer += (buffer ? '\n' : '') + line

    // A row ends when the buffer ends with ); or ),
    if (/\),?\s*;?\s*$/.test(line) && isRowComplete(buffer)) {
      // Extract individual rows from buffer
      const rows = splitSqlRows(buffer)
      for (const row of rows) {
        results.push(parseSqlRow(row))
      }
      buffer = ''
      // If line ended the INSERT (;), stop collecting
      if (line.endsWith(';')) collecting = false
    }
  }
  return results
}

/** Rough check: balanced parentheses ignoring string content */
function isRowComplete(buf: string): boolean {
  let depth = 0, inStr = false, escape = false
  for (const ch of buf) {
    if (escape) { escape = false; continue }
    if (ch === '\\') { escape = true; continue }
    if (ch === "'" && !escape) { inStr = !inStr; continue }
    if (!inStr) {
      if (ch === '(') depth++
      else if (ch === ')') depth--
    }
  }
  return depth === 0
}

function splitSqlRows(block: string): string[] {
  const rows: string[] = []
  let depth = 0
  let inStr = false
  let escape = false
  let start = 0

  for (let i = 0; i < block.length; i++) {
    const ch = block[i]
    if (escape) { escape = false; continue }
    if (ch === '\\') { escape = true; continue }
    if (ch === "'" && !escape) { inStr = !inStr; continue }
    if (!inStr) {
      if (ch === '(') { if (depth === 0) start = i; depth++ }
      else if (ch === ')') {
        depth--
        if (depth === 0) rows.push(block.slice(start + 1, i))
      }
    }
  }
  return rows
}

function parseSqlRow(row: string): string[] {
  const fields: string[] = []
  let inStr = false
  let escape = false
  let current = ''

  for (let i = 0; i < row.length; i++) {
    const ch = row[i]
    if (escape) { escape = false; current += ch; continue }
    if (ch === '\\') { escape = true; continue }
    if (ch === "'" && !inStr) { inStr = true; continue }
    if (ch === "'" && inStr) { inStr = false; continue }
    if (!inStr && ch === ',') { fields.push(current.trim()); current = ''; continue }
    current += ch
  }
  fields.push(current.trim())

  return fields.map(f => {
    if (f === 'NULL') return ''
    if (f.startsWith("'") && f.endsWith("'")) return f.slice(1, -1)
    return f
  })
}

// ---------------------------------------------------------------------------
// Parsers
// ---------------------------------------------------------------------------

interface LegacyCommune {
  id: number; commune: string; cp: string
  description: string; lat: number; lng: number
}

interface LegacyText {
  textid: number; titre: string; code: string
  typediag: number; menu: string; metadescription: string
}

interface LegacyUrl {
  id: number; url: string; tid: number; cid: number; aid: number
}

interface LegacyActualite {
  id: number; titre: string; contenu: string; date: string; visible: number
}

interface LegacyContact {
  id: number; nom: string; prenom: string; email: string
  telephone: string; portable: string; message: string; date: string
}

function parseSql(sql: string) {
  const communeRows = extractInserts(sql, 'communes')
  const communes: LegacyCommune[] = communeRows.map(r => ({
    id: Number(r[0]),
    commune: r[1],
    cp: r[2],
    description: r[3],
    lat: parseFloat(r[4]) || 0,
    lng: parseFloat(r[5]) || 0,
  }))

  const textRows = extractInserts(sql, 'text')
  const texts: LegacyText[] = textRows.map(r => ({
    textid: Number(r[0]),
    titre: r[1],
    code: r[2],
    typediag: Number(r[4]),
    menu: r[5],
    metadescription: r[6],
  }))

  const urlRows = extractInserts(sql, 'urls')
  const urls: LegacyUrl[] = urlRows.map(r => ({
    id: Number(r[0]),
    url: r[1],
    tid: Number(r[2]),
    cid: Number(r[3]),
    aid: Number(r[4]),
  }))

  const actualiteRows = extractInserts(sql, 'actualites')
  const actualites: LegacyActualite[] = actualiteRows.map(r => ({
    id: Number(r[0]),
    titre: r[2],
    contenu: r[3],
    date: r[5] || new Date().toISOString(),
    visible: Number(r[6]),
  }))

  const contactRows = extractInserts(sql, 'contact')
  const contacts: LegacyContact[] = contactRows.map(r => ({
    id: Number(r[0]),
    nom: r[4] ?? '',
    prenom: r[5] ?? '',
    email: r[11] ?? '',
    telephone: r[9] || r[10] || '',
    portable: r[10] ?? '',
    message: r[19] ?? '',
    date: r[12] ?? '',
  }))

  return { communes, texts, urls, actualites, contacts }
}

// ---------------------------------------------------------------------------
// Transform
// ---------------------------------------------------------------------------

function deduplicateCities(communes: LegacyCommune[]) {
  const seen = new Map<string, LegacyCommune>()
  for (const c of communes) {
    const key = `${c.commune.toLowerCase()}|${c.cp}`
    if (!seen.has(key)) seen.set(key, c)
  }
  return Array.from(seen.values())
}

// Map legacy `menu` text → diagnostic slug
const MENU_TO_SLUG: Record<string, string> = {
  'Diagnostic immobilier': 'diagnostic-immobilier',
  'Diagnostic Amiante': 'amiante',
  'Diagnostic Plomb': 'plomb',
  'Diagnostic Termites': 'termites',
  'Diagnostic Gaz': 'gaz',
  'Diagnostic Electricité': 'electricite',
  'Loi Carrez': 'loi-carrez',
  'Loi Boutin': 'loi-boutin',
  'ERP': 'erp',
  'ENSA': 'ensa',
  'Diagnostic DPE': 'dpe',
  'DTG/PPPT': 'dtg',
  'Audit énergétique': 'audit-energetique',
  'Amiante avant travaux': 'amiante-avant-travaux',
  'Assainissement': 'assainissement-collectif',
  'Infiltrométrie': 'infiltrometrie',
  'Imagerie thermique': 'imagerie-thermique',
}

// ---------------------------------------------------------------------------
// Migrate
// ---------------------------------------------------------------------------

async function migrate(client: pg.Client, data: ReturnType<typeof parseSql>) {
  const { communes, texts, urls, actualites, contacts } = data
  const uniqueCities = deduplicateCities(communes)

  let citiesInserted = 0
  let pagesInserted = 0
  let redirectsInserted = 0
  let articlesInserted = 0
  let prospectsInserted = 0

  // --- cities ---------------------------------------------------------------
  console.log(`\n→ Importing ${uniqueCities.length} cities…`)
  for (const city of uniqueCities) {
    const slug = slugify(`${city.commune}-${city.cp}`)
    const sql = `
      INSERT INTO cities (slug, name, postal_code, lat, lng, is_active)
      VALUES ($1, $2, $3, $4, $5, true)
      ON CONFLICT (slug) DO NOTHING
    `
    if (!DRY_RUN) await client.query(sql, [slug, city.commune, city.cp, city.lat, city.lng])
    else console.log(`  city: ${city.commune} (${city.cp}) → /diagnostics/${slug}`)
    citiesInserted++
  }

  // --- cms_pages + seo_metadata (diagnostic pages) -------------------------
  console.log(`\n→ Importing ${texts.length} diagnostic pages…`)
  for (const text of texts) {
    const slug = MENU_TO_SLUG[text.menu] ?? slugify(text.menu)
    const title = decodeHtmlEntities(text.titre)
    const content = decodeHtmlEntities(text.code)
    const excerpt = stripHtml(text.code).slice(0, 300)
    const metaDesc = text.metadescription
      ? decodeHtmlEntities(text.metadescription)
      : excerpt.slice(0, 160)

    const pageId = await (async () => {
      if (DRY_RUN) {
        console.log(`  page: ${text.menu} → /diagnostics/${slug}`)
        return null
      }
      const res = await client.query(
        `INSERT INTO cms_pages (slug, title, content, excerpt, status, page_type)
         VALUES ($1, $2, $3, $4, 'published', 'diagnostic')
         ON CONFLICT (slug) DO UPDATE SET title = EXCLUDED.title, content = EXCLUDED.content
         RETURNING id`,
        [slug, title, content, excerpt]
      )
      return res.rows[0]?.id as string | undefined
    })()

    if (pageId && metaDesc) {
      await client.query(
        `INSERT INTO seo_metadata (entity_type, entity_id, title, meta_description)
         VALUES ('cms_page', $1, $2, $3)
         ON CONFLICT (entity_type, entity_id) DO UPDATE
           SET title = EXCLUDED.title, meta_description = EXCLUDED.meta_description`,
        [pageId, title, metaDesc]
      )
    }
    pagesInserted++
  }

  // --- redirects (legacy .html URLs → new paths) ---------------------------
  console.log(`\n→ Importing ${urls.length} SEO redirects…`)
  for (const u of urls) {
    const source = `/${u.url}`
    // Determine target from text menu if tid > 0
    const text = texts.find(t => t.textid === u.tid)
    const target = text
      ? `/diagnostics/${MENU_TO_SLUG[text.menu] ?? slugify(text.menu)}`
      : '/nos-diagnostics'

    const sql = `
      INSERT INTO redirects (source_path, target_path, status_code, is_active)
      VALUES ($1, $2, 301, true)
      ON CONFLICT (source_path) DO NOTHING
    `
    if (!DRY_RUN) await client.query(sql, [source, target])
    else console.log(`  redirect: ${source} → ${target}`)
    redirectsInserted++
  }

  // --- articles ← actualites -----------------------------------------------
  const publishedActualites = actualites.filter(a => a.visible === 1)
  console.log(`\n→ Importing ${publishedActualites.length} articles (${actualites.length - publishedActualites.length} hidden skipped)…`)
  for (const a of publishedActualites) {
    const title = decodeHtmlEntities(a.titre)
    const content = decodeHtmlEntities(a.contenu)
    const excerpt = stripHtml(a.contenu).slice(0, 300)
    const slug = slugify(a.titre).slice(0, 200) + '-' + a.id

    const sql = `
      INSERT INTO articles (slug, title, content, excerpt, status, published_at)
      VALUES ($1, $2, $3, $4, 'published', $5::timestamptz)
      ON CONFLICT (slug) DO NOTHING
    `
    const publishedAt = a.date || new Date().toISOString()
    if (!DRY_RUN) await client.query(sql, [slug, title, content, excerpt, publishedAt])
    else console.log(`  article: ${title.slice(0, 60)}…`)
    articlesInserted++
  }

  // --- prospects ← contact (archived) ----------------------------------------
  console.log(`\n→ Importing ${contacts.length} contacts as archived prospects…`)
  for (const c of contacts) {
    if (!c.email && !c.nom) continue
    const phone = c.portable || c.telephone || null
    const sql = `
      INSERT INTO prospects (first_name, last_name, email, phone, source, status, notes)
      VALUES ($1, $2, $3, $4, 'WEBSITE_FORM', 'LOST', $5)
      ON CONFLICT DO NOTHING
    `
    const notes = c.message ? `[Import legacy] ${decodeHtmlEntities(c.message).slice(0, 500)}` : '[Import legacy]'
    if (!DRY_RUN) {
      try {
        await client.query(sql, [
          decodeHtmlEntities(c.prenom) || null,
          decodeHtmlEntities(c.nom) || null,
          c.email || null,
          phone,
          notes,
        ])
      } catch {
        // skip duplicates silently
      }
    } else {
      console.log(`  prospect: ${c.prenom} ${c.nom} <${c.email}>`)
    }
    prospectsInserted++
  }

  return { citiesInserted, pagesInserted, redirectsInserted, articlesInserted, prospectsInserted }
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

async function main() {
  console.log(`Quality'Diag — Legacy ETL${DRY_RUN ? ' (DRY RUN)' : ''}`)
  console.log(`Reading: ${SQL_PATH}`)

  if (!fs.existsSync(SQL_PATH)) {
    console.error(`ERROR: SQL dump not found at ${SQL_PATH}`)
    process.exit(1)
  }

  const sql = fs.readFileSync(SQL_PATH, 'utf-8')
  console.log(`Dump size: ${(sql.length / 1024 / 1024).toFixed(1)} MB`)

  const data = parseSql(sql)
  console.log(`\nParsed:`)
  console.log(`  communes    : ${data.communes.length} rows`)
  console.log(`  texts       : ${data.texts.length} rows`)
  console.log(`  urls        : ${data.urls.length} rows`)
  console.log(`  actualites  : ${data.actualites.length} rows`)
  console.log(`  contacts    : ${data.contacts.length} rows`)

  if (DRY_RUN) {
    await migrate({} as pg.Client, data)
    console.log('\n✓ Dry run complete — no data written')
    return
  }

  const pool = new pg.Client(DB_CONFIG)
  await pool.connect()
  console.log(`\nConnected to Postgres at ${DB_CONFIG.host}:${DB_CONFIG.port}/${DB_CONFIG.database}`)

  try {
    await pool.query('BEGIN')
    const stats = await migrate(pool, data)
    await pool.query('COMMIT')

    console.log('\n✓ Import complete:')
    console.log(`  cities     : ${stats.citiesInserted}`)
    console.log(`  cms_pages  : ${stats.pagesInserted}`)
    console.log(`  redirects  : ${stats.redirectsInserted}`)
    console.log(`  articles   : ${stats.articlesInserted}`)
    console.log(`  prospects  : ${stats.prospectsInserted}`)
  } catch (err) {
    await pool.query('ROLLBACK')
    console.error('\nERROR — rolled back:', err)
    process.exit(1)
  } finally {
    await pool.end()
  }
}

main()
