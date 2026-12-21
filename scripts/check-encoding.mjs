import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

const roots = ['src', 'public', 'dist']
const files = ['index.html']
const mojibake = /[\u00c3\u00c2\u00e2]/u

function collect(root) {
  if (!existsSync(root)) return
  for (const entry of readdirSync(root)) {
    const path = join(root, entry)
    if (statSync(path).isDirectory()) collect(path)
    else if (/\.(?:html?|css|js|json|mjs|ts|tsx)$/u.test(path)) files.push(path)
  }
}

for (const root of roots) collect(root)

const failures = files.filter((path) => {
  const text = readFileSync(path, 'utf8')
  return mojibake.test(text)
})

if (failures.length > 0) {
  console.error(`Mojibake detected in: ${failures.join(', ')}`)
  process.exit(1)
}

console.log(`Encoding check passed for ${files.length} files.`)
