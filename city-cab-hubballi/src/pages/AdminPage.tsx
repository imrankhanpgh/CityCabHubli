import { useCallback, useEffect, useState } from 'react';
import { signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  ArrowLeft,
  Database,
  Image as ImageIcon,
  Inbox,
  LogOut,
  Palette,
  Shield,
  Type,
} from 'lucide-react';
import { AdminBookingsTab } from '../components/admin/AdminBookingsTab';
import { AdminBrandTab } from '../components/admin/AdminBrandTab';
import { AdminImagesTab } from '../components/admin/AdminImagesTab';
import { AdminThemeTab } from '../components/admin/AdminThemeTab';
import { auth, BOOTSTRAPPED_ADMIN_EMAIL, googleProvider } from '../lib/firebase';
import {
  checkIsAdminUser,
  fetchBookingsAdmin,
  saveSiteSettings,
} from '../lib/firestoreService';
import { applyThemeToDocument } from '../lib/theme';
import { validateSiteSettings } from '../lib/validation';
import type { BookingEnquiry, MediaAsset, SiteSettings } from '../types';

type AdminTab = 'bookings' | 'images' | 'theme' | 'brand';

interface AdminPageProps {
  user: User | null;
  authReady: boolean;
  savedSettings: SiteSettings;
  hasFirestoreSettings: boolean;
  mediaAssets: MediaAsset[];
  mediaMap: Record<string, string>;
  onSettingsSaved: (next: SiteSettings) => void;
  onUploadMedia: (input: {
    name: string;
    dataUrl: string;
    sizeKB: number;
  }) => Promise<MediaAsset>;
  onDeleteMedia: (id: string) => Promise<void>;
  onPackagesChanged: () => Promise<void>;
  onBackToSite: () => void;
}

/**
 * Login-protected Owner Admin Panel powered by Firebase Google Authentication
 * and enforced by Firestore security rules.
 */
export function AdminPage({
  user,
  authReady,
  savedSettings,
  hasFirestoreSettings,
  mediaAssets,
  mediaMap,
  onSettingsSaved,
  onUploadMedia,
  onDeleteMedia,
  onPackagesChanged,
  onBackToSite,
}: AdminPageProps) {
  const [isAdmin, setIsAdmin] = useState(false);
  const [checkingRole, setCheckingRole] = useState(false);
  const [activeTab, setActiveTab] = useState<AdminTab>('bookings');

  const [draftSettings, setDraftSettings] = useState<SiteSettings>(savedSettings);
  const [bookings, setBookings] = useState<BookingEnquiry[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [toast, setToast] = useState<{ msg: string; isError: boolean } | null>(null);

  const showToast = useCallback((msg: string, isError = false) => {
    setToast({ msg, isError });
    window.setTimeout(() => setToast(null), 4000);
  }, []);

  useEffect(() => {
    setDraftSettings(savedSettings);
  }, [savedSettings]);

  // Live preview theme changes across the entire website while editing
  useEffect(() => {
    if (isAdmin) {
      applyThemeToDocument(draftSettings.theme);
    }
  }, [draftSettings.theme, isAdmin]);

  const loadAdminData = useCallback(async () => {
    setLoadingData(true);
    try {
      const bks = await fetchBookingsAdmin();
      setBookings(bks);
    } catch (err) {
      console.error(err);
      showToast('Unable to load enquiries. Check Firestore rules.', true);
    } finally {
      setLoadingData(false);
    }
  }, [showToast]);

  useEffect(() => {
    let active = true;
    async function verify() {
      if (!authReady) return;
      if (!user) {
        setIsAdmin(false);
        return;
      }
      setCheckingRole(true);
      const allowed = await checkIsAdminUser(user.uid, user.email, user.emailVerified);
      if (active) {
        setIsAdmin(allowed);
        setCheckingRole(false);
        if (allowed) {
          void loadAdminData();
        }
      }
    }
    void verify();
    return () => {
      active = false;
    };
  }, [authReady, user, loadAdminData]);

  const handleSignIn = async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      console.error(err);
      setAuthError('Sign-in was cancelled or blocked. Please allow popups and try again.');
    }
  };

  const handleSignOut = async () => {
    applyThemeToDocument(savedSettings.theme);
    await signOut(auth);
  };

  const handleSaveSettings = async () => {
    const err = validateSiteSettings(draftSettings);
    if (err) {
      showToast(err, true);
      return;
    }
    setSavingSettings(true);
    try {
      await saveSiteSettings(draftSettings);
      onSettingsSaved(draftSettings);
      showToast('Theme & content changes published live.');
    } catch (saveErr) {
      console.error(saveErr);
      let detail = 'Please refresh and sign in again as the admin.';
      if (saveErr instanceof Error && saveErr.message) {
        try {
          const parsed = JSON.parse(saveErr.message) as { error?: string };
          if (parsed.error) detail = parsed.error;
        } catch {
          detail = saveErr.message;
        }
      }
      showToast(`Failed to save settings: ${detail}`, true);
    } finally {
      setSavingSettings(false);
    }
  };

  const handleSeedDatabase = async () => {
    setSeeding(true);
    try {
      const { DEFAULT_SITE_SETTINGS } = await import('../data/defaults');
      await saveSiteSettings(DEFAULT_SITE_SETTINGS);
      onSettingsSaved(DEFAULT_SITE_SETTINGS);
      showToast('City Cab Hubballi defaults saved to database.');
      await onPackagesChanged();
    } catch (err) {
      console.error(err);
      showToast('Failed to save default settings.', true);
    } finally {
      setSeeding(false);
    }
  };

  // --- Loading / Sign-In Gate ---
  if (!authReady || checkingRole) {
    return (
      <div className="max-w-lg mx-auto px-4 py-24 text-center text-sm" style={{ color: 'var(--brand-muted)' }}>
        Checking secure session...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 sm:py-24">
        <div
          className="rounded-2xl border p-8 text-center"
          style={{
            backgroundColor: 'var(--brand-surface)',
            borderColor: 'var(--brand-border)',
          }}
        >
          <div
            className="w-12 h-12 rounded-xl mx-auto mb-4 flex items-center justify-center text-white"
            style={{ backgroundColor: 'var(--brand-secondary)' }}
          >
            <Shield className="w-6 h-6" />
          </div>
          <h1 className="font-heading text-3xl font-bold mb-2">Owner Admin Sign In</h1>
          <p className="text-sm leading-relaxed mb-6" style={{ color: 'var(--brand-muted)' }}>
            Sign in with your authorized Google account to customize colors, fonts, banners, travel packages, and view customer bookings.
          </p>

          {authError && (
            <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg p-3 mb-4">
              {authError}
            </p>
          )}

          <button
            type="button"
            onClick={handleSignIn}
            className="w-full btn-primary py-3.5 px-5 rounded-lg text-sm font-semibold cursor-pointer mb-4"
          >
            Sign in with Google
          </button>

          <button
            type="button"
            onClick={onBackToSite}
            className="inline-flex items-center gap-1.5 text-xs font-medium hover:underline cursor-pointer"
            style={{ color: 'var(--brand-muted)' }}
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to public website</span>
          </button>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 sm:py-24">
        <div
          className="rounded-2xl border p-8 text-center"
          style={{
            backgroundColor: 'var(--brand-surface)',
            borderColor: 'var(--brand-border)',
          }}
        >
          <h1 className="font-heading text-2xl font-bold mb-2">Access Restricted</h1>
          <p className="text-sm leading-relaxed mb-5" style={{ color: 'var(--brand-muted)' }}>
            Signed in as <strong>{user.email}</strong>. Only the authorized agency owner account ({BOOTSTRAPPED_ADMIN_EMAIL}) can edit site settings or view customer bookings.
          </p>
          <div className="flex flex-col gap-2.5">
            <button
              type="button"
              onClick={handleSignOut}
              className="btn-secondary py-2.5 px-5 rounded-lg text-sm font-semibold cursor-pointer"
            >
              Sign Out &amp; Switch Account
            </button>
            <button
              type="button"
              onClick={onBackToSite}
              className="py-2 text-xs hover:underline cursor-pointer"
              style={{ color: 'var(--brand-muted)' }}
            >
              Return to homepage
            </button>
          </div>
        </div>
      </div>
    );
  }

  const tabs: { id: AdminTab; label: string; icon: typeof Inbox }[] = [
    { id: 'bookings', label: 'Enquiries', icon: Inbox },
    { id: 'images', label: 'Images', icon: ImageIcon },
    { id: 'theme', label: 'Theme & Layout', icon: Palette },
    { id: 'brand', label: 'Brand & Contact', icon: Type },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      {/* Admin Header */}
      <div
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 mb-6 border-b"
        style={{ borderColor: 'var(--brand-border)' }}
      >
        <div>
          <button
            type="button"
            onClick={() => {
              applyThemeToDocument(savedSettings.theme);
              onBackToSite();
            }}
            className="inline-flex items-center gap-1.5 text-xs font-medium mb-2 hover:underline cursor-pointer"
            style={{ color: 'var(--brand-primary)' }}
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Live Website</span>
          </button>
          <h1 className="font-heading text-3xl font-bold">
            {savedSettings.brandName} Admin
          </h1>
          <p className="text-xs mt-1" style={{ color: 'var(--brand-muted)' }}>
            Signed in as {user.email}
          </p>
        </div>

        <button
          type="button"
          onClick={handleSignOut}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border text-sm font-medium self-start sm:self-center cursor-pointer"
          style={{ borderColor: 'var(--brand-border)' }}
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>

      {/* Explicit 1-click Seeder / Rebrand Banner */}
      {(!hasFirestoreSettings ||
        savedSettings.brandName !== 'City Cab Hubballi' ||
        savedSettings.contact.whatsapp === '919876543210') &&
        !loadingData && (
        <div
          className="rounded-xl border p-5 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          style={{
            backgroundColor: 'var(--brand-surface-soft)',
            borderColor: 'var(--brand-gold)',
          }}
        >
          <div className="flex items-start gap-3">
            <Database className="w-5 h-5 mt-0.5 shrink-0" style={{ color: 'var(--brand-primary)' }} />
            <div>
              <div className="font-semibold text-sm">Save City Cab Hubballi Defaults</div>
              <p className="text-xs mt-0.5" style={{ color: 'var(--brand-muted)' }}>
                Initialize your Firestore settings with City Cab Hubballi, +91-7829667820 WhatsApp number, and default colors. (Packages are disabled in this version.)
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleSeedDatabase}
            disabled={seeding}
            className="btn-primary px-4 py-2.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
          >
            {seeding ? 'Saving...' : 'Save Defaults'}
          </button>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className={`fixed bottom-5 right-5 z-50 px-5 py-3 rounded-lg text-sm font-semibold shadow-lg text-white ${
            toast.isError ? 'bg-red-700' : 'bg-emerald-800'
          }`}
        >
          {toast.msg}
        </div>
      )}

      {/* Tab Navigation */}
      <div
        className="flex flex-wrap gap-2 mb-8 border-b pb-3"
        style={{ borderColor: 'var(--brand-border)' }}
      >
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors"
              style={{
                backgroundColor: active ? 'var(--brand-secondary)' : 'transparent',
                color: active ? '#FFFFFF' : 'var(--brand-text)',
              }}
            >
              <Icon className="w-4 h-4" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {loadingData ? (
        <div className="py-12 text-center text-sm" style={{ color: 'var(--brand-muted)' }}>
          Loading database records...
        </div>
      ) : (
        <>
          {activeTab === 'bookings' && (
            <AdminBookingsTab
              bookings={bookings}
              brandName={draftSettings.brandName}
              onRefresh={loadAdminData}
              onToast={showToast}
            />
          )}
          {activeTab === 'images' && (
            <AdminImagesTab
              draft={draftSettings}
              mediaAssets={mediaAssets}
              mediaMap={mediaMap}
              savingSettings={savingSettings}
              onChangeSettings={setDraftSettings}
              onSaveSettings={handleSaveSettings}
              onUploadMedia={onUploadMedia}
              onDeleteMedia={onDeleteMedia}
              onToast={showToast}
            />
          )}
          {activeTab === 'theme' && (
            <AdminThemeTab
              draft={draftSettings}
              saving={savingSettings}
              onChange={setDraftSettings}
              onSave={handleSaveSettings}
              onReset={() => {
                setDraftSettings(savedSettings);
                applyThemeToDocument(savedSettings.theme);
              }}
            />
          )}
          {activeTab === 'brand' && (
            <AdminBrandTab
              draft={draftSettings}
              saving={savingSettings}
              onChange={setDraftSettings}
              onSave={handleSaveSettings}
              onReset={() => setDraftSettings(savedSettings)}
            />
          )}
        </>
      )}
    </div>
  );
}
