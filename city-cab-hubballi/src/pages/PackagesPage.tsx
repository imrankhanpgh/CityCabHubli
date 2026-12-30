import { useMemo, useState } from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';
import { TRAVEL_REGIONS } from '../data/defaults';
import type { TravelPackage } from '../types';
import { PackageCard } from '../components/PackageCard';

interface PackagesPageProps {
  packages: TravelPackage[];
  initialQuery?: string;
  initialRegion?: string;
  initialMaxBudget?: number;
  onSelectPackage: (pkg: TravelPackage) => void;
}

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'duration';

/**
 * Filterable Travel Packages catalog page with clean region filter buttons,
 * keyword search, INR budget cap, and sort selector.
 */
export function PackagesPage({
  packages,
  initialQuery = '',
  initialRegion = 'All',
  initialMaxBudget = 0,
  onSelectPackage,
}: PackagesPageProps) {
  const [query, setQuery] = useState(initialQuery);
  const [selectedRegion, setSelectedRegion] = useState(initialRegion);
  const [maxBudget, setMaxBudget] = useState(initialMaxBudget);
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return packages
      .filter((pkg) => {
        if (selectedRegion !== 'All' && pkg.region !== selectedRegion) return false;
        if (maxBudget > 0 && pkg.price > maxBudget) return false;
        if (q) {
          const hay = `${pkg.title} ${pkg.destination} ${pkg.region} ${pkg.shortDescription}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'price-asc') return a.price - b.price;
        if (sortBy === 'price-desc') return b.price - a.price;
        if (sortBy === 'duration') return a.days - b.days;
        return Number(b.featured) - Number(a.featured) || a.sortOrder - b.sortOrder;
      });
  }, [packages, query, selectedRegion, maxBudget, sortBy]);

  const resetFilters = () => {
    setQuery('');
    setSelectedRegion('All');
    setMaxBudget(0);
    setSortBy('featured');
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      <div className="max-w-2xl mb-10">
        <p className="text-xs font-semibold mb-2" style={{ color: 'var(--brand-primary)' }}>
          Pickup from Hubballi · All India
        </p>
        <h1
          className="font-heading text-3xl sm:text-5xl font-bold leading-tight mb-3"
          style={{ color: 'var(--brand-text)' }}
        >
          Hubballi Routes &amp; Tour Packages
        </h1>
        <p className="text-base leading-relaxed" style={{ color: 'var(--brand-muted)' }}>
          Every cab and tour starts with a doorstep, station, or airport pickup in Hubballi — going anywhere across India at transparent rupee prices.
        </p>
      </div>

      {/* Filter Toolbar */}
      <div
        className="rounded-xl border p-4 sm:p-5 mb-8 space-y-4"
        style={{
          backgroundColor: 'var(--brand-surface)',
          borderColor: 'var(--brand-border)',
        }}
      >
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-6 relative">
            <Search
              className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              style={{ color: 'var(--brand-muted)' }}
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search destination or tour name..."
              className="w-full h-11 pl-10 pr-4 rounded-lg border text-sm"
              style={{
                backgroundColor: 'var(--brand-bg)',
                borderColor: 'var(--brand-border)',
                color: 'var(--brand-text)',
              }}
            />
          </div>

          <div className="sm:col-span-3">
            <select
              value={maxBudget}
              onChange={(e) => setMaxBudget(Number(e.target.value))}
              aria-label="Filter by maximum budget"
              className="w-full h-11 px-3 rounded-lg border text-sm tabular-nums"
              style={{
                backgroundColor: 'var(--brand-bg)',
                borderColor: 'var(--brand-border)',
                color: 'var(--brand-text)',
              }}
            >
              <option value={0}>Any budget</option>
              <option value={12000}>Under ₹12,000</option>
              <option value={17000}>Under ₹17,000</option>
              <option value={22000}>Under ₹22,000</option>
              <option value={30000}>Under ₹30,000</option>
            </select>
          </div>

          <div className="sm:col-span-3 flex items-center gap-2">
            <SlidersHorizontal
              className="w-4 h-4 shrink-0 hidden sm:block"
              style={{ color: 'var(--brand-muted)' }}
            />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label="Sort packages"
              className="w-full h-11 px-3 rounded-lg border text-sm"
              style={{
                backgroundColor: 'var(--brand-bg)',
                borderColor: 'var(--brand-border)',
                color: 'var(--brand-text)',
              }}
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="duration">Duration: Shortest first</option>
            </select>
          </div>
        </div>

        {/* Interactive Region Filter Buttons */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          {['All', ...TRAVEL_REGIONS].map((region) => {
            const active = selectedRegion === region;
            return (
              <button
                key={region}
                type="button"
                onClick={() => setSelectedRegion(region)}
                className="px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors border"
                style={{
                  backgroundColor: active ? 'var(--brand-secondary)' : 'var(--brand-bg)',
                  color: active ? '#FFFFFF' : 'var(--brand-text)',
                  borderColor: active ? 'var(--brand-secondary)' : 'var(--brand-border)',
                }}
              >
                {region}
              </button>
            );
          })}
        </div>
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between mb-6 text-sm" style={{ color: 'var(--brand-muted)' }}>
        <span className="tabular-nums">
          Showing {filtered.length} {filtered.length === 1 ? 'package' : 'packages'}
        </span>
        {(query || selectedRegion !== 'All' || maxBudget > 0) && (
          <button
            type="button"
            onClick={resetFilters}
            className="font-semibold hover:underline cursor-pointer"
            style={{ color: 'var(--brand-primary)' }}
          >
            Clear filters
          </button>
        )}
      </div>

      {filtered.length === 0 ? (
        <div
          className="rounded-xl border p-12 text-center"
          style={{
            backgroundColor: 'var(--brand-surface)',
            borderColor: 'var(--brand-border)',
          }}
        >
          <h2 className="font-heading text-xl font-semibold mb-2">No matching trips found</h2>
          <p className="text-sm mb-5" style={{ color: 'var(--brand-muted)' }}>
            Try widening your budget or clearing the search keywords.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="btn-primary px-5 py-2.5 rounded-lg text-sm font-semibold cursor-pointer"
          >
            Show All Packages
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((pkg) => (
            <PackageCard key={pkg.id} pkg={pkg} onSelect={onSelectPackage} />
          ))}
        </div>
      )}
    </div>
  );
}
