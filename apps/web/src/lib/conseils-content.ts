import fs from 'fs'
import path from 'path'

const contentDir = path.join(process.cwd(), 'content', 'conseils')

export function getConseilContent(slug: string): string {
  const filePath = path.join(contentDir, `${slug}.md`)
  if (!fs.existsSync(filePath)) return ''
  const raw = fs.readFileSync(filePath, 'utf-8')
  // Supprimer le frontmatter (entre ---)
  return raw.replace(/^---[\s\S]*?---\n/, '').trim()
}
