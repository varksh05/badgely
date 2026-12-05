import widths from './widths.json' with { type: 'json' }

type Table = Record<string, number>
const TABLES = widths as unknown as { regular: Table; bold: Table }

// Badges render in the reader's system UI font (SF, Segoe, Inter…), which runs a
// little wider than the Arial metrics we measure with, so add a safety margin.
const SAFETY = 1.05
const FALLBACK_EM = 0.62

export const FONT_STACK = "'Inter','SF Pro Text',-apple-system,BlinkMacSystemFont,'Segoe UI',system-ui,Helvetica,Arial,sans-serif"

export function textWidth(text: string, size: number, bold = false): number {
  if (!text) return 0
  const table = bold ? TABLES.bold : TABLES.regular
  let em = 0
  for (const ch of text) em += table[ch.codePointAt(0)!] ?? FALLBACK_EM
  return em * size * SAFETY
}
