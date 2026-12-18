import { cpSync, mkdirSync } from 'fs'
import { resolve, dirname } from 'path'
import { fileURLToPath, createRequire } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const require = createRequire(import.meta.url)

const pkgDir = dirname(require.resolve('tarteaucitronjs/package.json'))
const dest = resolve(__dirname, '../public/tarteaucitron')

mkdirSync(`${dest}/lang`, { recursive: true })
mkdirSync(`${dest}/css`, { recursive: true })

cpSync(`${pkgDir}/tarteaucitron.min.js`, `${dest}/tarteaucitron.js`)
cpSync(`${pkgDir}/tarteaucitron.services.min.js`, `${dest}/tarteaucitron.services.js`)
cpSync(`${pkgDir}/css/tarteaucitron.min.css`, `${dest}/css/tarteaucitron.css`)
cpSync(`${pkgDir}/lang/tarteaucitron.fr.min.js`, `${dest}/lang/tarteaucitron.fr.js`)

console.log('tarteaucitron assets → public/tarteaucitron/')
