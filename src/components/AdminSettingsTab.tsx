import React, { useEffect, useState } from 'react';
import { deleteDoc, doc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { Plus, Trash2 } from 'lucide-react';
import { BUNDLED_PHOTO_OPTIONS } from '../data/assets';
import {
  db,
  handleFirestoreError,
  isQuotaExceededError,
  OperationType,
} from '../lib/firebase';
import {
  cleanWhatsappNumber,
  generateDocId,
  isSafeImageUrl,
  isSafeWebUrl,
  slugifyId,
} from '../lib/helpers';
import {
  DayOfWeek,
  DeliveryZone,
  FIELD_LIMITS,
  GalleryCategory,
  GalleryItem,
  GuestReview,
  SiteSettings,
} from '../types';
import { SafeImage } from './SafeImage';

interface AdminSettingsTabProps {
  settings: SiteSettings;
  gallery: GalleryItem[];
  reviews: GuestReview[];
  usingCloudData: boolean;
  onRefresh: () => Promise<void>;
  onNotice: (kind: 'success' | 'error', text: string) => void;
}

const DAYS: DayOfWeek[] = [
  'None',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];

const GALLERY_CATEGORIES: GalleryCategory[] = ['Food', 'Café', 'Events'];

export const AdminSettingsTab: React.FC<AdminSettingsTabProps> = ({
  settings,
  gallery,
  reviews,
  usingCloudData,
  onRefresh,
  onNotice,
}) => {
  const [form, setForm] = useState<SiteSettings>(settings);
  const [savingSettings, setSavingSettings] = useState(false);

  const [newPhoto, setNewPhoto] = useState({
    title: '',
    titleUr: '',
    category: 'Food' as GalleryCategory,
    imageUrl: BUNDLED_PHOTO_OPTIONS[1].value as string,
    alt: '',
  });
  const [savingPhoto, setSavingPhoto] = useState(false);
  const [confirmDeletePhotoId, setConfirmDeletePhotoId] = useState<string | null>(null);

  const [newReview, setNewReview] = useState({
    author: '',
    source: 'Google',
    rating: 5,
    quote: '',
    published: true,
  });
  const [savingReview, setSavingReview] = useState(false);
  const [confirmDeleteReviewId, setConfirmDeleteReviewId] = useState<string | null>(null);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const handleZoneChange = (idx: number, patch: Partial<DeliveryZone>) => {
    setForm((prev) => {
      const next = [...prev.deliveryZones];
      next[idx] = { ...next[idx], ...patch };
      return { ...prev, deliveryZones: next };
    });
  };

  const handleAddZone = () => {
    if (form.deliveryZones.length >= FIELD_LIMITS.maxZones) return;
    setForm((prev) => ({
      ...prev,
      deliveryZones: [
        ...prev.deliveryZones,
        {
          id: generateDocId('zone').slice(0, 24),
          name: '',
          feePkr: 150,
          minOrderPkr: 700,
          etaMinutes: '30–40 min',
        },
      ],
    }));
  };

  const handleRemoveZone = (idx: number) => {
    setForm((prev) => ({
      ...prev,
      deliveryZones: prev.deliveryZones.filter((_, i) => i !== idx),
    }));
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const wa = cleanWhatsappNumber(form.whatsappNumber);
    if (!/^[0-9]{10,20}$/.test(wa)) {
      onNotice('error', 'WhatsApp number must contain 10 to 20 digits (e.g. 923289780459).');
      return;
    }
    if (form.phonePrimary.trim().length < 7) {
      onNotice('error', 'Primary phone number is required.');
      return;
    }
    if (!form.brandName.trim() || !form.address.trim() || !form.emailPrimary.trim()) {
      onNotice('error', 'Brand name, address, and primary email are required.');
      return;
    }
    if (!/^[0-2][0-9]:[0-5][0-9]$/.test(form.openTime) || !/^[0-2][0-9]:[0-5][0-9]$/.test(form.closeTime)) {
      onNotice('error', 'Opening and closing times must use HH:MM format.');
      return;
    }
    const urls = [
      { label: 'Instagram', value: (form.instagramUrl || '').trim(), max: 300 },
      { label: 'Facebook', value: (form.facebookUrl || '').trim(), max: 300 },
      { label: 'TikTok', value: (form.tiktokUrl || '').trim(), max: 300 },
      { label: 'Google Review', value: (form.googleReviewUrl || '').trim(), max: 400 },
    ];
    for (const u of urls) {
      if (u.value && (!isSafeWebUrl(u.value) || u.value.length > u.max)) {
        onNotice('error', `${u.label} URL must start with https://`);
        return;
      }
    }

    const cleanZones: DeliveryZone[] = form.deliveryZones
      .filter((z) => z.name.trim().length > 0)
      .slice(0, FIELD_LIMITS.maxZones)
      .map((z) => ({
        id: slugifyId(z.id || z.name, 'zone').slice(0, 40),
        name: z.name.trim().slice(0, 80),
        feePkr: Math.max(0, Math.min(50000, Math.round(Number(z.feePkr) || 0))),
        minOrderPkr: Math.max(0, Math.min(100000, Math.round(Number(z.minOrderPkr) || 0))),
        etaMinutes: (z.etaMinutes || '30–40 min').trim().slice(0, 40),
      }));

    setSavingSettings(true);
    try {
      await setDoc(doc(db, 'settings', 'public'), {
        brandName: form.brandName.trim().slice(0, 120),
        address: form.address.trim().slice(0, 240),
        addressUr: (form.addressUr || '').trim().slice(0, 300),
        phonePrimary: form.phonePrimary.trim().slice(0, 30),
        phoneSecondary: (form.phoneSecondary || '').trim().slice(0, 30),
        whatsappNumber: wa,
        emailPrimary: form.emailPrimary.trim().slice(0, 120),
        emailSecondary: (form.emailSecondary || '').trim().slice(0, 120),
        openTime: form.openTime,
        closeTime: form.closeTime,
        closedDay: form.closedDay,
        bannerEnabled: Boolean(form.bannerEnabled),
        bannerText: (form.bannerText || '').trim().slice(0, FIELD_LIMITS.bannerText),
        bannerTextUr: (form.bannerTextUr || '').trim().slice(0, FIELD_LIMITS.bannerTextUr),
        instagramUrl: (form.instagramUrl || '').trim().slice(0, 300),
        facebookUrl: (form.facebookUrl || '').trim().slice(0, 300),
        tiktokUrl: (form.tiktokUrl || '').trim().slice(0, 300),
        googleReviewUrl: (form.googleReviewUrl || '').trim().slice(0, 400),
        deliveryZones: cleanZones,
        updatedAt: serverTimestamp(),
      });
      await onRefresh();
      onNotice('success', 'Café settings and offers saved.');
    } catch (err) {
      onNotice(
        'error',
        isQuotaExceededError(err)
          ? 'Daily database quota reached. Could not save settings.'
          : 'Could not save settings. Please check your inputs.',
      );
      try {
        handleFirestoreError(err, OperationType.WRITE, 'settings/public');
      } catch {
        // Logged structured FirestoreErrorInfo.
      }
    } finally {
      setSavingSettings(false);
    }
  };

  const handleAddPhoto = async (e: React.FormEvent) => {
    e.preventDefault();
    const title = newPhoto.title.trim().slice(0, 120);
    const url = newPhoto.imageUrl.trim();
    const alt = (newPhoto.alt.trim() || title).slice(0, 200);
    if (!title || !url || !isSafeImageUrl(url)) {
      onNotice('error', 'Provide a title and a valid bundled path or https:// image URL.');
      return;
    }
    setSavingPhoto(true);
    try {
      await setDoc(doc(db, 'gallery', generateDocId('gal')), {
        title,
        titleUr: newPhoto.titleUr.trim().slice(0, 160),
        category: newPhoto.category,
        imageUrl: url,
        alt,
        sortOrder: gallery.length + 1,
        updatedAt: serverTimestamp(),
      });
      setNewPhoto({
        title: '',
        titleUr: '',
        category: 'Food',
        imageUrl: BUNDLED_PHOTO_OPTIONS[1].value,
        alt: '',
      });
      await onRefresh();
      onNotice('success', 'Gallery photo added.');
    } catch (err) {
      onNotice('error', 'Could not add gallery photo.');
      try {
        handleFirestoreError(err, OperationType.CREATE, 'gallery');
      } catch {
        // Logged structured FirestoreErrorInfo.
      }
    } finally {
      setSavingPhoto(false);
    }
  };

  const handleDeletePhoto = async (id: string) => {
    if (!usingCloudData) {
      onNotice('error', 'Publish defaults to the cloud before deleting bundled photos.');
      setConfirmDeletePhotoId(null);
      return;
    }
    try {
      await deleteDoc(doc(db, 'gallery', id));
      await onRefresh();
      onNotice('success', 'Gallery photo removed.');
    } catch (err) {
      onNotice('error', 'Could not remove photo.');
      try {
        handleFirestoreError(err, OperationType.DELETE, `gallery/${id}`);
      } catch {
        // Logged structured FirestoreErrorInfo.
      }
    } finally {
      setConfirmDeletePhotoId(null);
    }
  };

  const handleAddReview = async (e: React.FormEvent) => {
    e.preventDefault();
    const author = newReview.author.trim().slice(0, 80);
    const source = (newReview.source.trim() || 'Google').slice(0, 60);
    const quote = newReview.quote.trim().slice(0, 500);
    const rating = Math.max(1, Math.min(5, Math.round(Number(newReview.rating) || 5)));
    if (!author || quote.length < 4) {
      onNotice('error', 'Enter a guest name and a review quote (at least 4 characters).');
      return;
    }
    setSavingReview(true);
    try {
      await setDoc(doc(db, 'reviews', generateDocId('rev')), {
        author,
        source,
        rating,
        quote,
        published: newReview.published,
        updatedAt: serverTimestamp(),
      });
      setNewReview({ author: '', source: 'Google', rating: 5, quote: '', published: true });
      await onRefresh();
      onNotice('success', 'Guest review saved.');
    } catch (err) {
      onNotice('error', 'Could not save review.');
      try {
        handleFirestoreError(err, OperationType.CREATE, 'reviews');
      } catch {
        // Logged structured FirestoreErrorInfo.
      }
    } finally {
      setSavingReview(false);
    }
  };

  const handleToggleReview = async (rev: GuestReview) => {
    try {
      await updateDoc(doc(db, 'reviews', rev.id), {
        published: !rev.published,
        updatedAt: serverTimestamp(),
      });
      await onRefresh();
    } catch (err) {
      onNotice('error', 'Could not update review visibility.');
      try {
        handleFirestoreError(err, OperationType.UPDATE, `reviews/${rev.id}`);
      } catch {
        // Logged structured FirestoreErrorInfo.
      }
    }
  };

  const handleDeleteReview = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'reviews', id));
      await onRefresh();
      onNotice('success', 'Review deleted.');
    } catch (err) {
      onNotice('error', 'Could not delete review.');
      try {
        handleFirestoreError(err, OperationType.DELETE, `reviews/${id}`);
      } catch {
        // Logged structured FirestoreErrorInfo.
      }
    } finally {
      setConfirmDeleteReviewId(null);
    }
  };

  return (
    <div className="space-y-8">
      {/* Main Café Settings Form */}
      <form
        onSubmit={handleSaveSettings}
        className="bg-[#FCFBF8] border border-[#DED8CA] rounded-xl p-6 space-y-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#EAE4D7]">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#1B3738]">
              Café Details, Hours &amp; Announcement Banner
            </h2>
            <p className="text-xs text-[#4A5656] mt-0.5">
              Updates apply immediately across the header, footer, WhatsApp order links, and Contact page.
            </p>
          </div>
          <button
            type="submit"
            disabled={savingSettings}
            className="px-5 py-2.5 rounded-lg bg-[#C24112] text-white text-sm font-semibold hover:bg-[#A4350C] disabled:opacity-50 cursor-pointer"
          >
            {savingSettings ? 'Saving...' : 'Save Settings'}
          </button>
        </div>

        {/* Announcement Banner */}
        <div className="space-y-3">
          <label className="inline-flex items-center gap-2 text-sm font-semibold text-[#1B3738] cursor-pointer">
            <input
              type="checkbox"
              checked={form.bannerEnabled}
              onChange={(e) => setForm({ ...form, bannerEnabled: e.target.checked })}
              className="w-4 h-4 accent-[#315D5E]"
            />
            <span>Show top announcement / offers banner</span>
          </label>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#4A5656] mb-1">
                Banner Text (English)
              </label>
              <input
                type="text"
                maxLength={FIELD_LIMITS.bannerText}
                value={form.bannerText || ''}
                onChange={(e) => setForm({ ...form, bannerText: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-[#F6F3EC] border border-[#DED8CA] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#4A5656] mb-1">
                Banner Text (Urdu)
              </label>
              <input
                type="text"
                dir="rtl"
                maxLength={FIELD_LIMITS.bannerTextUr}
                value={form.bannerTextUr || ''}
                onChange={(e) => setForm({ ...form, bannerTextUr: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-[#F6F3EC] border border-[#DED8CA] text-sm"
              />
            </div>
          </div>
        </div>

        {/* Contact & Address */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 border-t border-[#EAE4D7]">
          <div>
            <label className="block text-xs font-semibold text-[#4A5656] mb-1">
              Primary Phone *
            </label>
            <input
              type="text"
              required
              maxLength={30}
              value={form.phonePrimary}
              onChange={(e) => setForm({ ...form, phonePrimary: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-[#F6F3EC] border border-[#DED8CA] text-sm tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#4A5656] mb-1">
              Secondary Phone
            </label>
            <input
              type="text"
              maxLength={30}
              value={form.phoneSecondary || ''}
              onChange={(e) => setForm({ ...form, phoneSecondary: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-[#F6F3EC] border border-[#DED8CA] text-sm tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#4A5656] mb-1">
              WhatsApp Order Number * (digits, e.g. 923289780459)
            </label>
            <input
              type="text"
              required
              maxLength={24}
              value={form.whatsappNumber}
              onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-[#F6F3EC] border border-[#DED8CA] text-sm tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#4A5656] mb-1">
              Primary Email *
            </label>
            <input
              type="email"
              required
              maxLength={120}
              value={form.emailPrimary}
              onChange={(e) => setForm({ ...form, emailPrimary: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-[#F6F3EC] border border-[#DED8CA] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#4A5656] mb-1">
              Secondary Email
            </label>
            <input
              type="email"
              maxLength={120}
              value={form.emailSecondary || ''}
              onChange={(e) => setForm({ ...form, emailSecondary: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-[#F6F3EC] border border-[#DED8CA] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#4A5656] mb-1">Brand Name *</label>
            <input
              type="text"
              required
              maxLength={120}
              value={form.brandName}
              onChange={(e) => setForm({ ...form, brandName: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-[#F6F3EC] border border-[#DED8CA] text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#4A5656] mb-1">
              Address (English) *
            </label>
            <input
              type="text"
              required
              maxLength={240}
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-[#F6F3EC] border border-[#DED8CA] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#4A5656] mb-1">
              Address (Urdu)
            </label>
            <input
              type="text"
              dir="rtl"
              maxLength={300}
              value={form.addressUr || ''}
              onChange={(e) => setForm({ ...form, addressUr: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-[#F6F3EC] border border-[#DED8CA] text-sm"
            />
          </div>
        </div>

        {/* Opening Hours */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-[#EAE4D7]">
          <div>
            <label className="block text-xs font-semibold text-[#4A5656] mb-1">
              Opening Time (PKT)
            </label>
            <input
              type="time"
              required
              value={form.openTime}
              onChange={(e) => setForm({ ...form, openTime: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-[#F6F3EC] border border-[#DED8CA] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#4A5656] mb-1">
              Closing Time (PKT)
            </label>
            <input
              type="time"
              required
              value={form.closeTime}
              onChange={(e) => setForm({ ...form, closeTime: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-[#F6F3EC] border border-[#DED8CA] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#4A5656] mb-1">
              Weekly Off Day
            </label>
            <select
              value={form.closedDay}
              onChange={(e) => setForm({ ...form, closedDay: e.target.value as DayOfWeek })}
              className="w-full px-3 py-2 rounded-lg bg-[#F6F3EC] border border-[#DED8CA] text-sm"
            >
              {DAYS.map((d) => (
                <option key={d} value={d}>
                  {d === 'None' ? 'Open all 7 days' : d}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Social & Google Review URLs */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-[#EAE4D7]">
          <div>
            <label className="block text-xs font-semibold text-[#4A5656] mb-1">
              Instagram URL (https://)
            </label>
            <input
              type="url"
              maxLength={300}
              placeholder="https://instagram.com/..."
              value={form.instagramUrl || ''}
              onChange={(e) => setForm({ ...form, instagramUrl: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-[#F6F3EC] border border-[#DED8CA] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#4A5656] mb-1">
              Facebook URL (https://)
            </label>
            <input
              type="url"
              maxLength={300}
              placeholder="https://facebook.com/..."
              value={form.facebookUrl || ''}
              onChange={(e) => setForm({ ...form, facebookUrl: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-[#F6F3EC] border border-[#DED8CA] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#4A5656] mb-1">
              TikTok URL (https://)
            </label>
            <input
              type="url"
              maxLength={300}
              placeholder="https://tiktok.com/@..."
              value={form.tiktokUrl || ''}
              onChange={(e) => setForm({ ...form, tiktokUrl: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-[#F6F3EC] border border-[#DED8CA] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#4A5656] mb-1">
              Google Review Link (https://)
            </label>
            <input
              type="url"
              maxLength={400}
              placeholder="https://g.page/r/..."
              value={form.googleReviewUrl || ''}
              onChange={(e) => setForm({ ...form, googleReviewUrl: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-[#F6F3EC] border border-[#DED8CA] text-sm"
            />
          </div>
        </div>

        {/* Delivery Zones */}
        <div className="pt-2 border-t border-[#EAE4D7] space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-[#1B3738]">
              Delivery Zones ({form.deliveryZones.length}/{FIELD_LIMITS.maxZones})
            </h3>
            <button
              type="button"
              disabled={form.deliveryZones.length >= FIELD_LIMITS.maxZones}
              onClick={handleAddZone}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#315D5E]/40 text-xs font-semibold text-[#1B3738] hover:bg-[#E9F0EF] disabled:opacity-40 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Zone</span>
            </button>
          </div>
          <div className="space-y-2.5">
            {form.deliveryZones.map((zone, idx) => (
              <div
                key={zone.id || idx}
                className="grid grid-cols-1 md:grid-cols-12 gap-2.5 items-center bg-[#F6F3EC] p-3 rounded-lg border border-[#EAE4D7]"
              >
                <input
                  type="text"
                  placeholder="Area name (e.g. Sector G-15)"
                  value={zone.name}
                  onChange={(e) => handleZoneChange(idx, { name: e.target.value })}
                  className="md:col-span-4 px-2.5 py-1.5 rounded-md bg-[#FCFBF8] border border-[#DED8CA] text-sm"
                />
                <input
                  type="number"
                  min={0}
                  placeholder="Fee PKR"
                  aria-label="Delivery fee PKR"
                  value={zone.feePkr}
                  onChange={(e) => handleZoneChange(idx, { feePkr: Number(e.target.value) })}
                  className="md:col-span-2 px-2.5 py-1.5 rounded-md bg-[#FCFBF8] border border-[#DED8CA] text-sm tabular-nums"
                />
                <input
                  type="number"
                  min={0}
                  placeholder="Min PKR"
                  aria-label="Minimum order PKR"
                  value={zone.minOrderPkr}
                  onChange={(e) => handleZoneChange(idx, { minOrderPkr: Number(e.target.value) })}
                  className="md:col-span-2 px-2.5 py-1.5 rounded-md bg-[#FCFBF8] border border-[#DED8CA] text-sm tabular-nums"
                />
                <input
                  type="text"
                  placeholder="ETA (e.g. 25–35 min)"
                  aria-label="Estimated delivery time"
                  value={zone.etaMinutes}
                  onChange={(e) => handleZoneChange(idx, { etaMinutes: e.target.value })}
                  className="md:col-span-3 px-2.5 py-1.5 rounded-md bg-[#FCFBF8] border border-[#DED8CA] text-sm"
                />
                <div className="md:col-span-1 flex justify-end">
                  <button
                    type="button"
                    onClick={() => handleRemoveZone(idx)}
                    aria-label={`Remove zone ${zone.name}`}
                    className="w-8 h-8 inline-flex items-center justify-center rounded-md text-[#6E1F2A] hover:bg-[#6E1F2A]/10 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
          <p className="text-xs text-[#4A5656]">
            Columns: Area name · Delivery fee (PKR) · Minimum order (PKR) · Estimated time.
          </p>
        </div>
      </form>

      {/* Gallery Manager */}
      <div className="bg-[#FCFBF8] border border-[#DED8CA] rounded-xl p-6 space-y-5">
        <h2 className="font-display text-xl font-semibold text-[#1B3738]">Gallery Photos</h2>
        <form onSubmit={handleAddPhoto} className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
          <div className="md:col-span-3">
            <label className="block text-xs font-semibold text-[#4A5656] mb-1">Title *</label>
            <input
              type="text"
              required
              maxLength={120}
              value={newPhoto.title}
              onChange={(e) => setNewPhoto({ ...newPhoto, title: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-[#F6F3EC] border border-[#DED8CA] text-sm"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-[#4A5656] mb-1">Category</label>
            <select
              value={newPhoto.category}
              onChange={(e) =>
                setNewPhoto({ ...newPhoto, category: e.target.value as GalleryCategory })
              }
              className="w-full px-3 py-2 rounded-lg bg-[#F6F3EC] border border-[#DED8CA] text-sm"
            >
              {GALLERY_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div className="md:col-span-5">
            <label className="block text-xs font-semibold text-[#4A5656] mb-1">
              Image URL (https:// or bundled path) *
            </label>
            <input
              type="text"
              required
              maxLength={500}
              list="bundled-gallery-photos"
              value={newPhoto.imageUrl}
              onChange={(e) => setNewPhoto({ ...newPhoto, imageUrl: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-[#F6F3EC] border border-[#DED8CA] text-sm"
            />
            <datalist id="bundled-gallery-photos">
              {BUNDLED_PHOTO_OPTIONS.filter((o) => o.value).map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </datalist>
          </div>
          <div className="md:col-span-2">
            <button
              type="submit"
              disabled={savingPhoto}
              className="w-full px-4 py-2 rounded-lg bg-[#315D5E] text-white text-sm font-semibold hover:bg-[#264B4C] disabled:opacity-50 cursor-pointer"
            >
              {savingPhoto ? 'Adding...' : 'Add Photo'}
            </button>
          </div>
        </form>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {gallery.map((photo) => (
            <div
              key={photo.id}
              className="border border-[#DED8CA] rounded-lg overflow-hidden bg-[#F6F3EC] flex flex-col"
            >
              <div className="aspect-[16/10] bg-[#1B3738]">
                <SafeImage
                  src={photo.imageUrl}
                  alt={photo.alt}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-3 flex items-center justify-between gap-2 text-xs">
                <div className="min-w-0">
                  <p className="font-semibold text-[#1B3738] truncate">{photo.title}</p>
                  <p className="text-[#4A5656]">{photo.category}</p>
                </div>
                {confirmDeletePhotoId === photo.id ? (
                  <div className="inline-flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => void handleDeletePhoto(photo.id)}
                      className="px-2 py-1 rounded bg-[#6E1F2A] text-white font-semibold cursor-pointer"
                    >
                      Remove
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeletePhotoId(null)}
                      className="px-1.5 py-1 text-[#4A5656] cursor-pointer"
                    >
                      No
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeletePhotoId(photo.id)}
                    aria-label={`Remove ${photo.title}`}
                    className="p-1.5 rounded text-[#6E1F2A] hover:bg-[#6E1F2A]/10 cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Curated Guest Reviews */}
      <div className="bg-[#FCFBF8] border border-[#DED8CA] rounded-xl p-6 space-y-5">
        <div>
          <h2 className="font-display text-xl font-semibold text-[#1B3738]">
            Curated Guest Reviews
          </h2>
          <p className="text-xs text-[#4A5656] mt-0.5">
            Add real verified reviews from your Google Business Profile. Published reviews appear on the Home page.
          </p>
        </div>

        <form onSubmit={handleAddReview} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <input
              type="text"
              required
              maxLength={80}
              placeholder="Guest name *"
              value={newReview.author}
              onChange={(e) => setNewReview({ ...newReview, author: e.target.value })}
              className="sm:col-span-2 px-3 py-2 rounded-lg bg-[#F6F3EC] border border-[#DED8CA] text-sm"
            />
            <input
              type="text"
              maxLength={60}
              placeholder="Source (e.g. Google)"
              value={newReview.source}
              onChange={(e) => setNewReview({ ...newReview, source: e.target.value })}
              className="px-3 py-2 rounded-lg bg-[#F6F3EC] border border-[#DED8CA] text-sm"
            />
            <select
              value={newReview.rating}
              onChange={(e) => setNewReview({ ...newReview, rating: Number(e.target.value) })}
              aria-label="Star rating"
              className="px-3 py-2 rounded-lg bg-[#F6F3EC] border border-[#DED8CA] text-sm"
            >
              {[5, 4, 3, 2, 1].map((r) => (
                <option key={r} value={r}>
                  {r} / 5 stars
                </option>
              ))}
            </select>
          </div>
          <textarea
            rows={2}
            required
            maxLength={500}
            placeholder="Paste the verified guest quote..."
            value={newReview.quote}
            onChange={(e) => setNewReview({ ...newReview, quote: e.target.value })}
            className="w-full px-3 py-2 rounded-lg bg-[#F6F3EC] border border-[#DED8CA] text-sm"
          />
          <button
            type="submit"
            disabled={savingReview}
            className="px-4 py-2 rounded-lg bg-[#315D5E] text-white text-sm font-semibold hover:bg-[#264B4C] disabled:opacity-50 cursor-pointer"
          >
            {savingReview ? 'Saving...' : 'Add Guest Review'}
          </button>
        </form>

        {reviews.length === 0 ? (
          <p className="text-sm text-[#4A5656] py-3">
            No curated reviews added yet. The Home page currently shows your three café promises and a link to leave a Google review.
          </p>
        ) : (
          <div className="divide-y divide-[#EAE4D7] border-t border-[#EAE4D7]">
            {reviews.map((rev) => (
              <div key={rev.id} className="py-3.5 flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="text-sm">
                  <p className="text-[#1D2828]">“{rev.quote}”</p>
                  <p className="text-xs text-[#4A5656] mt-1">
                    <span className="font-semibold text-[#1B3738]">{rev.author}</span> ·{' '}
                    {rev.rating}/5 · {rev.source}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => void handleToggleReview(rev)}
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold border cursor-pointer ${
                      rev.published
                        ? 'bg-[#E9F0EF] border-[#315D5E]/35 text-[#1B3738]'
                        : 'bg-[#F6F3EC] border-[#DED8CA] text-[#4A5656]'
                    }`}
                  >
                    {rev.published ? 'Published' : 'Hidden'}
                  </button>
                  {confirmDeleteReviewId === rev.id ? (
                    <>
                      <button
                        type="button"
                        onClick={() => void handleDeleteReview(rev.id)}
                        className="px-2.5 py-1 rounded-md bg-[#6E1F2A] text-white text-xs font-semibold cursor-pointer"
                      >
                        Delete
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteReviewId(null)}
                        className="text-xs text-[#4A5656] cursor-pointer"
                      >
                        Cancel
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteReviewId(rev.id)}
                      aria-label={`Delete review by ${rev.author}`}
                      className="p-1.5 rounded text-[#6E1F2A] hover:bg-[#6E1F2A]/10 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
