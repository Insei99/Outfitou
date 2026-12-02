import { run } from './backend-harness.mjs'

const results = await run()
let pass = 0
for (const r of results) {
  console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.name}${r.ok ? '' : '  -> ' + (r.extra ?? '')}`)
  if (r.ok) pass++
}
console.log(`\n${pass}/${results.length} checks passed`)
process.exit(pass === results.length ? 0 : 1)
