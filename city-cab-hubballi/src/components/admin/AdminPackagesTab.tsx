import { useState, type FormEvent } from 'react';
import { Edit2, Plus, Trash2, X } from 'lucide-react';
import {
  formatINR,
  IMAGE_PRESET_OPTIONS,
  slugify,
  STOCK_IMAGES,
  TRAVEL_REGIONS,
} from '../../data/defaults';
import { deletePackageAdmin, savePackageAdmin } from '../../lib/firestoreService';
import { validatePackageInput } from '../../lib/validation';
import type { ItineraryDay, TravelPackage, TravelRegion } from '../../types';
import { SafeImage } from '../SafeImage';

interface AdminPackagesTabProps {
  packages: TravelPackage[];
  onRefresh: () => Promise<void>;
  onToast: (msg: string, isError?: boolean) => void;
}

function emptyPackage(nextOrder: number): TravelPackage {
  return {
    id: '',
    title: '',
    slug: '',
    destination: '',
    region: 'Heritage',
    duration: '3 Nights / 4 Days',
    days: 4,
    nights: 3,
    price: 12000,
    originalPrice: 0,
    imageUrl: STOCK_IMAGES.rajasthan,
    shortDescription: '',
    highlights: ['Comfortable AC hotel stays', 'Private vehicle with experienced driver'],
    inclusions: ['Daily breakfast', 'Private AC cab & tolls', 'Station/airport transfers'],
    exclusions: ['Airfare or train tickets', 'Personal expenses'],
    itinerary: [
      { day: 1, title: 'Arrival & Local Evening', description: 'Pickup and hotel check-in.' },
      { day: 2, title: 'Main Sightseeing Day', description: 'Comfortable guided day tour.' },
    ],
    featured: false,
    bestTime: 'October to March',
    groupSize: '2 to 10 Travelers',
    active: true,
    sortOrder: nextOrder,
  };
}

/**
 * Full CRUD management panel for travel packages, prices, images, and itineraries.
 */
export function AdminPackagesTab({
  packages,
  onRefresh,
  onToast,
}: AdminPackagesTabProps) {
  const [editing, setEditing] = useState<TravelPackage | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [saving, setSaving] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [highlightsText, setHighlightsText] = useState('');
  const [inclusionsText, setInclusionsText] = useState('');
  const [exclusionsText, setExclusionsText] = useState('');

  const openEditor = (pkg: TravelPackage | null) => {
    const target = pkg ? { ...pkg, itinerary: [...pkg.itinerary] } : emptyPackage(packages.length + 1);
    setEditing(target);
    setIsNew(!pkg);
    setHighlightsText(target.highlights.join('\n'));
    setInclusionsText(target.inclusions.join('\n'));
    setExclusionsText(target.exclusions.join('\n'));
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;

    const cleanSlug = slugify(editing.slug || editing.title);
    const id = isNew ? cleanSlug || `trip-${Date.now()}` : editing.id;

    const payload = {
      title: editing.title.trim(),
      slug: cleanSlug,
      destination: editing.destination.trim(),
      region: editing.region,
      duration: editing.duration.trim(),
      days: Number(editing.days),
      nights: Number(editing.nights),
      price: Number(editing.price),
      originalPrice: editing.originalPrice ? Number(editing.originalPrice) : undefined,
      imageUrl: editing.imageUrl.trim(),
      shortDescription: editing.shortDescription.trim(),
      highlights: highlightsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      inclusions: inclusionsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      exclusions: exclusionsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      itinerary: editing.itinerary.map((d, idx) => ({
        day: idx + 1,
        title: d.title.trim() || `Day ${idx + 1}`,
        description: d.description.trim() || 'Sightseeing and leisure.',
      })),
      featured: editing.featured,
      bestTime: editing.bestTime.trim(),
      groupSize: editing.groupSize.trim(),
      active: editing.active,
      sortOrder: Number(editing.sortOrder ?? 10),
    };

    const validationError = validatePackageInput(payload);
    if (validationError) {
      onToast(validationError, true);
      return;
    }

    setSaving(true);
    try {
      await savePackageAdmin(id, payload, isNew);
      onToast(isNew ? 'Package added successfully.' : 'Package updated.');
      setEditing(null);
      await onRefresh();
    } catch (err) {
      console.error(err);
      onToast('Could not save package. Check permissions and fields.', true);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deletePackageAdmin(id);
      setConfirmDeleteId(null);
      onToast('Package deleted.');
      await onRefresh();
    } catch (err) {
      console.error(err);
      onToast('Could not delete package.', true);
    }
  };

  const updateItineraryDay = (idx: number, field: keyof ItineraryDay, value: string) => {
    if (!editing) return;
    const next = [...editing.itinerary];
    next[idx] = { ...next[idx], [field]: value };
    setEditing({ ...editing, itinerary: next });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-heading text-2xl font-bold">Manage Tour Packages</h2>
          <p className="text-sm" style={{ color: 'var(--brand-muted)' }}>
            Add new tours, adjust rupee pricing, swap photos, or temporarily hide seasonal routes.
          </p>
        </div>
        <button
          type="button"
          onClick={() => openEditor(null)}
          className="inline-flex items-center gap-2 btn-primary px-5 py-2.5 rounded-lg text-sm font-semibold cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Package</span>
        </button>
      </div>

      {/* Package Editor Modal/Panel */}
      {editing && (
        <form
          onSubmit={handleSave}
          className="rounded-xl border p-6 space-y-5"
          style={{
            backgroundColor: 'var(--brand-surface)',
            borderColor: 'var(--brand-primary)',
          }}
        >
          <div className="flex items-center justify-between pb-3 border-b" style={{ borderColor: 'var(--brand-border)' }}>
            <h3 className="font-heading text-xl font-bold">
              {isNew ? 'Create Travel Package' : `Edit: ${editing.title}`}
            </h3>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="w-9 h-9 rounded-lg flex items-center justify-center border cursor-pointer"
              style={{ borderColor: 'var(--brand-border)' }}
              aria-label="Close editor"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold mb-1">Package Title *</label>
              <input
                type="text"
                required
                value={editing.title}
                onChange={(e) => {
                  const title = e.target.value;
                  setEditing({
                    ...editing,
                    title,
                    slug: isNew ? slugify(title) : editing.slug,
                  });
                }}
                placeholder="e.g. Himachal Shimla & Manali Escape"
                className="w-full h-11 px-3 rounded-lg border text-sm"
                style={{ borderColor: 'var(--brand-border)', backgroundColor: 'var(--brand-bg)' }}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Region *</label>
              <select
                value={editing.region}
                onChange={(e) =>
                  setEditing({ ...editing, region: e.target.value as TravelRegion })
                }
                className="w-full h-11 px-3 rounded-lg border text-sm"
                style={{ borderColor: 'var(--brand-border)', backgroundColor: 'var(--brand-bg)' }}
              >
                {TRAVEL_REGIONS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Destination *</label>
              <input
                type="text"
                required
                value={editing.destination}
                onChange={(e) => setEditing({ ...editing, destination: e.target.value })}
                placeholder="Shimla · Manali"
                className="w-full h-11 px-3 rounded-lg border text-sm"
                style={{ borderColor: 'var(--brand-border)', backgroundColor: 'var(--brand-bg)' }}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Duration Label *</label>
              <input
                type="text"
                required
                value={editing.duration}
                onChange={(e) => setEditing({ ...editing, duration: e.target.value })}
                placeholder="4 Nights / 5 Days"
                className="w-full h-11 px-3 rounded-lg border text-sm"
                style={{ borderColor: 'var(--brand-border)', backgroundColor: 'var(--brand-bg)' }}
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-semibold mb-1">Days</label>
                <input
                  type="number"
                  min={1}
                  max={30}
                  value={editing.days}
                  onChange={(e) => setEditing({ ...editing, days: Number(e.target.value) })}
                  className="w-full h-11 px-3 rounded-lg border text-sm tabular-nums"
                  style={{ borderColor: 'var(--brand-border)', backgroundColor: 'var(--brand-bg)' }}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Nights</label>
                <input
                  type="number"
                  min={0}
                  max={30}
                  value={editing.nights}
                  onChange={(e) => setEditing({ ...editing, nights: Number(e.target.value) })}
                  className="w-full h-11 px-3 rounded-lg border text-sm tabular-nums"
                  style={{ borderColor: 'var(--brand-border)', backgroundColor: 'var(--brand-bg)' }}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Price per Person (₹) *</label>
              <input
                type="number"
                min={500}
                required
                value={editing.price}
                onChange={(e) => setEditing({ ...editing, price: Number(e.target.value) })}
                className="w-full h-11 px-3 rounded-lg border text-sm tabular-nums"
                style={{ borderColor: 'var(--brand-border)', backgroundColor: 'var(--brand-bg)' }}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Original Price (₹, optional)</label>
              <input
                type="number"
                min={0}
                value={editing.originalPrice || ''}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    originalPrice: e.target.value ? Number(e.target.value) : 0,
                  })
                }
                className="w-full h-11 px-3 rounded-lg border text-sm tabular-nums"
                style={{ borderColor: 'var(--brand-border)', backgroundColor: 'var(--brand-bg)' }}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">URL Slug</label>
              <input
                type="text"
                required
                value={editing.slug}
                onChange={(e) => setEditing({ ...editing, slug: slugify(e.target.value) })}
                className="w-full h-11 px-3 rounded-lg border text-sm font-mono"
                style={{ borderColor: 'var(--brand-border)', backgroundColor: 'var(--brand-bg)' }}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Best Time to Visit</label>
              <input
                type="text"
                value={editing.bestTime}
                onChange={(e) => setEditing({ ...editing, bestTime: e.target.value })}
                className="w-full h-11 px-3 rounded-lg border text-sm"
                style={{ borderColor: 'var(--brand-border)', backgroundColor: 'var(--brand-bg)' }}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Group Size</label>
              <input
                type="text"
                value={editing.groupSize}
                onChange={(e) => setEditing({ ...editing, groupSize: e.target.value })}
                className="w-full h-11 px-3 rounded-lg border text-sm"
                style={{ borderColor: 'var(--brand-border)', backgroundColor: 'var(--brand-bg)' }}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Display Order</label>
              <input
                type="number"
                min={0}
                max={999}
                value={editing.sortOrder}
                onChange={(e) => setEditing({ ...editing, sortOrder: Number(e.target.value) })}
                className="w-full h-11 px-3 rounded-lg border text-sm tabular-nums"
                style={{ borderColor: 'var(--brand-border)', backgroundColor: 'var(--brand-bg)' }}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
            <div className="lg:col-span-4">
              <label className="block text-xs font-semibold mb-1">Built-in Photo</label>
              <select
                value={
                  IMAGE_PRESET_OPTIONS.some((p) => p.url === editing.imageUrl)
                    ? editing.imageUrl
                    : ''
                }
                onChange={(e) => {
                  if (e.target.value) setEditing({ ...editing, imageUrl: e.target.value });
                }}
                className="w-full h-11 px-3 rounded-lg border text-sm"
                style={{ borderColor: 'var(--brand-border)', backgroundColor: 'var(--brand-bg)' }}
              >
                <option value="">Custom URL...</option>
                {IMAGE_PRESET_OPTIONS.map((opt) => (
                  <option key={opt.url} value={opt.url}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="lg:col-span-6">
              <label className="block text-xs font-semibold mb-1">Image URL</label>
              <input
                type="text"
                value={editing.imageUrl}
                onChange={(e) => setEditing({ ...editing, imageUrl: e.target.value })}
                className="w-full h-11 px-3 rounded-lg border text-sm"
                style={{ borderColor: 'var(--brand-border)', backgroundColor: 'var(--brand-bg)' }}
              />
            </div>
            <div className="lg:col-span-2">
              <div
                className="aspect-[4/3] rounded-lg overflow-hidden border"
                style={{ borderColor: 'var(--brand-border)' }}
              >
                <SafeImage src={editing.imageUrl} alt="Package preview" />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">Short Description *</label>
            <textarea
              rows={2}
              required
              maxLength={280}
              value={editing.shortDescription}
              onChange={(e) => setEditing({ ...editing, shortDescription: e.target.value })}
              className="w-full p-3 rounded-lg border text-sm"
              style={{ borderColor: 'var(--brand-border)', backgroundColor: 'var(--brand-bg)' }}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Highlights (one per line)</label>
              <textarea
                rows={4}
                value={highlightsText}
                onChange={(e) => setHighlightsText(e.target.value)}
                className="w-full p-3 rounded-lg border text-xs leading-relaxed"
                style={{ borderColor: 'var(--brand-border)', backgroundColor: 'var(--brand-bg)' }}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Inclusions (one per line)</label>
              <textarea
                rows={4}
                value={inclusionsText}
                onChange={(e) => setInclusionsText(e.target.value)}
                className="w-full p-3 rounded-lg border text-xs leading-relaxed"
                style={{ borderColor: 'var(--brand-border)', backgroundColor: 'var(--brand-bg)' }}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Exclusions (one per line)</label>
              <textarea
                rows={4}
                value={exclusionsText}
                onChange={(e) => setExclusionsText(e.target.value)}
                className="w-full p-3 rounded-lg border text-xs leading-relaxed"
                style={{ borderColor: 'var(--brand-border)', backgroundColor: 'var(--brand-bg)' }}
              />
            </div>
          </div>

          {/* Day-by-Day Itinerary */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold">Day-by-Day Itinerary</label>
              <button
                type="button"
                onClick={() =>
                  setEditing({
                    ...editing,
                    itinerary: [
                      ...editing.itinerary,
                      {
                        day: editing.itinerary.length + 1,
                        title: '',
                        description: '',
                      },
                    ],
                  })
                }
                className="text-xs font-semibold hover:underline cursor-pointer"
                style={{ color: 'var(--brand-primary)' }}
              >
                + Add Day
              </button>
            </div>
            {editing.itinerary.map((item, idx) => (
              <div
                key={idx}
                className="grid grid-cols-1 sm:grid-cols-12 gap-2 p-3 rounded-lg border"
                style={{ borderColor: 'var(--brand-border)', backgroundColor: 'var(--brand-bg)' }}
              >
                <div className="sm:col-span-4">
                  <input
                    type="text"
                    placeholder={`Day ${idx + 1} title`}
                    value={item.title}
                    onChange={(e) => updateItineraryDay(idx, 'title', e.target.value)}
                    className="w-full h-9 px-2.5 rounded border text-xs"
                    style={{ borderColor: 'var(--brand-border)', backgroundColor: 'var(--brand-surface)' }}
                  />
                </div>
                <div className="sm:col-span-7">
                  <input
                    type="text"
                    placeholder="Day details"
                    value={item.description}
                    onChange={(e) => updateItineraryDay(idx, 'description', e.target.value)}
                    className="w-full h-9 px-2.5 rounded border text-xs"
                    style={{ borderColor: 'var(--brand-border)', backgroundColor: 'var(--brand-surface)' }}
                  />
                </div>
                <div className="sm:col-span-1 flex justify-end">
                  <button
                    type="button"
                    onClick={() =>
                      setEditing({
                        ...editing,
                        itinerary: editing.itinerary.filter((_, i) => i !== idx),
                      })
                    }
                    className="w-9 h-9 rounded flex items-center justify-center text-red-700 hover:bg-red-50 cursor-pointer"
                    aria-label="Remove day"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-6 pt-2">
            <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={editing.featured}
                onChange={(e) => setEditing({ ...editing, featured: e.target.checked })}
                className="w-4 h-4"
              />
              <span>Show on Homepage (Featured)</span>
            </label>
            <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={editing.active}
                onChange={(e) => setEditing({ ...editing, active: e.target.checked })}
                className="w-4 h-4"
              />
              <span>Visible to Customers (Active)</span>
            </label>
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t" style={{ borderColor: 'var(--brand-border)' }}>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="px-4 py-2.5 rounded-lg text-sm font-semibold border cursor-pointer"
              style={{ borderColor: 'var(--brand-border)' }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="btn-primary px-6 py-2.5 rounded-lg text-sm font-semibold cursor-pointer disabled:opacity-60"
            >
              {saving ? 'Saving...' : isNew ? 'Create Package' : 'Save Changes'}
            </button>
          </div>
        </form>
      )}

      {/* Existing Packages List */}
      <div className="space-y-3">
        {packages.map((pkg) => (
          <div
            key={pkg.id}
            className="rounded-xl border p-4 flex flex-col sm:flex-row items-start sm:items-center gap-4 justify-between"
            style={{ backgroundColor: 'var(--brand-surface)', borderColor: 'var(--brand-border)' }}
          >
            <div className="flex items-center gap-4 min-w-0">
              <div
                className="w-20 h-16 rounded-lg overflow-hidden shrink-0 border"
                style={{ borderColor: 'var(--brand-border)' }}
              >
                <SafeImage src={pkg.imageUrl} alt={pkg.title} />
              </div>
              <div className="min-w-0">
                <div className="font-semibold text-base truncate">{pkg.title}</div>
                <div className="text-xs mt-0.5" style={{ color: 'var(--brand-muted)' }}>
                  {pkg.destination} · {pkg.duration} · {pkg.active ? 'Published' : 'Hidden'}
                  {pkg.featured ? ' · Featured' : ''}
                </div>
                <div
                  className="text-sm font-bold tabular-nums mt-1"
                  style={{ color: 'var(--brand-secondary)' }}
                >
                  {formatINR(pkg.price)}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
              <button
                type="button"
                onClick={() => openEditor(pkg)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border cursor-pointer"
                style={{ borderColor: 'var(--brand-border)' }}
              >
                <Edit2 className="w-3.5 h-3.5" />
                <span>Edit</span>
              </button>

              {confirmDeleteId === pkg.id ? (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleDelete(pkg.id)}
                    className="px-3 py-2 rounded-lg text-xs font-semibold bg-red-700 text-white cursor-pointer"
                  >
                    Confirm
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(null)}
                    className="px-2.5 py-2 rounded-lg text-xs border cursor-pointer"
                    style={{ borderColor: 'var(--brand-border)' }}
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDeleteId(pkg.id)}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-lg text-xs font-semibold text-red-700 border border-red-200 hover:bg-red-50 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete</span>
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
