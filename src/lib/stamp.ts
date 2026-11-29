const f = (n: number) => n.toFixed(1);

function weave(R: number, r: number, d: number): string {
  const g = (a: number, b: number): number => (b ? g(b, a % b) : a);
  const turns = r / g(R, r);
  const steps = 90 * turns;
  const p: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * Math.PI * 2 * turns;
    p.push(`${f(60 + (R - r) * Math.cos(t) + d * Math.cos(((R - r) / r) * t))} ${f(60 + (R - r) * Math.sin(t) - d * Math.sin(((R - r) / r) * t))}`);
  }
  return `<path d="M${p.join('L')}Z"/>`;
}

const petals = (n: number, r0: number, r1: number, w: number) =>
  Array.from({ length: n }, (_, i) => `<path d="M60 ${60 - r0}C${60 - w} ${60 - (r0 + r1) / 2} ${60 - w * 0.4} ${60 - r1 + 3} 60 ${60 - r1}C${60 + w * 0.4} ${60 - r1 + 3} ${60 + w} ${60 - (r0 + r1) / 2} 60 ${60 - r0}Z" transform="rotate(${f((360 / n) * i)} 60 60)"/>`).join('');

const SET: [number, number, number, number][] = [
  [42, 15, 11, 12],
  [42, 13, 9, 16],
  [44, 12, 10, 10],
  [42, 16, 13, 14],
  [45, 14, 9, 12],
  [40, 11, 9, 18],
  [44, 18, 14, 8]
];

export function stamp(n: number, label: string): string {
  const [R, r, d, k] = SET[n % SET.length];
  const teeth = Array.from({ length: 44 }, (_, i) => {
    const a = (i / 44) * Math.PI * 2;
    return `<circle cx="${f(60 + 56 * Math.cos(a))}" cy="${f(60 + 56 * Math.sin(a))}" r="1.5" class="dot"/>`;
  }).join('');
  return `<g class="line">${teeth}<circle cx="60" cy="60" r="52"/><circle cx="60" cy="60" r="49.5"/>${petals(k * 2, 41, 49, 3)}${weave(R, r, d)}${petals(k, 21, 30, 4)}</g><circle cx="60" cy="60" r="20" class="seal"/><text x="60" y="58" text-anchor="middle" class="s1">${label.split(' ')[1]}</text><text x="60" y="70" text-anchor="middle" class="s2">DEC</text>`;
}
