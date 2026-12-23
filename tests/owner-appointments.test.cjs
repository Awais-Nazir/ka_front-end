const test = require('node:test')
const assert = require('node:assert/strict')
const ts = require('typescript')
const source = require('node:fs').readFileSync(require.resolve('../lib/appointments.ts'), 'utf8')
const api = {}
new Function('exports', ts.transpile(source, { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 }))(api)

test('booking dates use the business clock across day boundaries', () => {
  assert.equal(api.businessInstant('2027-01-01T00:15','Asia/Karachi').toISOString(), '2026-12-31T19:15:00.000Z')
  assert.equal(api.businessInstant('2027-07-01T09:15','America/New_York').toISOString(), '2027-07-01T13:15:00.000Z')
})

test('nonexistent local times are rejected during daylight saving changes', () => {
  assert.ok(Number.isNaN(api.businessInstant('2027-03-14T02:30','America/New_York').getTime()))
})
