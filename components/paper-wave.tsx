/** A stack of offset curves gives the folded sheets depth at any resolution. */
const pages = Array.from({ length: 68 }, (_, index) => {
  const t = index / 67
  const turn = Math.sin(t * Math.PI)
  return [
    'M', 24 + t * 64, 194 - t * 106,
    'C', 92 + t * 48, 214 - t * 122, 132 + t * 56, 4 + t * 50, 213 + t * 52, 54 + t * 88,
    'S', 315 + turn * 28, 300 - t * 82, 456 - 42 * t, 75 - t * 55,
    'C', 400 - t * 46, 168 - t * 66, 286 - t * 32, 56 + t * 186, 218 - t * 34, 136 + t * 66,
    'S', 120 + turn * 24, 260 - t * 118, 24 + t * 64, 194 - t * 106, 'Z',
  ].map(n => typeof n === 'number' ? n.toFixed(2) : n).join(' ')
})

export function PaperWave() {
  return <svg className="paper-wave" viewBox="0 0 480 260" fill="none" stroke="currentColor" strokeWidth="1.12" aria-hidden="true" focusable="false">
    {pages.map((path, i) => <path key={i} d={path} opacity={0.36 + i / 120} />)}
  </svg>
}
