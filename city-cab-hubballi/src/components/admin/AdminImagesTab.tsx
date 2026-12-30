import { useRef, useState, type ChangeEvent } from 'react';
import { ArrowLeft, ArrowRight, Check, Eye, EyeOff, Save, Trash2, Upload, X } from 'lucide-react';
import { IMAGE_PRESET_OPTIONS } from '../../data/defaults';
import { compressImageFile, resolveImageSrc } from '../../lib/imageUtils';
import type { GalleryItem, MediaAsset, SiteSettings } from '../../types';
import { SafeImage } from '../SafeImage';

interface AdminImagesTabProps {
  draft: SiteSettings;
  mediaAssets: MediaAsset[];
  mediaMap: Record<string, string>;
  savingSettings: boolean;
  onChangeSettings: (next: SiteSettings) => void;
  onSaveSettings: () => void;
  onUploadMedia: (input: {
    name: string;
    dataUrl: string;
    sizeKB: number;
  }) => Promise<MediaAsset>;
  onDeleteMedia: (id: string) => Promise<void>;
  onToast: (msg: string, isError?: boolean) => void;
}

/**
 * Admin Image Library:
 * - Upload images directly from laptop/PC (auto-compressed for fast loading)
 * - Shows 5 built-in images + uploaded images in one gallery
 * - One-click assignment to Header Logo, Hero Banner, or About Page Photo
 */
export function AdminImagesTab({
  draft,
  mediaAssets,
  mediaMap,
  savingSettings,
  onChangeSettings,
  onSaveSettings,
  onUploadMedia,
  onDeleteMedia,
  onToast,
}: AdminImagesTabProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleFileSelected = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setUploading(true);
    try {
      const compressed = await compressImageFile(file);
      const saved = await onUploadMedia(compressed);
      onToast(`Uploaded "${saved.name}" (${saved.sizeKB} KB). Choose where to use it below.`);
    } catch (err) {
      console.error(err);
      onToast(
        err instanceof Error ? err.message : 'Could not upload image. Try a smaller JPG/PNG/WebP.',
        true,
      );
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      await onDeleteMedia(id);
      const refVal = `media:${id}`;
      // Clear any slot pointing to the deleted image
      const next = { ...draft };
      if (next.logoUrl === refVal) next.logoUrl = '';
      if (next.heroImageUrl === refVal) next.heroImageUrl = IMAGE_PRESET_OPTIONS[0].url;
      if (next.aboutImageUrl === refVal) next.aboutImageUrl = IMAGE_PRESET_OPTIONS[5].url;
      if (next.galleryItems?.length) {
        next.galleryItems = next.galleryItems.filter((item) => item.url !== refVal);
      }
      onChangeSettings(next);
      onToast('Image removed from library.');
    } catch (err) {
      console.error(err);
      onToast('Failed to delete image.', true);
    } finally {
      setDeletingId(null);
    }
  };

  const assignSlot = (slot: 'logoUrl' | 'heroImageUrl' | 'aboutImageUrl', value: string) => {
    onChangeSettings({
      ...draft,
      [slot]: value,
    });
    const slotLabel =
      slot === 'logoUrl' ? 'Header Logo' : slot === 'heroImageUrl' ? 'Hero Banner' : 'About Photo';
    onToast(`Selected for ${slotLabel}. Click "Save Image Choices" to publish.`);
  };

  const galleryList: GalleryItem[] = draft.galleryItems || [];
  const galleryEnabled = draft.galleryEnabled !== false;

  const toggleGalleryItem = (refValue: string, defaultLabel: string) => {
    const exists = galleryList.some((item) => item.url === refValue);
    if (exists) {
      onChangeSettings({
        ...draft,
        galleryItems: galleryList.filter((item) => item.url !== refValue),
      });
      onToast('Removed from scrolling strip. Click "Save Image Choices" to publish.');
      return;
    }
    if (galleryList.length >= 25) {
      onToast('Maximum 25 images can be added to the scrolling strip.', true);
      return;
    }
    onChangeSettings({
      ...draft,
      galleryEnabled: true,
      galleryItems: [
        ...galleryList,
        { url: refValue, label: defaultLabel.slice(0, 60) },
      ],
    });
    onToast(`Added "${defaultLabel}" to scrolling strip. Click "Save Image Choices" to publish.`);
  };

  const updateGalleryLabel = (index: number, nextLabel: string) => {
    const next = galleryList.map((item, idx) =>
      idx === index ? { ...item, label: nextLabel.slice(0, 60) } : item,
    );
    onChangeSettings({ ...draft, galleryItems: next });
  };

  const moveGalleryItem = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= galleryList.length) return;
    const next = [...galleryList];
    [next[index], next[target]] = [next[target], next[index]];
    onChangeSettings({ ...draft, galleryItems: next });
  };

  const removeGalleryItem = (index: number) => {
    onChangeSettings({
      ...draft,
      galleryItems: galleryList.filter((_, idx) => idx !== index),
    });
  };

  const resolvedLogo = draft.logoUrl ? resolveImageSrc(draft.logoUrl, mediaMap, '') : '';
  const resolvedHero = resolveImageSrc(draft.heroImageUrl, mediaMap, IMAGE_PRESET_OPTIONS[0].url);
  const resolvedAbout = resolveImageSrc(
    draft.aboutImageUrl || draft.heroImageUrl,
    mediaMap,
    IMAGE_PRESET_OPTIONS[5].url,
  );

  // Combined gallery: user's uploaded images first + 5 built-in Indian travel photos
  const galleryItems: {
    key: string;
    refValue: string;
    displaySrc: string;
    label: string;
    meta: string;
    uploadedId?: string;
  }[] = [
    ...mediaAssets.map((m) => ({
      key: `up-${m.id}`,
      refValue: `media:${m.id}`,
      displaySrc: m.dataUrl,
      label: m.name,
      meta: `Uploaded · ${m.sizeKB} KB`,
      uploadedId: m.id,
    })),
    ...IMAGE_PRESET_OPTIONS.slice(0, 5).map((opt) => ({
      key: `preset-${opt.url}`,
      refValue: opt.url,
      displaySrc: opt.url,
      label: opt.label,
      meta: 'Built-in',
    })),
  ];

  return (
    <div className="space-y-8">
      {/* Header Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-heading text-2xl font-bold">Image Library &amp; Upload</h2>
          <p className="text-sm" style={{ color: 'var(--brand-muted)' }}>
            Upload photos from your laptop/PC (auto-compressed for fast loading), then choose which image appears as your Header Logo, Hero Banner, or About Photo.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => void handleFileSelected(e)}
            className="hidden"
          />
          <button
            type="button"
            disabled={uploading}
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold border cursor-pointer disabled:opacity-60"
            style={{
              borderColor: 'var(--brand-secondary)',
              color: 'var(--brand-secondary)',
              backgroundColor: 'var(--brand-surface)',
            }}
          >
            <Upload className="w-4 h-4" />
            <span>{uploading ? 'Compressing & Uploading...' : 'Upload from PC'}</span>
          </button>

          <button
            type="button"
            onClick={onSaveSettings}
            disabled={savingSettings}
            className="inline-flex items-center gap-1.5 btn-primary px-5 py-2.5 rounded-lg text-sm font-semibold cursor-pointer disabled:opacity-60"
          >
            <Save className="w-4 h-4" />
            <span>{savingSettings ? 'Saving...' : 'Save Image Choices'}</span>
          </button>
        </div>
      </div>

      {/* Active Slot Previews */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div
          className="rounded-xl border p-4 space-y-3"
          style={{ backgroundColor: 'var(--brand-surface)', borderColor: 'var(--brand-border)' }}
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold">Active Header Logo</h3>
            {draft.logoUrl && (
              <button
                type="button"
                onClick={() => assignSlot('logoUrl', '')}
                className="text-xs font-medium hover:underline cursor-pointer"
                style={{ color: 'var(--brand-primary)' }}
              >
                Use Text Only
              </button>
            )}
          </div>
          <div
            className="h-28 rounded-lg border flex items-center justify-center p-3 overflow-hidden"
            style={{ backgroundColor: 'var(--brand-bg)', borderColor: 'var(--brand-border)' }}
          >
            {resolvedLogo ? (
              <img
                src={resolvedLogo}
                alt="Active header logo"
                decoding="async"
                className="max-h-20 w-auto object-contain"
              />
            ) : (
              <span
                className="font-heading text-xl font-bold"
                style={{ color: 'var(--brand-secondary)' }}
              >
                {draft.brandName}
              </span>
            )}
          </div>
        </div>

        <div
          className="rounded-xl border p-4 space-y-3"
          style={{ backgroundColor: 'var(--brand-surface)', borderColor: 'var(--brand-border)' }}
        >
          <h3 className="text-sm font-bold">Active Hero Banner</h3>
          <div
            className="h-28 rounded-lg border overflow-hidden"
            style={{ borderColor: 'var(--brand-border)' }}
          >
            <SafeImage src={resolvedHero} alt="Active hero banner" />
          </div>
        </div>

        <div
          className="rounded-xl border p-4 space-y-3"
          style={{ backgroundColor: 'var(--brand-surface)', borderColor: 'var(--brand-border)' }}
        >
          <h3 className="text-sm font-bold">Active About Photo</h3>
          <div
            className="h-28 rounded-lg border overflow-hidden"
            style={{ borderColor: 'var(--brand-border)' }}
          >
            <SafeImage src={resolvedAbout} alt="Active about photo" />
          </div>
        </div>
      </div>

      {/* Horizontal Scrolling City Images Strip Controls */}
      <section
        className="rounded-xl border p-5 space-y-4"
        style={{ backgroundColor: 'var(--brand-surface)', borderColor: 'var(--brand-border)' }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-heading text-lg font-bold">
              Scrolling City Images (Below Hero)
            </h3>
            <p className="text-xs mt-0.5" style={{ color: 'var(--brand-muted)' }}>
              Pick photos below using the <strong>Scroll</strong> button to slowly scroll tourist city pictures beneath the Hero Banner. Edit the city caption under each thumbnail.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              onChangeSettings({ ...draft, galleryEnabled: !galleryEnabled })
            }
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border cursor-pointer shrink-0"
            style={{
              backgroundColor: galleryEnabled ? 'var(--brand-accent)' : 'var(--brand-bg)',
              color: galleryEnabled ? '#FFFFFF' : 'var(--brand-text)',
              borderColor: galleryEnabled ? 'var(--brand-accent)' : 'var(--brand-border)',
            }}
          >
            {galleryEnabled ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            <span>{galleryEnabled ? 'Showing on Home' : 'Hidden on Home'}</span>
          </button>
        </div>

        {galleryList.length === 0 ? (
          <div
            className="rounded-lg border border-dashed p-5 text-center text-xs"
            style={{ borderColor: 'var(--brand-border)', color: 'var(--brand-muted)' }}
          >
            No images selected yet. Click the <strong>Scroll</strong> button on any uploaded or built-in image below to add it to the horizontal scrolling strip.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {galleryList.map((entry, idx) => {
              const previewSrc = resolveImageSrc(entry.url, mediaMap, IMAGE_PRESET_OPTIONS[0].url);
              return (
                <div
                  key={`${entry.url}-${idx}`}
                  className="rounded-lg border overflow-hidden flex flex-col"
                  style={{
                    borderColor: 'var(--brand-border)',
                    backgroundColor: 'var(--brand-bg)',
                  }}
                >
                  <div className="aspect-[16/10] w-full overflow-hidden border-b" style={{ borderColor: 'var(--brand-border)' }}>
                    <SafeImage src={previewSrc} alt={entry.label || 'City preview'} />
                  </div>
                  <div className="p-2.5 space-y-2">
                    <input
                      type="text"
                      value={entry.label}
                      maxLength={60}
                      placeholder="City / Place name"
                      aria-label={`City caption ${idx + 1}`}
                      onChange={(e) => updateGalleryLabel(idx, e.target.value)}
                      className="w-full h-9 px-2.5 rounded border text-xs"
                      style={{
                        borderColor: 'var(--brand-border)',
                        backgroundColor: 'var(--brand-surface)',
                      }}
                    />
                    <div className="flex items-center justify-between gap-1">
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => moveGalleryItem(idx, -1)}
                          aria-label="Move left"
                          className="w-7 h-7 rounded border flex items-center justify-center cursor-pointer disabled:opacity-30"
                          style={{ borderColor: 'var(--brand-border)' }}
                        >
                          <ArrowLeft className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === galleryList.length - 1}
                          onClick={() => moveGalleryItem(idx, 1)}
                          aria-label="Move right"
                          className="w-7 h-7 rounded border flex items-center justify-center cursor-pointer disabled:opacity-30"
                          style={{ borderColor: 'var(--brand-border)' }}
                        >
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeGalleryItem(idx)}
                        aria-label={`Remove ${entry.label || 'image'} from scroll strip`}
                        className="w-7 h-7 rounded border border-red-200 text-red-700 hover:bg-red-50 flex items-center justify-center cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Image Library Grid */}
      <section className="space-y-4">
        <h3 className="font-heading text-xl font-bold">
          Choose an Image ({galleryItems.length} available)
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {galleryItems.map((item) => {
            const isHeader = draft.logoUrl === item.refValue;
            const isHero = draft.heroImageUrl === item.refValue;
            const isAbout = (draft.aboutImageUrl || draft.heroImageUrl) === item.refValue;
            const isScrolling = galleryList.some((g) => g.url === item.refValue);

            return (
              <div
                key={item.key}
                className="rounded-xl border overflow-hidden flex flex-col"
                style={{
                  backgroundColor: 'var(--brand-surface)',
                  borderColor: 'var(--brand-border)',
                }}
              >
                <div className="aspect-[4/3] w-full overflow-hidden border-b" style={{ borderColor: 'var(--brand-border)' }}>
                  <SafeImage src={item.displaySrc} alt={item.label} />
                </div>

                <div className="p-4 flex-1 flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-sm font-semibold truncate">{item.label}</div>
                      <div className="text-xs" style={{ color: 'var(--brand-muted)' }}>
                        {item.meta}
                      </div>
                    </div>

                    {item.uploadedId && (
                      <button
                        type="button"
                        disabled={deletingId === item.uploadedId}
                        onClick={() => void handleDelete(item.uploadedId!)}
                        className="w-8 h-8 rounded-lg flex items-center justify-center border border-red-200 text-red-700 hover:bg-red-50 shrink-0 cursor-pointer disabled:opacity-50"
                        aria-label={`Delete ${item.label}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  {/* Role Assignment Buttons */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 mt-auto">
                    <button
                      type="button"
                      onClick={() => assignSlot('logoUrl', item.refValue)}
                      className="py-2 px-1.5 rounded-lg text-xs font-semibold border cursor-pointer inline-flex items-center justify-center gap-1"
                      style={{
                        backgroundColor: isHeader ? 'var(--brand-secondary)' : 'var(--brand-bg)',
                        color: isHeader ? '#FFFFFF' : 'var(--brand-text)',
                        borderColor: isHeader ? 'var(--brand-secondary)' : 'var(--brand-border)',
                      }}
                    >
                      {isHeader && <Check className="w-3 h-3 shrink-0" />}
                      <span>Header</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => assignSlot('heroImageUrl', item.refValue)}
                      className="py-2 px-1.5 rounded-lg text-xs font-semibold border cursor-pointer inline-flex items-center justify-center gap-1"
                      style={{
                        backgroundColor: isHero ? 'var(--brand-primary)' : 'var(--brand-bg)',
                        color: isHero ? '#FFFFFF' : 'var(--brand-text)',
                        borderColor: isHero ? 'var(--brand-primary)' : 'var(--brand-border)',
                      }}
                    >
                      {isHero && <Check className="w-3 h-3 shrink-0" />}
                      <span>Hero</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => assignSlot('aboutImageUrl', item.refValue)}
                      className="py-2 px-1.5 rounded-lg text-xs font-semibold border cursor-pointer inline-flex items-center justify-center gap-1"
                      style={{
                        backgroundColor: isAbout ? 'var(--brand-accent)' : 'var(--brand-bg)',
                        color: isAbout ? '#FFFFFF' : 'var(--brand-text)',
                        borderColor: isAbout ? 'var(--brand-accent)' : 'var(--brand-border)',
                      }}
                    >
                      {isAbout && <Check className="w-3 h-3 shrink-0" />}
                      <span>About</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleGalleryItem(item.refValue, item.label)}
                      className="py-2 px-1.5 rounded-lg text-xs font-semibold border cursor-pointer inline-flex items-center justify-center gap-1"
                      style={{
                        backgroundColor: isScrolling ? 'var(--brand-gold)' : 'var(--brand-bg)',
                        color: isScrolling ? '#FFFFFF' : 'var(--brand-text)',
                        borderColor: isScrolling ? 'var(--brand-gold)' : 'var(--brand-border)',
                      }}
                    >
                      {isScrolling && <Check className="w-3 h-3 shrink-0" />}
                      <span>Scroll</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
