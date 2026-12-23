const test = require('node:test')
const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')
const { join } = require('node:path')
const { runInNewContext } = require('node:vm')
const ts = require('typescript')

function compile(file, imports = {}) {
  const source = readFileSync(join(__dirname, '../lib', file), 'utf8')
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  })
  const exports = {}
  runInNewContext(outputText, { exports, require: name => imports[name] }, { filename: file })
  return exports
}

const brand = compile('folio-brand.ts')
const { widgetEmbedCode, widgetAppearance, widgetColor, widgetContrast, widgetAccents } = compile('widget.ts', {
  './folio-brand': brand,
})

test('uses the Folio action color for unset accents and preserves saved presets and values', () => {
  assert.equal(widgetColor(undefined), brand.folioSrgb.action)
  assert.equal(widgetColor('invalid'), brand.folioSrgb.action)
  for (const [key, { color }] of Object.entries(widgetAccents)) {
    assert.equal(widgetColor(key), color)
    assert.equal(widgetAppearance(key).fill, color)
  }
  const saved = '#ffffff'
  assert.equal(widgetColor(saved), saved)
  assert.notEqual(widgetAppearance(saved).fill, saved)
})

test('maintains 4.5:1 label contrast and a 3:1 chat boundary across sRGB samples', () => {
  const byte = value => value.toString(16).padStart(2, '0')
  for (let r = 0; r <= 255; r += 17) {
    for (let g = 0; g <= 255; g += 17) {
      for (let b = 0; b <= 255; b += 17) {
        const saved = '#' + byte(r) + byte(g) + byte(b)
        const { fill, ink } = widgetAppearance(saved)
        assert(widgetContrast(fill, ink) >= 4.5, saved)
        assert(widgetContrast(fill, brand.folioSrgb.panel) >= 3, saved)
        assert.equal(widgetColor(saved), saved)
      }
    }
  }
})

test('widget embed runs independently of the host app bootstrap', () => {
  const snippet = widgetEmbedCode('https://example.com/folio-widget.js', 'test-id')
  assert.match(snippet, /<script [^>]*\basync\b/)
  assert.match(snippet, /data-folio-bot="test-id"/)
  assert.doesNotMatch(snippet, /defer|afterInteractive/)
})
