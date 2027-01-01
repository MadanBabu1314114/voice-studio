import { useState, type ReactNode } from 'react'
import { useAuth } from '../auth/AuthContext'
import { usePrefs } from '../prefs/PrefsContext'
import { ACCENTS, DEFAULT_PREFS, type Columns, type Density, type FontSize, type Prefs, type Theme } from '../lib/prefs'

function Seg<T extends string>({ value, options, onChange }: { value: T; options: [T, string][]; onChange: (v: T) => void }) {
  return (
    <div className="seg" role="group">
      {options.map(([v, label]) => (
        <button key={v} type="button" className={v === value ? 'on' : ''} aria-pressed={v === value} onClick={() => onChange(v)}>
          {label}
        </button>
      ))}
    </div>
  )
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="setting">
      <span className="lbl" style={{ margin: 0 }}>{label}</span>
      {children}
    </div>
  )
}

export default function Settings() {
  const { user, updateName } = useAuth()
  const { prefs, updatePrefs } = usePrefs()
  const [name, setName] = useState(user?.displayName || '')
  const [saved, setSaved] = useState('')

  const set = <K extends keyof Prefs>(k: K, v: Prefs[K]) => updatePrefs({ [k]: v } as Partial<Prefs>)

  return (
    <div className="glass settings">
      <strong>⚙️ Settings (saved to your account)</strong>

      <Field label="Display name">
        <div className="row">
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" style={{ flex: 1 }} />
          <button className="btn btn-ghost btn-sm" onClick={() => updateName(name).then(() => setSaved('Name saved ✓')).catch((e) => setSaved(e.message))}>Save</button>
        </div>
      </Field>

      <Field label="Theme">
        <Seg<Theme> value={prefs.theme} options={[['dark', '🌙 Dark'], ['light', '☀️ Light']]} onChange={(v) => set('theme', v)} />
      </Field>

      <Field label="Accent color">
        <div className="row swatches">
          {ACCENTS.map((c) => (
            <button
              key={c}
              type="button"
              className={`swatch${prefs.accent === c ? ' on' : ''}`}
              style={{ background: c }}
              aria-label={`Accent ${c}`}
              aria-pressed={prefs.accent === c}
              onClick={() => set('accent', c)}
            />
          ))}
          <input type="color" value={prefs.accent} onChange={(e) => set('accent', e.target.value)} aria-label="Custom accent" className="colorpick" />
        </div>
      </Field>

      <Field label="Font size">
        <Seg<FontSize> value={prefs.fontSize} options={[['sm', 'Small'], ['md', 'Medium'], ['lg', 'Large']]} onChange={(v) => set('fontSize', v)} />
      </Field>

      <Field label="Density">
        <Seg<Density> value={prefs.density} options={[['compact', 'Compact'], ['comfortable', 'Comfortable']]} onChange={(v) => set('density', v)} />
      </Field>

      <Field label="Queue columns (desktop)">
        <Seg<Columns> value={prefs.columns} options={[['auto', 'Auto'], ['1', '1'], ['2', '2'], ['3', '3']]} onChange={(v) => set('columns', v)} />
      </Field>

      <Field label="Show history panel">
        <label className="check">
          <input type="checkbox" checked={prefs.showHistory} onChange={(e) => set('showHistory', e.target.checked)} /> Show history beside the queue
        </label>
      </Field>

      <Field label={`Glass blur: ${prefs.glassBlur}px`}>
        <input type="range" min={0} max={30} value={prefs.glassBlur} onChange={(e) => set('glassBlur', Number(e.target.value))} />
      </Field>

      <Field label={prefs.glassOpacity === null ? 'Glass opacity: theme default' : `Glass opacity: ${prefs.glassOpacity}%`}>
        <div className="row" style={{ alignItems: 'center' }}>
          <input
            type="range"
            min={0}
            max={100}
            value={prefs.glassOpacity ?? 10}
            onChange={(e) => set('glassOpacity', Number(e.target.value))}
            style={{ flex: 1 }}
          />
          <button className="btn btn-ghost btn-sm" onClick={() => set('glassOpacity', null)} disabled={prefs.glassOpacity === null}>Theme default</button>
        </div>
      </Field>

      <Field label="Keyboard shortcuts">
        <label className="check">
          <input type="checkbox" checked={prefs.shortcuts} onChange={(e) => set('shortcuts', e.target.checked)} /> Enable shortcuts
        </label>
        <p className="kbd">Ctrl/⌘ + Enter = Generate All · Esc = Stop</p>
      </Field>

      <div className="row" style={{ marginTop: 12, alignItems: 'center' }}>
        <button className="btn btn-ghost btn-sm" onClick={() => updatePrefs(DEFAULT_PREFS)}>Reset to defaults</button>
        {saved && <span className="ok-msg">{saved}</span>}
      </div>
    </div>
  )
}
