import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { PageRoute, SiteSettings } from '../types';

interface HeaderProps {
  settings: SiteSettings;
  currentRoute: PageRoute;
  onNavigate: (route: PageRoute) => void;
}

const NAV_ITEMS: { label: string; route: PageRoute }[] = [
  { label: 'Home', route: 'home' },
  { label: 'About', route: 'about' },
  { label: 'Contact', route: 'contact' },
];

/**
 * Clean 3-zone top navigation bar (Wordmark/Logo — 4 Links — 1 Primary Action)
 * with mobile touch-friendly drawer.
 */
export function Header({ settings, currentRoute, onNavigate }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (route: PageRoute) => {
    setMobileOpen(false);
    onNavigate(route);
  };

  return (
    <header
      className="sticky top-0 z-40 border-b backdrop-blur-md"
      style={{
        backgroundColor: 'color-mix(in srgb, var(--brand-bg) 94%, transparent)',
        borderColor: 'var(--brand-border)',
      }}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark / Optional Custom Logo */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="flex items-center gap-2.5 whitespace-nowrap shrink-0 cursor-pointer text-left"
        >
          {settings.logoUrl ? (
            <img
              src={settings.logoUrl}
              alt={settings.brandName}
              decoding="async"
              className="h-8 w-auto max-w-[140px] object-contain"
              referrerPolicy="no-referrer"
            />
          ) : null}
          <span
            className="font-heading text-lg sm:text-xl font-bold tracking-tight whitespace-nowrap"
            style={{ color: 'var(--brand-secondary)' }}
          >
            {settings.brandName}
          </span>
        </button>

        {/* Zone 2: Clean Single-Line Navigation Links */}
        <nav
          className="hidden md:flex items-center gap-7 text-sm font-medium"
          aria-label="Primary navigation"
        >
          {NAV_ITEMS.map((item) => {
            const active = currentRoute === item.route;
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => handleNav(item.route)}
                className="link-underline whitespace-nowrap shrink-0 py-1 cursor-pointer transition-colors"
                style={{
                  color: active ? 'var(--brand-primary)' : 'var(--brand-text)',
                }}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Mobile Menu Trigger */}
        <div className="flex items-center md:hidden shrink-0">
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex items-center justify-center w-11 h-11 rounded-lg border cursor-pointer"
            style={{
              borderColor: 'var(--brand-border)',
              color: 'var(--brand-text)',
            }}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div
          className="md:hidden border-t px-4 py-4 space-y-1"
          style={{
            backgroundColor: 'var(--brand-surface)',
            borderColor: 'var(--brand-border)',
          }}
        >
          {NAV_ITEMS.map((item) => {
            const active = currentRoute === item.route;
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => handleNav(item.route)}
                className="w-full text-left px-3 py-3 rounded-lg text-base font-medium cursor-pointer"
                style={{
                  color: active ? 'var(--brand-primary)' : 'var(--brand-text)',
                  backgroundColor: active ? 'var(--brand-surface-soft)' : 'transparent',
                }}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      )}
    </header>
  );
}
