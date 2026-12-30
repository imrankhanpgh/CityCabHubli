/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { ScrollControls } from './components/ScrollControls';
import { DEFAULT_SITE_SETTINGS, IMAGE_PRESET_OPTIONS } from './data/defaults';
import { auth } from './lib/firebase';
import {
  deleteMediaAssetAdmin,
  fetchMediaGallery,
  fetchSiteSettings,
  uploadMediaAssetAdmin,
} from './lib/firestoreService';
import { resolveImageSrc } from './lib/imageUtils';
import { applyThemeToDocument } from './lib/theme';
import { AboutPage } from './pages/AboutPage';
import { AdminPage } from './pages/AdminPage';
import { BookingPage } from './pages/BookingPage';
import { ContactPage } from './pages/ContactPage';
import { HomePage } from './pages/HomePage';
import type { MediaAsset, PageRoute, SiteSettings } from './types';

function parseHashRoute(): { route: PageRoute } {
  const hash = window.location.hash.replace(/^#\/?/, '').trim();
  if (!hash || hash === 'home') return { route: 'home' };
  // Packages disabled for v1 enquiry-only release — route directly to Enquiry form
  if (hash === 'packages' || hash.startsWith('package/')) return { route: 'book' };
  if (hash === 'book') return { route: 'book' };
  if (hash === 'about') return { route: 'about' };
  if (hash === 'contact') return { route: 'contact' };
  if (hash === 'admin') return { route: 'admin' };
  return { route: 'home' };
}

function MainApp() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [hasFirestoreSettings, setHasFirestoreSettings] = useState(false);
  const [mediaAssets, setMediaAssets] = useState<MediaAsset[]>([]);

  const [routeState, setRouteState] = useState<{ route: PageRoute }>(() =>
    parseHashRoute(),
  );
  const [gmpQuotaExceeded, setGmpQuotaExceeded] = useState(false);

  // Listen for Google Maps Platform quota exhaustion events
  useEffect(() => {
    const onQuotaExceeded = () => setGmpQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  // Subscribe to Firebase auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  // Load live settings + uploaded image library from Firestore (fallback cleanly to defaults)
  const loadPublicContent = useCallback(async () => {
    try {
      const [remoteSettings, remoteMedia] = await Promise.all([
        fetchSiteSettings(),
        fetchMediaGallery().catch(() => [] as MediaAsset[]),
      ]);
      setMediaAssets(remoteMedia);
      if (remoteSettings) {
        setSettings(remoteSettings);
        setHasFirestoreSettings(true);
        applyThemeToDocument(remoteSettings.theme);
      } else {
        setHasFirestoreSettings(false);
        applyThemeToDocument(DEFAULT_SITE_SETTINGS.theme);
      }
    } catch (err) {
      console.warn('Using bundled default content while database initializes:', err);
      applyThemeToDocument(DEFAULT_SITE_SETTINGS.theme);
    }
  }, []);

  const mediaMap = useMemo(() => {
    const map: Record<string, string> = {};
    for (const asset of mediaAssets) {
      map[asset.id] = asset.dataUrl;
    }
    return map;
  }, [mediaAssets]);

  // Resolve media:<id> references to displayable data URLs for public views
  const displaySettings = useMemo<SiteSettings>(() => {
    return {
      ...settings,
      logoUrl: settings.logoUrl ? resolveImageSrc(settings.logoUrl, mediaMap, '') : '',
      heroImageUrl: resolveImageSrc(
        settings.heroImageUrl,
        mediaMap,
        IMAGE_PRESET_OPTIONS[0].url,
      ),
      aboutImageUrl: resolveImageSrc(
        settings.aboutImageUrl || settings.heroImageUrl,
        mediaMap,
        IMAGE_PRESET_OPTIONS[5].url,
      ),
      galleryItems: (settings.galleryItems || [])
        .map((item) => ({
          url: resolveImageSrc(item.url, mediaMap, ''),
          label: item.label,
        }))
        .filter((item) => Boolean(item.url)),
    };
  }, [settings, mediaMap]);

  const handleUploadMedia = useCallback(
    async (input: { name: string; dataUrl: string; sizeKB: number }) => {
      const created = await uploadMediaAssetAdmin(input);
      setMediaAssets((prev) => [created, ...prev]);
      return created;
    },
    [],
  );

  const handleDeleteMedia = useCallback(async (id: string) => {
    await deleteMediaAssetAdmin(id);
    setMediaAssets((prev) => prev.filter((item) => item.id !== id));
  }, []);

  useEffect(() => {
    applyThemeToDocument(settings.theme);
  }, [settings.theme]);

  useEffect(() => {
    void loadPublicContent();
  }, [loadPublicContent]);

  // Update browser tab title dynamically when brand name changes in Admin
  useEffect(() => {
    document.title = `${settings.brandName} — Hubballi Pickups to All Over India`;
  }, [settings.brandName]);

  // Listen to browser hash navigation (Back / Forward support)
  useEffect(() => {
    const onHashChange = () => {
      setRouteState(parseHashRoute());
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = useCallback((route: PageRoute) => {
    const safeRoute: PageRoute =
      route === 'packages' || route === 'package-detail' ? 'book' : route;
    const nextHash = safeRoute === 'home' ? '#home' : `#${safeRoute}`;
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    } else {
      setRouteState({ route: safeRoute });
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
  }, []);

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{
        backgroundColor: 'var(--brand-bg)',
        color: 'var(--brand-text)',
      }}
    >
      {gmpQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      {routeState.route !== 'admin' && (
        <Header
          settings={displaySettings}
          currentRoute={routeState.route}
          onNavigate={navigate}
        />
      )}

      <main className="flex-1">
        {routeState.route === 'home' && (
          <HomePage settings={displaySettings} onNavigate={navigate} />
        )}

        {routeState.route === 'book' && (
          <BookingPage settings={displaySettings} onNavigate={navigate} />
        )}

        {routeState.route === 'about' && (
          <AboutPage settings={displaySettings} onNavigate={navigate} />
        )}

        {routeState.route === 'contact' && (
          <ContactPage settings={displaySettings} onNavigate={navigate} />
        )}

        {routeState.route === 'admin' && (
          <AdminPage
            user={user}
            authReady={authReady}
            savedSettings={settings}
            hasFirestoreSettings={hasFirestoreSettings}
            mediaAssets={mediaAssets}
            mediaMap={mediaMap}
            onSettingsSaved={(next) => {
              setSettings(next);
              setHasFirestoreSettings(true);
              applyThemeToDocument(next.theme);
            }}
            onUploadMedia={handleUploadMedia}
            onDeleteMedia={handleDeleteMedia}
            onPackagesChanged={loadPublicContent}
            onBackToSite={() => navigate('home')}
          />
        )}
      </main>

      {routeState.route !== 'admin' && (
        <>
          <Footer settings={displaySettings} onNavigate={navigate} />
          <ScrollControls />
          <FloatingWhatsApp settings={displaySettings} />
        </>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MainApp />
    </ErrorBoundary>
  );
}
