import { ArrowDown, ArrowUp, Eye, EyeOff, RotateCcw, Save } from 'lucide-react';
import {
  BODY_FONTS,
  HEADING_FONTS,
  SECTION_LABELS,
  THEME_PRESETS,
} from '../../data/defaults';
import type { BodyFont, HeadingFont, HomeSectionId, SiteSettings } from '../../types';

interface AdminThemeTabProps {
  draft: SiteSettings;
  saving: boolean;
  onChange: (next: SiteSettings) => void;
  onSave: () => void;
  onReset: () => void;
}

const COLOR_FIELDS: { key: keyof SiteSettings['theme']; label: string; hint: string }[] = [
  { key: 'primary', label: 'Primary Color', hint: 'Main buttons, highlights & CTAs' },
  { key: 'secondary', label: 'Secondary Color', hint: 'Brand title, prices & deep accents' },
  { key: 'accent', label: 'Accent Color', hint: 'Inclusions, WhatsApp & positive cues' },
  { key: 'gold', label: 'Gold Accent', hint: 'Subtle dividers & warm borders' },
  { key: 'background', label: 'Page Background', hint: 'Main clean canvas color' },
  { key: 'surface', label: 'Card Background', hint: 'Cards, panels & forms' },
  { key: 'text', label: 'Body Text', hint: 'Headings and main readable ink' },
];

/**
 * Visual color theme, font pairing, and homepage layout editor.
 * Changes preview live across the entire site before saving to Firestore.
 */
export function AdminThemeTab({
  draft,
  saving,
  onChange,
  onSave,
  onReset,
}: AdminThemeTabProps) {
  const updateColor = (key: keyof SiteSettings['theme'], value: string) => {
    onChange({
      ...draft,
      theme: {
        ...draft.theme,
        [key]: value,
        presetName: 'Custom',
      },
    });
  };

  const applyPreset = (presetIndex: number) => {
    const preset = THEME_PRESETS[presetIndex];
    if (!preset) return;
    onChange({
      ...draft,
      theme: { ...preset },
    });
  };

  const moveSection = (index: number, direction: -1 | 1) => {
    const nextOrder = [...draft.layout.sectionOrder];
    const target = index + direction;
    if (target < 0 || target >= nextOrder.length) return;
    [nextOrder[index], nextOrder[target]] = [nextOrder[target], nextOrder[index]];
    onChange({
      ...draft,
      layout: { ...draft.layout, sectionOrder: nextOrder },
    });
  };

  const toggleSection = (sectionId: HomeSectionId) => {
    onChange({
      ...draft,
      layout: {
        ...draft.layout,
        visibleSections: {
          ...draft.layout.visibleSections,
          [sectionId]: !draft.layout.visibleSections[sectionId],
        },
      },
    });
  };

  return (
    <div className="space-y-8">
      {/* Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-heading text-2xl font-bold">Theme Colors, Fonts &amp; Layout</h2>
          <p className="text-sm" style={{ color: 'var(--brand-muted)' }}>
            Changes preview instantly on the site. Click Save to publish for all visitors.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-sm font-semibold border cursor-pointer"
            style={{ borderColor: 'var(--brand-border)' }}
          >
            <RotateCcw className="w-4 h-4" />
            <span>Discard</span>
          </button>
          <button
            type="button"
            onClick={onSave}
            disabled={saving}
            className="inline-flex items-center gap-1.5 btn-primary px-5 py-2.5 rounded-lg text-sm font-semibold cursor-pointer disabled:opacity-60"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : 'Save & Publish Theme'}</span>
          </button>
        </div>
      </div>

      {/* Preset Indian Palettes */}
      <section
        className="rounded-xl border p-6"
        style={{ backgroundColor: 'var(--brand-surface)', borderColor: 'var(--brand-border)' }}
      >
        <h3 className="font-heading text-lg font-bold mb-1">One-Click Color Palettes</h3>
        <p className="text-xs mb-4" style={{ color: 'var(--brand-muted)' }}>
          Start from a curated Indian palette, then fine-tune any shade below.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {THEME_PRESETS.map((preset, idx) => {
            const active = draft.theme.presetName === preset.presetName;
            return (
              <button
                key={preset.presetName}
                type="button"
                onClick={() => applyPreset(idx)}
                className="p-4 rounded-xl border text-left transition-colors cursor-pointer"
                style={{
                  borderColor: active ? preset.primary : 'var(--brand-border)',
                  backgroundColor: 'var(--brand-bg)',
                }}
              >
                <div className="flex items-center gap-1.5 mb-3">
                  {[preset.primary, preset.secondary, preset.accent, preset.gold].map((hex) => (
                    <span
                      key={hex}
                      className="w-6 h-6 rounded-full border border-black/10"
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
                <div className="text-sm font-semibold">{preset.presetName}</div>
                <div className="text-xs mt-0.5" style={{ color: 'var(--brand-muted)' }}>
                  {preset.headingFont}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Visual Color Pickers */}
      <section
        className="rounded-xl border p-6"
        style={{ backgroundColor: 'var(--brand-surface)', borderColor: 'var(--brand-border)' }}
      >
        <h3 className="font-heading text-lg font-bold mb-4">Custom Color Pickers</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {COLOR_FIELDS.map((field) => {
            const val = String(draft.theme[field.key]);
            return (
              <div
                key={field.key}
                className="flex items-center gap-3 p-3 rounded-lg border"
                style={{
                  borderColor: 'var(--brand-border)',
                  backgroundColor: 'var(--brand-bg)',
                }}
              >
                <input
                  type="color"
                  value={/^#[0-9a-fA-F]{6}$/.test(val) ? val : '#D95F0E'}
                  onChange={(e) => updateColor(field.key, e.target.value.toUpperCase())}
                  aria-label={field.label}
                  className="w-11 h-11 rounded-md border-0 p-0 cursor-pointer shrink-0 bg-transparent"
                />
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-semibold truncate">{field.label}</div>
                  <div className="text-xs truncate mb-1" style={{ color: 'var(--brand-muted)' }}>
                    {field.hint}
                  </div>
                  <input
                    type="text"
                    value={val}
                    maxLength={7}
                    onChange={(e) => updateColor(field.key, e.target.value)}
                    className="w-24 text-xs font-mono uppercase px-2 py-1 rounded border"
                    style={{
                      borderColor: 'var(--brand-border)',
                      backgroundColor: 'var(--brand-surface)',
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Typography & Hero Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section
          className="rounded-xl border p-6 space-y-4"
          style={{ backgroundColor: 'var(--brand-surface)', borderColor: 'var(--brand-border)' }}
        >
          <h3 className="font-heading text-lg font-bold">Fonts</h3>
          <div>
            <label htmlFor="admin-heading-font" className="block text-xs font-semibold mb-1.5">
              Heading Font
            </label>
            <select
              id="admin-heading-font"
              value={draft.theme.headingFont}
              onChange={(e) =>
                onChange({
                  ...draft,
                  theme: {
                    ...draft.theme,
                    headingFont: e.target.value as HeadingFont,
                  },
                })
              }
              className="w-full h-11 px-3 rounded-lg border text-sm"
              style={{ borderColor: 'var(--brand-border)', backgroundColor: 'var(--brand-bg)' }}
            >
              {HEADING_FONTS.map((font) => (
                <option key={font} value={font}>
                  {font}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="admin-body-font" className="block text-xs font-semibold mb-1.5">
              Body Text Font
            </label>
            <select
              id="admin-body-font"
              value={draft.theme.bodyFont}
              onChange={(e) =>
                onChange({
                  ...draft,
                  theme: {
                    ...draft.theme,
                    bodyFont: e.target.value as BodyFont,
                  },
                })
              }
              className="w-full h-11 px-3 rounded-lg border text-sm"
              style={{ borderColor: 'var(--brand-border)', backgroundColor: 'var(--brand-bg)' }}
            >
              {BODY_FONTS.map((font) => (
                <option key={font} value={font}>
                  {font}
                </option>
              ))}
            </select>
          </div>
          <div className="pt-2">
            <label className="block text-xs font-semibold mb-2">Hero Banner Style</label>
            <div className="grid grid-cols-2 gap-2">
              {(['split', 'fullbleed'] as const).map((styleMode) => {
                const active = draft.layout.heroStyle === styleMode;
                return (
                  <button
                    key={styleMode}
                    type="button"
                    onClick={() =>
                      onChange({
                        ...draft,
                        layout: { ...draft.layout, heroStyle: styleMode },
                      })
                    }
                    className="py-2.5 px-3 rounded-lg border text-xs font-semibold cursor-pointer"
                    style={{
                      backgroundColor: active ? 'var(--brand-secondary)' : 'var(--brand-bg)',
                      color: active ? '#FFFFFF' : 'var(--brand-text)',
                      borderColor: active ? 'var(--brand-secondary)' : 'var(--brand-border)',
                    }}
                  >
                    {styleMode === 'split' ? 'Split (Text + Photo)' : 'Full-Bleed Banner'}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Section Order & Visibility */}
        <section
          className="rounded-xl border p-6"
          style={{ backgroundColor: 'var(--brand-surface)', borderColor: 'var(--brand-border)' }}
        >
          <h3 className="font-heading text-lg font-bold mb-1">Home Section Order &amp; Visibility</h3>
          <p className="text-xs mb-4" style={{ color: 'var(--brand-muted)' }}>
            Reorder sections or hide blocks without editing any code.
          </p>
          <ul className="space-y-2">
            {draft.layout.sectionOrder
              .filter(
                (secId) =>
                  secId !== 'featured' && secId !== 'search' && secId !== 'cta',
              )
              .map((secId, _, arr) => {
              const idx = draft.layout.sectionOrder.indexOf(secId);
              const visible = draft.layout.visibleSections[secId];
              const isLast = secId === arr[arr.length - 1];
              return (
                <li
                  key={secId}
                  className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg border"
                  style={{
                    borderColor: 'var(--brand-border)',
                    backgroundColor: visible ? 'var(--brand-bg)' : 'var(--brand-surface-soft)',
                    opacity: visible ? 1 : 0.65,
                  }}
                >
                  <span className="text-sm font-medium">{SECTION_LABELS[secId]}</span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => moveSection(idx, -1)}
                      disabled={idx === 0}
                      aria-label={`Move ${SECTION_LABELS[secId]} up`}
                      className="w-8 h-8 rounded flex items-center justify-center border cursor-pointer disabled:opacity-30"
                      style={{ borderColor: 'var(--brand-border)' }}
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveSection(idx, 1)}
                      disabled={isLast}
                      aria-label={`Move ${SECTION_LABELS[secId]} down`}
                      className="w-8 h-8 rounded flex items-center justify-center border cursor-pointer disabled:opacity-30"
                      style={{ borderColor: 'var(--brand-border)' }}
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleSection(secId)}
                      aria-label={visible ? `Hide ${SECTION_LABELS[secId]}` : `Show ${SECTION_LABELS[secId]}`}
                      className="w-8 h-8 rounded flex items-center justify-center border cursor-pointer ml-1"
                      style={{
                        borderColor: 'var(--brand-border)',
                        color: visible ? 'var(--brand-accent)' : 'var(--brand-muted)',
                      }}
                    >
                      {visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </div>
  );
}
