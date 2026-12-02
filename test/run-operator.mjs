import { run } from './operator-harness.mjs'
const results = await run()
let failed = 0
for (const r of results) { console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.name}${r.ok ? '' : '  -> ' + (r.extra || '')}`); if (!r.ok) failed++ }
console.log(`\n${results.length - failed}/${results.length} operator-mode checks passed`)
if (failed) process.exit(1)
