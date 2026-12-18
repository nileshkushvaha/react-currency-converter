// The fine looped line work printed on banknotes, drawn from one formula.
const STEPS = 1440
const ring = (radius: number, wave: number, petals: number, shift: number) =>
  Array.from({ length: STEPS + 1 }, (_, i) => {
    const angle = (i / STEPS) * Math.PI * 2
    const r = radius + wave * Math.sin(petals * angle + shift)
    return `${i ? 'L' : 'M'}${(r * Math.cos(angle)).toFixed(1)} ${(r * Math.sin(angle)).toFixed(1)}`
  }).join('')

const path = Array.from({ length: 12 }, (_, i) => ring(270, 110, 12, (i / 12) * Math.PI * 2)).join('')

export default function Rosette() {
  return (
    <svg className="rosette" viewBox="-400 -400 800 800" aria-hidden="true">
      <path d={path} />
    </svg>
  )
}
