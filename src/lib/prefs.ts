export type Theme = 'dark' | 'light'
export type FontSize = 'sm' | 'md' | 'lg'
export type Density = 'compact' | 'comfortable'
export type Columns = 'auto' | '1' | '2' | '3'

export type Prefs = {
  theme: Theme
  accent: string
  fontSize: FontSize
  density: Density
  columns: Columns
  showHistory: boolean
  glassBlur: number
  /** 0–100, or null to use the theme's built-in glass opacity */
  glassOpacity: number | null
  shortcuts: boolean
}

export const DEFAULT_PREFS: Prefs = {
  theme: 'dark',
  accent: '#d4a017',
  fontSize: 'md',
  density: 'comfortable',
  columns: 'auto',
  showHistory: true,
  glassBlur: 16,
  glassOpacity: null,
  shortcuts: true,
}

export const ACCENTS = ['#d4a017', '#38bdf8', '#a78bfa', '#34d399', '#fb7185', '#f97316']

const FONT_SCALE: Record<FontSize, string> = { sm: '0.9', md: '1', lg: '1.15' }

const CACHE_KEY = 'vs_prefs'

/** Merges untrusted stored values over defaults, dropping anything invalid. */
export function sanitizePrefs(raw: unknown): Prefs {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Partial<Record<keyof Prefs, unknown>>
  const pick = <T>(v: unknown, ok: readonly T[], fallback: T): T => (ok as readonly unknown[]).includes(v) ? (v as T) : fallback
  const num = (v: unknown, min: number, max: number, fallback: number) =>
    typeof v === 'number' && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : fallback
  return {
    theme: pick(r.theme, ['dark', 'light'] as const, DEFAULT_PREFS.theme),
    accent: typeof r.accent === 'string' && /^#[0-9a-f]{6}$/i.test(r.accent) ? r.accent : DEFAULT_PREFS.accent,
    fontSize: pick(r.fontSize, ['sm', 'md', 'lg'] as const, DEFAULT_PREFS.fontSize),
    density: pick(r.density, ['compact', 'comfortable'] as const, DEFAULT_PREFS.density),
    columns: pick(r.columns, ['auto', '1', '2', '3'] as const, DEFAULT_PREFS.columns),
    showHistory: typeof r.showHistory === 'boolean' ? r.showHistory : DEFAULT_PREFS.showHistory,
    glassBlur: num(r.glassBlur, 0, 30, DEFAULT_PREFS.glassBlur),
    glassOpacity: r.glassOpacity === null || r.glassOpacity === undefined ? null : num(r.glassOpacity, 0, 100, 6),
    shortcuts: typeof r.shortcuts === 'boolean' ? r.shortcuts : DEFAULT_PREFS.shortcuts,
  }
}

export function loadCachedPrefs(): Prefs {
  try {
    return sanitizePrefs(JSON.parse(localStorage.getItem(CACHE_KEY) || 'null'))
  } catch {
    return DEFAULT_PREFS
  }
}

export function cachePrefs(p: Prefs) {
  localStorage.setItem(CACHE_KEY, JSON.stringify(p))
}

/** Pushes prefs into the document: theme attribute, CSS variables and meta theme-color. */
export function applyPrefs(p: Prefs) {
  const root = document.documentElement
  const s = root.style
  root.dataset.theme = p.theme
  s.setProperty('--gold', p.accent)
  s.setProperty('--gold2', p.accent)
  s.setProperty('--font-scale', FONT_SCALE[p.fontSize])
  s.setProperty('--pad', p.density === 'compact' ? '10px' : '16px')
  s.setProperty('--gap', p.density === 'compact' ? '8px' : '12px')
  s.setProperty('--btn-h', p.density === 'compact' ? '36px' : '44px')
  s.setProperty('--glass-blur', `${p.glassBlur}px`)
  if (p.glassOpacity === null) s.removeProperty('--glass-alpha')
  else s.setProperty('--glass-alpha', String(p.glassOpacity / 100))
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', p.theme === 'dark' ? '#0a0a0f' : '#f4f2ec')
}
