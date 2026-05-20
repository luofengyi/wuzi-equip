import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.join(__dirname, '..', 'src')

function walk(dir, files = []) {
  for (const name of fs.readdirSync(dir)) {
    const p = path.join(dir, name)
    if (fs.statSync(p).isDirectory()) walk(p, files)
    else if (p.endsWith('.vue')) files.push(p)
  }
  return files
}

function migrate(content) {
  let s = content
  s = s.replace(/slot-scope="([^"]+)"/g, '#default="$1"')
  s = s.replace(/slot-scope='([^']+)'/g, "#default='$1'")
  s = s.replace(/\sslot="title"/g, ' #title')
  s = s.replace(/\sslot="footer"/g, ' #footer')
  s = s.replace(/:visible\.sync="/g, 'v-model="')
  s = s.replace(/visible\.sync="/g, 'v-model="')
  s = s.replace(/size="mini"/g, 'size="small"')
  s = s.replace(/<el-submenu/g, '<el-sub-menu')
  s = s.replace(/<\/el-submenu>/g, '</el-sub-menu>')
  s = s.replace(/@click\.native/g, '@click')
  s = s.replace(/:current-page\.sync="/g, 'v-model:current-page="')
  s = s.replace(/:page-size\.sync="/g, 'v-model:page-size="')
  s = s.replace(/process\.env\.VUE_APP_/g, 'import.meta.env.VITE_')
  // mapGetters in layout/sidebar already rewritten
  s = s.replace(
    /import\s*\{\s*mapGetters\s*\}\s*from\s*['"]vuex['"][\s\S]*?\.\.\.mapGetters\(\[[^\]]*\]\)[,\s]*/g,
    ''
  )
  return s
}

const viewsDir = path.join(root, 'views')
const files = walk(viewsDir)
for (const file of files) {
  const raw = fs.readFileSync(file, 'utf8')
  fs.writeFileSync(file, migrate(raw), 'utf8')
  console.log('migrated', file)
}

// api js -> ts
for (const name of ['wuzi.js', 'machine.js']) {
  const from = path.join(root, 'api', name)
  const to = path.join(root, 'api', name.replace('.js', '.ts'))
  if (fs.existsSync(from)) {
    let c = fs.readFileSync(from, 'utf8')
    c = c.replace(/process\.env\.VUE_APP_/g, 'import.meta.env.VITE_')
    fs.writeFileSync(to, c, 'utf8')
    console.log('api', to)
  }
}

// utils copy to ts
for (const name of ['download.js', 'formatter.js', 'validate.js']) {
  const from = path.join(root, 'utils', name)
  const to = path.join(root, 'utils', name.replace('.js', '.ts'))
  if (fs.existsSync(from)) {
    fs.copyFileSync(from, to)
    console.log('utils', to)
  }
}

console.log('done', files.length, 'vue files')
