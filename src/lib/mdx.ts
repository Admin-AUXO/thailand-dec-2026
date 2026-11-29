export function tickable(html: string, prefix: string): string {
  let n = 0;
  return html.replace(/<li>([\s\S]*?)<\/li>/g, (_m, inner) => {
    n++;
    return `<li class="pk" data-tick="${prefix}-${n}" role="button" tabindex="0" aria-pressed="false"><span class="bx"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span><span class="tx">${inner}</span></li>`;
  });
}

export const tickLabels = (html: string, prefix: string) => {
  const out: Record<string, string> = {};
  let n = 0;
  for (const m of html.matchAll(/<li>([\s\S]*?)<\/li>/g)) out[`${prefix}-${++n}`] = `${m[1].replace(/<[^>]+>/g, '').slice(0, 70)}`;
  return out;
};
