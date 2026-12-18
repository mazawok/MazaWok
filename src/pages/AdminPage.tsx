import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  Calendar,
  CloudUpload,
  Download,
  LogOut,
  MessageSquare,
  Phone,
  RefreshCw,
  Shield,
  ShoppingBag,
  Sliders,
  Trash2,
  Upload,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { AdminMenuTab } from '../components/AdminMenuTab';
import { AdminSettingsTab } from '../components/AdminSettingsTab';
import { WhatsAppIcon } from '../components/BrandIcons';
import { useApp } from '../context/AppContext';
import { ASSETS } from '../data/assets';
import {
  DEFAULT_CATEGORIES,
  DEFAULT_GALLERY,
  DEFAULT_MENU_ITEMS,
  DEFAULT_SETTINGS,
} from '../data/defaultMenu';
import {
  BOOTSTRAP_OWNER_EMAILS,
  db,
  handleFirestoreError,
  isQuotaExceededError,
  OperationType,
} from '../lib/firebase';
import {
  buildWhatsAppUrl,
  cleanWhatsappNumber,
  formatPhoneTel,
  formatPkr,
  formatTime12h,
  isSafeImageUrl,
  isSafeWebUrl,
  slugifyId,
} from '../lib/helpers';
import { Link } from '../lib/router';
import {
  BookingRequest,
  BookingStatus,
  DayOfWeek,
  DishBadge,
  EnquiryRecord,
  EnquiryStatus,
  GalleryCategory,
  OrderLine,
  OrderRecord,
  OrderStatus,
  ProteinTag,
  StaffMember,
  StaffRole,
} from '../types';

type AdminTab = 'menu' | 'orders' | 'inbox' | 'settings' | 'staff';

const ORDER_STATUSES: { value: OrderStatus; label: string }[] = [
  { value: 'new', label: 'New' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'preparing', label: 'Preparing' },
  { value: 'out_for_delivery', label: 'Out for delivery' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
];

const BOOKING_STATUSES: { value: BookingStatus; label: string }[] = [
  { value: 'pending', label: 'Pending' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'completed', label: 'Completed' },
  { value: 'declined', label: 'Declined' },
];

const ENQUIRY_STATUSES: { value: EnquiryStatus; label: string }[] = [
  { value: 'new', label: 'New' },
  { value: 'replied', label: 'Replied' },
  { value: 'archived', label: 'Archived' },
];

const VALID_PROTEINS = new Set<ProteinTag>([
  'chicken',
  'prawns',
  'fish',
  'vegetarian',
  'egg',
  'mixed',
]);
const VALID_BADGES = new Set<DishBadge>(['', 'Best Seller', "Chef's Special", 'Spicy', 'New']);
const VALID_DAYS = new Set<DayOfWeek>([
  'None',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
]);
const VALID_GALLERY_CATS = new Set<GalleryCategory>(['Food', 'Café', 'Events']);
const EMAIL_RE = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/;

function timestampToMs(val: unknown): number {
  if (val instanceof Timestamp) return val.toMillis();
  if (val && typeof val === 'object' && 'seconds' in val) {
    return Number((val as { seconds: number }).seconds) * 1000;
  }
  return Date.now();
}

function formatDateTime(ms: number): string {
  try {
    return new Intl.DateTimeFormat('en-PK', {
      timeZone: 'Asia/Karachi',
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(ms));
  } catch {
    return new Date(ms).toLocaleString();
  }
}

export const AdminPage: React.FC = () => {
  const {
    user,
    authReady,
    userRole,
    roleLoading,
    authError,
    signInWithGoogle,
    signOutUser,
    categories,
    menuItems,
    settings,
    gallery,
    reviews,
    usingCloudData,
    refreshCatalog,
  } = useApp();

  const isOwner = userRole === 'owner';
  const isAuthorized = userRole === 'owner' || userRole === 'staff';

  const [tab, setTab] = useState<AdminTab>('menu');
  const [notice, setNotice] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);
  const [publishingDefaults, setPublishingDefaults] = useState(false);
  const [confirmResetDefaults, setConfirmResetDefaults] = useState(false);

  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersLoaded, setOrdersLoaded] = useState(false);
  const [confirmDeleteOrderId, setConfirmDeleteOrderId] = useState<string | null>(null);

  const [bookings, setBookings] = useState<BookingRequest[]>([]);
  const [enquiries, setEnquiries] = useState<EnquiryRecord[]>([]);
  const [inboxLoading, setInboxLoading] = useState(false);
  const [inboxLoaded, setInboxLoaded] = useState(false);
  const [confirmDeleteBookingId, setConfirmDeleteBookingId] = useState<string | null>(null);
  const [confirmDeleteEnquiryId, setConfirmDeleteEnquiryId] = useState<string | null>(null);

  const [staffList, setStaffList] = useState<StaffMember[]>([]);
  const [staffLoading, setStaffLoading] = useState(false);
  const [staffLoaded, setStaffLoaded] = useState(false);
  const [newStaffEmail, setNewStaffEmail] = useState('');
  const [newStaffName, setNewStaffName] = useState('');
  const [newStaffRole, setNewStaffRole] = useState<StaffRole>('staff');
  const [savingStaff, setSavingStaff] = useState(false);
  const [confirmDeleteStaffEmail, setConfirmDeleteStaffEmail] = useState<string | null>(null);

  const [restoring, setRestoring] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const showNotice = useCallback((kind: 'success' | 'error', text: string) => {
    setNotice({ kind, text });
  }, []);

  const loadOrders = useCallback(async () => {
    setOrdersLoading(true);
    try {
      const snap = await getDocs(
        query(collection(db, 'orders'), orderBy('createdAt', 'desc'), limit(50)),
      );
      const list: OrderRecord[] = snap.docs.map((d) => {
        const data = d.data();
        const items: OrderLine[] = Array.isArray(data.items)
          ? data.items.map((it: Record<string, unknown>) => ({
              itemId: String(it.itemId ?? ''),
              name: String(it.name ?? ''),
              size: it.size === 'Family' ? 'Family' : 'Single',
              qty: Number(it.qty ?? 1),
              unitPrice: Number(it.unitPrice ?? 0),
            }))
          : [];
        return {
          id: d.id,
          orderRef: String(data.orderRef ?? d.id),
          orderType:
            data.orderType === 'takeaway' || data.orderType === 'dine-in'
              ? data.orderType
              : 'delivery',
          customerName: String(data.customerName ?? ''),
          customerPhone: String(data.customerPhone ?? ''),
          deliveryZone: typeof data.deliveryZone === 'string' ? data.deliveryZone : '',
          address: typeof data.address === 'string' ? data.address : '',
          landmark: typeof data.landmark === 'string' ? data.landmark : '',
          notes: typeof data.notes === 'string' ? data.notes : '',
          items,
          subtotalPkr: Number(data.subtotalPkr ?? 0),
          deliveryFeePkr: Number(data.deliveryFeePkr ?? 0),
          totalPkr: Number(data.totalPkr ?? 0),
          status: (data.status as OrderStatus) ?? 'new',
          createdAtMs: timestampToMs(data.createdAt),
        };
      });
      setOrders(list);
      setOrdersLoaded(true);
    } catch (err) {
      showNotice(
        'error',
        isQuotaExceededError(err)
          ? 'Daily database quota reached. Could not load orders.'
          : 'Could not load orders. Verify your staff permissions.',
      );
      try {
        handleFirestoreError(err, OperationType.LIST, 'orders');
      } catch {
        // Logged structured FirestoreErrorInfo.
      }
    } finally {
      setOrdersLoading(false);
    }
  }, [showNotice]);

  const loadInbox = useCallback(async () => {
    setInboxLoading(true);
    try {
      const [bkSnap, enqSnap] = await Promise.all([
        getDocs(query(collection(db, 'bookings'), orderBy('createdAt', 'desc'), limit(50))),
        getDocs(query(collection(db, 'enquiries'), orderBy('createdAt', 'desc'), limit(50))),
      ]);
      setBookings(
        bkSnap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            customerName: String(data.customerName ?? ''),
            phone: String(data.phone ?? ''),
            email: typeof data.email === 'string' ? data.email : '',
            date: String(data.date ?? ''),
            time: String(data.time ?? ''),
            guests: Number(data.guests ?? 1),
            occasion: String(data.occasion ?? ''),
            notes: typeof data.notes === 'string' ? data.notes : '',
            status: (data.status as BookingStatus) ?? 'pending',
            createdAtMs: timestampToMs(data.createdAt),
          };
        }),
      );
      setEnquiries(
        enqSnap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            name: String(data.name ?? ''),
            phone: String(data.phone ?? ''),
            message: String(data.message ?? ''),
            status: (data.status as EnquiryStatus) ?? 'new',
            createdAtMs: timestampToMs(data.createdAt),
          };
        }),
      );
      setInboxLoaded(true);
    } catch (err) {
      showNotice(
        'error',
        isQuotaExceededError(err)
          ? 'Daily database quota reached. Could not load inbox.'
          : 'Could not load bookings and enquiries.',
      );
      try {
        handleFirestoreError(err, OperationType.LIST, 'bookings/enquiries');
      } catch {
        // Logged structured FirestoreErrorInfo.
      }
    } finally {
      setInboxLoading(false);
    }
  }, [showNotice]);

  const loadStaff = useCallback(async () => {
    if (!isOwner) return;
    setStaffLoading(true);
    try {
      const snap = await getDocs(query(collection(db, 'staff'), limit(50)));
      const list: StaffMember[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          email: d.id,
          name: String(data.name ?? ''),
          role: data.role === 'owner' ? 'owner' : 'staff',
          active: Boolean(data.active ?? false),
          addedBy: String(data.addedBy ?? ''),
        };
      });
      list.sort((a, b) => a.email.localeCompare(b.email));
      setStaffList(list);
      setStaffLoaded(true);
    } catch (err) {
      showNotice('error', 'Could not load staff directory.');
      try {
        handleFirestoreError(err, OperationType.LIST, 'staff');
      } catch {
        // Logged structured FirestoreErrorInfo.
      }
    } finally {
      setStaffLoading(false);
    }
  }, [isOwner, showNotice]);

  useEffect(() => {
    if (!isAuthorized) return;
    if (tab === 'orders' && !ordersLoaded) void loadOrders();
    if (tab === 'inbox' && !inboxLoaded) void loadInbox();
    if (tab === 'staff' && isOwner && !staffLoaded) void loadStaff();
  }, [
    tab,
    isAuthorized,
    isOwner,
    ordersLoaded,
    inboxLoaded,
    staffLoaded,
    loadOrders,
    loadInbox,
    loadStaff,
  ]);

  // If a staff user somehow lands on an owner-only tab, pull back to menu.
  useEffect(() => {
    if (userRole === 'staff' && (tab === 'settings' || tab === 'staff')) {
      setTab('menu');
    }
  }, [userRole, tab]);

  const handlePublishDefaults = async () => {
    if (!isOwner || publishingDefaults) return;
    setPublishingDefaults(true);
    setNotice(null);
    try {
      const batch = writeBatch(db);
      for (const cat of DEFAULT_CATEGORIES) {
        batch.set(doc(db, 'categories', cat.id), {
          name: cat.name,
          nameUr: cat.nameUr || '',
          description: cat.description || '',
          descriptionUr: cat.descriptionUr || '',
          sortOrder: cat.sortOrder,
          updatedAt: serverTimestamp(),
        });
      }
      for (const item of DEFAULT_MENU_ITEMS) {
        batch.set(doc(db, 'menuItems', item.id), {
          categoryId: item.categoryId,
          name: item.name,
          nameUr: item.nameUr || '',
          description: item.description || '',
          descriptionUr: item.descriptionUr || '',
          singlePrice: item.singlePrice,
          familyPrice: item.familyPrice,
          protein: item.protein,
          badge: item.badge,
          imageUrl: item.imageUrl || '',
          available: item.available,
          featured: item.featured,
          sortOrder: item.sortOrder,
          updatedAt: serverTimestamp(),
        });
      }
      batch.set(doc(db, 'settings', 'public'), {
        brandName: DEFAULT_SETTINGS.brandName,
        address: DEFAULT_SETTINGS.address,
        addressUr: DEFAULT_SETTINGS.addressUr || '',
        phonePrimary: DEFAULT_SETTINGS.phonePrimary,
        phoneSecondary: DEFAULT_SETTINGS.phoneSecondary || '',
        whatsappNumber: DEFAULT_SETTINGS.whatsappNumber,
        emailPrimary: DEFAULT_SETTINGS.emailPrimary,
        emailSecondary: DEFAULT_SETTINGS.emailSecondary || '',
        openTime: DEFAULT_SETTINGS.openTime,
        closeTime: DEFAULT_SETTINGS.closeTime,
        closedDay: DEFAULT_SETTINGS.closedDay,
        bannerEnabled: DEFAULT_SETTINGS.bannerEnabled,
        bannerText: DEFAULT_SETTINGS.bannerText || '',
        bannerTextUr: DEFAULT_SETTINGS.bannerTextUr || '',
        instagramUrl: DEFAULT_SETTINGS.instagramUrl || '',
        facebookUrl: DEFAULT_SETTINGS.facebookUrl || '',
        tiktokUrl: DEFAULT_SETTINGS.tiktokUrl || '',
        googleReviewUrl: DEFAULT_SETTINGS.googleReviewUrl || '',
        deliveryZones: DEFAULT_SETTINGS.deliveryZones,
        updatedAt: serverTimestamp(),
      });
      for (const photo of DEFAULT_GALLERY) {
        batch.set(doc(db, 'gallery', photo.id), {
          title: photo.title,
          titleUr: photo.titleUr || '',
          category: photo.category,
          imageUrl: photo.imageUrl,
          alt: photo.alt,
          sortOrder: photo.sortOrder,
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
      await refreshCatalog();
      showNotice(
        'success',
        'Published all 9 categories, 50 dishes, café settings, and 6 gallery photos to the cloud.',
      );
    } catch (err) {
      showNotice(
        'error',
        isQuotaExceededError(err)
          ? 'Daily database quota reached. Could not publish defaults.'
          : 'Could not publish defaults. Confirm you are signed in with an owner Google account.',
      );
      try {
        handleFirestoreError(err, OperationType.WRITE, 'batch/defaults');
      } catch {
        // Logged structured FirestoreErrorInfo.
      }
    } finally {
      setPublishingDefaults(false);
      setConfirmResetDefaults(false);
    }
  };

  const handleOrderStatus = async (order: OrderRecord, status: OrderStatus) => {
    try {
      await updateDoc(doc(db, 'orders', order.id), { status, updatedAt: serverTimestamp() });
      setOrders((prev) => prev.map((o) => (o.id === order.id ? { ...o, status } : o)));
      showNotice('success', `Order ${order.orderRef} updated to ${status.replace(/_/g, ' ')}.`);
    } catch (err) {
      showNotice('error', 'Could not update order status.');
      try {
        handleFirestoreError(err, OperationType.UPDATE, `orders/${order.id}`);
      } catch {
        // Logged structured FirestoreErrorInfo.
      }
    }
  };

  const handleDeleteOrder = async (orderId: string) => {
    if (!isOwner) return;
    try {
      await deleteDoc(doc(db, 'orders', orderId));
      setOrders((prev) => prev.filter((o) => o.id !== orderId));
      showNotice('success', 'Order removed from log.');
    } catch (err) {
      showNotice('error', 'Could not delete order.');
      try {
        handleFirestoreError(err, OperationType.DELETE, `orders/${orderId}`);
      } catch {
        // Logged structured FirestoreErrorInfo.
      }
    } finally {
      setConfirmDeleteOrderId(null);
    }
  };

  const handleBookingStatus = async (bk: BookingRequest, status: BookingStatus) => {
    try {
      await updateDoc(doc(db, 'bookings', bk.id), { status, updatedAt: serverTimestamp() });
      setBookings((prev) => prev.map((b) => (b.id === bk.id ? { ...b, status } : b)));
      showNotice('success', `Booking for ${bk.customerName} marked ${status}.`);
    } catch (err) {
      showNotice('error', 'Could not update booking status.');
      try {
        handleFirestoreError(err, OperationType.UPDATE, `bookings/${bk.id}`);
      } catch {
        // Logged structured FirestoreErrorInfo.
      }
    }
  };

  const handleDeleteBooking = async (id: string) => {
    if (!isOwner) return;
    try {
      await deleteDoc(doc(db, 'bookings', id));
      setBookings((prev) => prev.filter((b) => b.id !== id));
      showNotice('success', 'Booking deleted.');
    } catch (err) {
      showNotice('error', 'Could not delete booking.');
      try {
        handleFirestoreError(err, OperationType.DELETE, `bookings/${id}`);
      } catch {
        // Logged structured FirestoreErrorInfo.
      }
    } finally {
      setConfirmDeleteBookingId(null);
    }
  };

  const handleEnquiryStatus = async (enq: EnquiryRecord, status: EnquiryStatus) => {
    try {
      await updateDoc(doc(db, 'enquiries', enq.id), { status, updatedAt: serverTimestamp() });
      setEnquiries((prev) => prev.map((x) => (x.id === enq.id ? { ...x, status } : x)));
      showNotice('success', `Enquiry from ${enq.name} marked ${status}.`);
    } catch (err) {
      showNotice('error', 'Could not update enquiry status.');
      try {
        handleFirestoreError(err, OperationType.UPDATE, `enquiries/${enq.id}`);
      } catch {
        // Logged structured FirestoreErrorInfo.
      }
    }
  };

  const handleDeleteEnquiry = async (id: string) => {
    if (!isOwner) return;
    try {
      await deleteDoc(doc(db, 'enquiries', id));
      setEnquiries((prev) => prev.filter((x) => x.id !== id));
      showNotice('success', 'Enquiry deleted.');
    } catch (err) {
      showNotice('error', 'Could not delete enquiry.');
      try {
        handleFirestoreError(err, OperationType.DELETE, `enquiries/${id}`);
      } catch {
        // Logged structured FirestoreErrorInfo.
      }
    } finally {
      setConfirmDeleteEnquiryId(null);
    }
  };

  const handleAddStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isOwner || !user?.email) return;
    const emailLower = newStaffEmail.trim().toLowerCase();
    const name = newStaffName.trim().slice(0, 100);
    if (!EMAIL_RE.test(emailLower) || emailLower.length > 160) {
      showNotice('error', 'Enter a valid lowercase email address.');
      return;
    }
    if (!name) {
      showNotice('error', 'Enter the team member name.');
      return;
    }
    if (staffList.some((s) => s.email === emailLower)) {
      showNotice('error', 'That email is already listed. Update or remove the existing entry.');
      return;
    }
    setSavingStaff(true);
    try {
      await setDoc(doc(db, 'staff', emailLower), {
        email: emailLower,
        name,
        role: newStaffRole,
        active: true,
        addedBy: user.email.toLowerCase(),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setNewStaffEmail('');
      setNewStaffName('');
      setNewStaffRole('staff');
      await loadStaff();
      showNotice('success', `Added ${emailLower} as ${newStaffRole}.`);
    } catch (err) {
      showNotice('error', 'Could not add team member.');
      try {
        handleFirestoreError(err, OperationType.CREATE, `staff/${emailLower}`);
      } catch {
        // Logged structured FirestoreErrorInfo.
      }
    } finally {
      setSavingStaff(false);
    }
  };

  const handleToggleStaffActive = async (member: StaffMember) => {
    if (!isOwner) return;
    try {
      await updateDoc(doc(db, 'staff', member.email), {
        active: !member.active,
        updatedAt: serverTimestamp(),
      });
      setStaffList((prev) =>
        prev.map((s) => (s.email === member.email ? { ...s, active: !s.active } : s)),
      );
    } catch (err) {
      showNotice('error', 'Could not update staff access.');
      try {
        handleFirestoreError(err, OperationType.UPDATE, `staff/${member.email}`);
      } catch {
        // Logged structured FirestoreErrorInfo.
      }
    }
  };

  const handleChangeStaffRole = async (member: StaffMember, role: StaffRole) => {
    if (!isOwner) return;
    try {
      await updateDoc(doc(db, 'staff', member.email), {
        role,
        updatedAt: serverTimestamp(),
      });
      setStaffList((prev) =>
        prev.map((s) => (s.email === member.email ? { ...s, role } : s)),
      );
    } catch (err) {
      showNotice('error', 'Could not update staff role.');
      try {
        handleFirestoreError(err, OperationType.UPDATE, `staff/${member.email}`);
      } catch {
        // Logged structured FirestoreErrorInfo.
      }
    }
  };

  const handleDeleteStaff = async (email: string) => {
    if (!isOwner) return;
    try {
      await deleteDoc(doc(db, 'staff', email));
      setStaffList((prev) => prev.filter((s) => s.email !== email));
      showNotice('success', `Removed ${email} from staff directory.`);
    } catch (err) {
      showNotice('error', 'Could not remove team member.');
      try {
        handleFirestoreError(err, OperationType.DELETE, `staff/${email}`);
      } catch {
        // Logged structured FirestoreErrorInfo.
      }
    } finally {
      setConfirmDeleteStaffEmail(null);
    }
  };

  const handleExportBackup = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      version: 1,
      categories,
      menuItems,
      settings,
      gallery,
      reviews,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `maza-wok-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showNotice('success', 'Downloaded JSON backup file.');
  };

  const handleRestoreBackup = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !isOwner) return;
    if (file.size > 2 * 1024 * 1024) {
      showNotice('error', 'Backup file must be smaller than 2 MB.');
      return;
    }
    setRestoring(true);
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as Record<string, unknown>;
      if (!parsed || typeof parsed !== 'object') {
        throw new Error('Invalid JSON structure.');
      }

      const rawCats = Array.isArray(parsed.categories) ? parsed.categories.slice(0, 30) : [];
      const rawItems = Array.isArray(parsed.menuItems) ? parsed.menuItems.slice(0, 200) : [];
      const rawGallery = Array.isArray(parsed.gallery) ? parsed.gallery.slice(0, 40) : [];
      const rawReviews = Array.isArray(parsed.reviews) ? parsed.reviews.slice(0, 50) : [];
      const rawSettings =
        parsed.settings && typeof parsed.settings === 'object'
          ? (parsed.settings as Record<string, unknown>)
          : null;

      const ops: Array<{ path: [string, string]; data: Record<string, unknown> }> = [];
      const knownCatIds = new Set<string>(usingCloudData ? categories.map((c) => c.id) : []);

      // Queue categories first so subsequent menuItems satisfy categoryExistsOrCreated.
      for (const c of rawCats) {
        if (!c || typeof c !== 'object') continue;
        const rec = c as Record<string, unknown>;
        const name = String(rec.name ?? '').trim().slice(0, 80);
        if (!name) continue;
        const id = slugifyId(String(rec.id || name), 'cat').slice(0, 128);
        knownCatIds.add(id);
        ops.push({
          path: ['categories', id],
          data: {
            name,
            nameUr: String(rec.nameUr ?? '').trim().slice(0, 120),
            description: String(rec.description ?? '').trim().slice(0, 240),
            descriptionUr: String(rec.descriptionUr ?? '').trim().slice(0, 300),
            sortOrder: Math.max(0, Math.min(999, Math.round(Number(rec.sortOrder) || 0))),
            updatedAt: serverTimestamp(),
          },
        });
      }

      for (const it of rawItems) {
        if (!it || typeof it !== 'object') continue;
        const rec = it as Record<string, unknown>;
        const name = String(rec.name ?? '').trim().slice(0, 120);
        const categoryId = String(rec.categoryId ?? '').trim();
        if (!name || !knownCatIds.has(categoryId)) continue;
        const id = slugifyId(String(rec.id || name), 'dish').slice(0, 128);
        const single = Math.max(0, Math.min(100000, Math.round(Number(rec.singlePrice) || 0)));
        const famRaw = rec.familyPrice;
        const family =
          famRaw === null || famRaw === undefined || famRaw === ''
            ? null
            : Math.max(0, Math.min(100000, Math.round(Number(famRaw) || 0)));
        const protein = VALID_PROTEINS.has(rec.protein as ProteinTag)
          ? (rec.protein as ProteinTag)
          : 'chicken';
        const badge = VALID_BADGES.has(rec.badge as DishBadge) ? (rec.badge as DishBadge) : '';
        const imageUrl = String(rec.imageUrl ?? '').trim();
        ops.push({
          path: ['menuItems', id],
          data: {
            categoryId,
            name,
            nameUr: String(rec.nameUr ?? '').trim().slice(0, 160),
            description: String(rec.description ?? '').trim().slice(0, 320),
            descriptionUr: String(rec.descriptionUr ?? '').trim().slice(0, 400),
            singlePrice: single,
            familyPrice: family,
            protein,
            badge,
            imageUrl: isSafeImageUrl(imageUrl) ? imageUrl : '',
            available: Boolean(rec.available ?? true),
            featured: Boolean(rec.featured ?? false),
            sortOrder: Math.max(0, Math.min(9999, Math.round(Number(rec.sortOrder) || 0))),
            updatedAt: serverTimestamp(),
          },
        });
      }

      if (rawSettings) {
        const wa = cleanWhatsappNumber(
          String(rawSettings.whatsappNumber ?? DEFAULT_SETTINGS.whatsappNumber),
        );
        const openTime = String(rawSettings.openTime ?? DEFAULT_SETTINGS.openTime);
        const closeTime = String(rawSettings.closeTime ?? DEFAULT_SETTINGS.closeTime);
        const closedDay = VALID_DAYS.has(rawSettings.closedDay as DayOfWeek)
          ? (rawSettings.closedDay as DayOfWeek)
          : 'None';
        const zonesRaw = Array.isArray(rawSettings.deliveryZones)
          ? rawSettings.deliveryZones.slice(0, 15)
          : DEFAULT_SETTINGS.deliveryZones;
        const deliveryZones = zonesRaw
          .filter((z): z is Record<string, unknown> => Boolean(z && typeof z === 'object'))
          .map((z) => ({
            id: slugifyId(String(z.id || z.name || 'zone'), 'zone').slice(0, 40),
            name: String(z.name ?? '').trim().slice(0, 80) || 'Islamabad',
            feePkr: Math.max(0, Math.min(50000, Math.round(Number(z.feePkr) || 0))),
            minOrderPkr: Math.max(0, Math.min(100000, Math.round(Number(z.minOrderPkr) || 0))),
            etaMinutes: String(z.etaMinutes ?? '30–40 min').trim().slice(0, 40),
          }));

        if (/^[0-9]{10,20}$/.test(wa)) {
          const ig = String(rawSettings.instagramUrl ?? '').trim();
          const fb = String(rawSettings.facebookUrl ?? '').trim();
          const tt = String(rawSettings.tiktokUrl ?? '').trim();
          const gr = String(rawSettings.googleReviewUrl ?? '').trim();
          ops.push({
            path: ['settings', 'public'],
            data: {
              brandName:
                String(rawSettings.brandName ?? DEFAULT_SETTINGS.brandName).trim().slice(0, 120) ||
                DEFAULT_SETTINGS.brandName,
              address:
                String(rawSettings.address ?? DEFAULT_SETTINGS.address).trim().slice(0, 240) ||
                DEFAULT_SETTINGS.address,
              addressUr: String(rawSettings.addressUr ?? '').trim().slice(0, 300),
              phonePrimary:
                String(rawSettings.phonePrimary ?? DEFAULT_SETTINGS.phonePrimary)
                  .trim()
                  .slice(0, 30) || DEFAULT_SETTINGS.phonePrimary,
              phoneSecondary: String(rawSettings.phoneSecondary ?? '').trim().slice(0, 30),
              whatsappNumber: wa,
              emailPrimary:
                String(rawSettings.emailPrimary ?? DEFAULT_SETTINGS.emailPrimary)
                  .trim()
                  .slice(0, 120) || DEFAULT_SETTINGS.emailPrimary,
              emailSecondary: String(rawSettings.emailSecondary ?? '').trim().slice(0, 120),
              openTime: /^[0-2][0-9]:[0-5][0-9]$/.test(openTime)
                ? openTime
                : DEFAULT_SETTINGS.openTime,
              closeTime: /^[0-2][0-9]:[0-5][0-9]$/.test(closeTime)
                ? closeTime
                : DEFAULT_SETTINGS.closeTime,
              closedDay,
              bannerEnabled: Boolean(rawSettings.bannerEnabled ?? false),
              bannerText: String(rawSettings.bannerText ?? '').trim().slice(0, 200),
              bannerTextUr: String(rawSettings.bannerTextUr ?? '').trim().slice(0, 260),
              instagramUrl: isSafeWebUrl(ig) ? ig.slice(0, 300) : '',
              facebookUrl: isSafeWebUrl(fb) ? fb.slice(0, 300) : '',
              tiktokUrl: isSafeWebUrl(tt) ? tt.slice(0, 300) : '',
              googleReviewUrl: isSafeWebUrl(gr) ? gr.slice(0, 400) : '',
              deliveryZones,
              updatedAt: serverTimestamp(),
            },
          });
        }
      }

      for (const g of rawGallery) {
        if (!g || typeof g !== 'object') continue;
        const rec = g as Record<string, unknown>;
        const title = String(rec.title ?? '').trim().slice(0, 120);
        const imageUrl = String(rec.imageUrl ?? '').trim();
        if (!title || !imageUrl || !isSafeImageUrl(imageUrl)) continue;
        const id = slugifyId(String(rec.id || title), 'gal').slice(0, 128);
        ops.push({
          path: ['gallery', id],
          data: {
            title,
            titleUr: String(rec.titleUr ?? '').trim().slice(0, 160),
            category: VALID_GALLERY_CATS.has(rec.category as GalleryCategory)
              ? (rec.category as GalleryCategory)
              : 'Food',
            imageUrl,
            alt: (String(rec.alt ?? '').trim() || title).slice(0, 200),
            sortOrder: Math.max(0, Math.min(999, Math.round(Number(rec.sortOrder) || 0))),
            updatedAt: serverTimestamp(),
          },
        });
      }

      for (const r of rawReviews) {
        if (!r || typeof r !== 'object') continue;
        const rec = r as Record<string, unknown>;
        const author = String(rec.author ?? '').trim().slice(0, 80);
        const quote = String(rec.quote ?? '').trim().slice(0, 500);
        if (!author || quote.length < 4) continue;
        const id = slugifyId(String(rec.id || author), 'rev').slice(0, 128);
        ops.push({
          path: ['reviews', id],
          data: {
            author,
            source: (String(rec.source ?? 'Google').trim() || 'Google').slice(0, 60),
            rating: Math.max(1, Math.min(5, Math.round(Number(rec.rating) || 5))),
            quote,
            published: Boolean(rec.published ?? true),
            updatedAt: serverTimestamp(),
          },
        });
      }

      if (ops.length === 0) {
        showNotice('error', 'No valid Maza Wok records were found in that backup file.');
        return;
      }

      // Commit in chunks <= 400 operations; categories are already at the front of `ops`.
      const CHUNK = 400;
      for (let i = 0; i < ops.length; i += CHUNK) {
        const batch = writeBatch(db);
        for (const op of ops.slice(i, i + CHUNK)) {
          batch.set(doc(db, op.path[0], op.path[1]), op.data);
        }
        await batch.commit();
      }

      await refreshCatalog();
      showNotice('success', `Restored ${ops.length} records from backup.`);
    } catch (err) {
      showNotice('error', 'Could not restore backup. Ensure you selected a valid JSON backup.');
      try {
        handleFirestoreError(err, OperationType.WRITE, 'batch/restore');
      } catch {
        // Logged structured FirestoreErrorInfo.
      }
    } finally {
      setRestoring(false);
    }
  };

  // Auth loading
  if (!authReady || roleLoading) {
    return (
      <div dir="ltr" className="font-latin bg-[#F6F3EC] min-h-[70vh] flex items-center justify-center px-6">
        <p className="text-sm text-[#4A5656]">Checking account access...</p>
      </div>
    );
  }

  // Signed-out gate
  if (!user) {
    return (
      <div dir="ltr" className="font-latin bg-[#F6F3EC] min-h-[75vh] flex items-center justify-center px-6 py-16">
        <div className="max-w-md w-full bg-[#FCFBF8] border border-[#DED8CA] rounded-xl p-8 text-center">
          <img
            src={ASSETS.logo}
            alt="Maza Wok"
            className="w-20 h-20 rounded-full mx-auto mb-5"
          />
          <h1 className="font-display text-2xl md:text-3xl font-semibold text-[#1B3738]">
            Staff &amp; Owner Sign In
          </h1>
          <p className="mt-2.5 text-sm text-[#4A5656] leading-relaxed">
            Sign in with an authorised Maza Wok Google account to update menu prices, toggle item
            availability, or review orders and bookings.
          </p>
          {authError && (
            <p role="alert" className="mt-4 text-xs font-medium text-[#6E1F2A]">
              {authError}
            </p>
          )}
          <button
            type="button"
            onClick={() => void signInWithGoogle()}
            className="mt-6 w-full px-5 py-3 rounded-lg bg-[#315D5E] text-white text-sm font-semibold hover:bg-[#264B4C] transition-colors cursor-pointer"
          >
            Continue with Google
          </button>
          <Link
            to="/"
            className="mt-4 inline-block text-xs font-medium text-[#4A5656] hover:text-[#1B3738] underline underline-offset-4"
          >
            Back to Maza Wok website
          </Link>
        </div>
      </div>
    );
  }

  // Signed-in but not authorised
  if (!isAuthorized) {
    return (
      <div dir="ltr" className="font-latin bg-[#F6F3EC] min-h-[75vh] flex items-center justify-center px-6 py-16">
        <div className="max-w-md w-full bg-[#FCFBF8] border border-[#DED8CA] rounded-xl p-8 text-center">
          <Shield className="w-10 h-10 text-[#6E1F2A] mx-auto mb-4" />
          <h1 className="font-display text-2xl font-semibold text-[#1B3738]">Access Not Granted</h1>
          <p className="mt-2 text-sm text-[#4A5656] leading-relaxed">
            You are signed in as{' '}
            <span className="font-semibold text-[#1D2828] break-all">{user.email}</span>. Ask a
            Maza Wok owner to add this email under Staff &amp; Backup, or sign in with an owner
            account.
          </p>
          <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
            <button
              type="button"
              onClick={() => void signOutUser()}
              className="px-5 py-2.5 rounded-lg bg-[#1B3738] text-white text-sm font-semibold hover:bg-[#264B4C] cursor-pointer"
            >
              Sign Out
            </button>
            <Link
              to="/"
              className="px-5 py-2.5 rounded-lg border border-[#DED8CA] text-sm font-medium text-[#1B3738] hover:bg-[#F6F3EC]"
            >
              Return Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const allTabs: { id: AdminTab; label: string; icon: React.ReactNode; ownerOnly?: boolean }[] = [
    { id: 'menu', label: 'Menu', icon: <UtensilsCrossed className="w-4 h-4" /> },
    { id: 'orders', label: 'Orders', icon: <ShoppingBag className="w-4 h-4" /> },
    { id: 'inbox', label: 'Bookings & Enquiries', icon: <MessageSquare className="w-4 h-4" /> },
    { id: 'settings', label: 'Site & Offers', icon: <Sliders className="w-4 h-4" />, ownerOnly: true },
    { id: 'staff', label: 'Staff & Backup', icon: <Shield className="w-4 h-4" />, ownerOnly: true },
  ];
  const tabs = allTabs.filter((item) => !item.ownerOnly || isOwner);

  return (
    <div dir="ltr" className="font-latin bg-[#F6F3EC] min-h-screen pb-16">
      {/* Top Admin Header */}
      <section className="bg-[#1B3738] text-[#FAF7F0] py-8">
        <div className="max-w-6xl mx-auto px-4 md:px-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p className="text-xs text-[#F2E2B6] font-medium">
              Maza Wok Admin · {isOwner ? 'Owner' : 'Staff'}
            </p>
            <h1 className="font-display text-2xl md:text-3xl font-semibold mt-0.5">
              Café Management
            </h1>
            <p className="text-xs text-[#D1DEDC] mt-1 break-all">{user.email}</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {isOwner && !usingCloudData && (
              <button
                type="button"
                disabled={publishingDefaults}
                onClick={() => void handlePublishDefaults()}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#C24112] text-white text-sm font-semibold hover:bg-[#A4350C] disabled:opacity-50 cursor-pointer"
              >
                <CloudUpload className="w-4 h-4" />
                <span>
                  {publishingDefaults ? 'Publishing...' : 'Publish Default Menu to Cloud'}
                </span>
              </button>
            )}
            <button
              type="button"
              onClick={() => void signOutUser()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-white/25 text-sm text-[#FAF7F0] hover:bg-white/10 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </section>

      {/* Tab bar */}
      <div className="bg-[#FCFBF8] border-b border-[#DED8CA]">
        <div className="max-w-6xl mx-auto px-4 md:px-6 overflow-x-auto no-scrollbar">
          <div role="tablist" aria-label="Admin sections" className="flex items-center gap-1 py-2">
            {tabs.map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={tab === item.id}
                onClick={() => setTab(item.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  tab === item.id
                    ? 'bg-[#315D5E] text-white'
                    : 'text-[#374646] hover:bg-[#E9F0EF]'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-4 md:px-6 pt-8 space-y-6">
        {notice && (
          <div
            role="status"
            className={`px-4 py-3 rounded-lg border text-sm flex items-center justify-between gap-3 ${
              notice.kind === 'success'
                ? 'bg-[#E9F0EF] border-[#315D5E]/35 text-[#1B3738]'
                : 'bg-[#FBEFEF] border-[#6E1F2A]/35 text-[#6E1F2A]'
            }`}
          >
            <span>{notice.text}</span>
            <button
              type="button"
              onClick={() => setNotice(null)}
              aria-label="Dismiss message"
              className="cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {tab === 'menu' && (
          <AdminMenuTab
            categories={categories}
            menuItems={menuItems}
            isOwner={isOwner}
            usingCloudData={usingCloudData}
            onPublishDefaults={handlePublishDefaults}
            onRefresh={refreshCatalog}
            onNotice={showNotice}
          />
        )}

        {tab === 'orders' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-xl font-semibold text-[#1B3738]">
                  Recent Orders ({orders.length})
                </h2>
                <p className="text-xs text-[#4A5656]">
                  Showing the latest 50 orders logged from the Order Online page.
                </p>
              </div>
              <button
                type="button"
                disabled={ordersLoading}
                onClick={() => void loadOrders()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#DED8CA] bg-[#FCFBF8] text-sm font-medium text-[#1B3738] hover:bg-[#E9F0EF] cursor-pointer"
              >
                <RefreshCw className={`w-4 h-4 ${ordersLoading ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </button>
            </div>

            {ordersLoading && !ordersLoaded ? (
              <p className="text-sm text-[#4A5656] py-8">Loading orders...</p>
            ) : orders.length === 0 ? (
              <div className="bg-[#FCFBF8] border border-[#DED8CA] rounded-xl p-10 text-center text-sm text-[#4A5656]">
                No orders logged yet.
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map((order) => {
                  const isTerminal =
                    order.status === 'completed' || order.status === 'cancelled';
                  const lockedForStaff = !isOwner && isTerminal;
                  const waReply = buildWhatsAppUrl(
                    order.customerPhone,
                    `Assalam-o-Alaikum ${order.customerName}! Regarding your Maza Wok order ${order.orderRef} (${formatPkr(order.totalPkr)}): `,
                  );
                  return (
                    <article
                      key={order.id}
                      className="bg-[#FCFBF8] border border-[#DED8CA] rounded-xl p-5 space-y-4"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-3 border-b border-[#EAE4D7]">
                        <div>
                          <p className="font-semibold text-[#1B3738] tabular-nums">
                            {order.orderRef} · {formatPkr(order.totalPkr)}{' '}
                            <span className="text-xs font-normal text-[#4A5656] capitalize">
                              ({order.orderType})
                            </span>
                          </p>
                          <p className="text-xs text-[#4A5656] mt-0.5">
                            {formatDateTime(order.createdAtMs)} · {order.customerName} ·{' '}
                            <a
                              href={formatPhoneTel(order.customerPhone)}
                              className="underline tabular-nums"
                            >
                              {order.customerPhone}
                            </a>
                          </p>
                          {order.orderType === 'delivery' && (
                            <p className="text-xs text-[#1D2828] mt-1">
                              {[order.deliveryZone, order.address, order.landmark]
                                .filter(Boolean)
                                .join(' — ')}
                            </p>
                          )}
                          {order.notes && (
                            <p className="text-xs text-[#6E1F2A] mt-1">Notes: {order.notes}</p>
                          )}
                        </div>
                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <select
                            aria-label={`Status for ${order.orderRef}`}
                            disabled={lockedForStaff}
                            value={order.status}
                            onChange={(e) =>
                              void handleOrderStatus(order, e.target.value as OrderStatus)
                            }
                            className="px-3 py-1.5 rounded-lg bg-[#F6F3EC] border border-[#DED8CA] text-xs font-semibold text-[#1B3738] disabled:opacity-60"
                          >
                            {ORDER_STATUSES.map((s) => (
                              <option key={s.value} value={s.value}>
                                {s.label}
                              </option>
                            ))}
                          </select>
                          <a
                            href={waReply}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#315D5E]/35 text-xs font-semibold text-[#315D5E] hover:bg-[#E9F0EF]"
                          >
                            <WhatsAppIcon className="w-3.5 h-3.5" />
                            <span>Reply</span>
                          </a>
                          {isOwner &&
                            (confirmDeleteOrderId === order.id ? (
                              <div className="inline-flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => void handleDeleteOrder(order.id)}
                                  className="px-2 py-1 rounded bg-[#6E1F2A] text-white text-xs font-semibold cursor-pointer"
                                >
                                  Delete
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteOrderId(null)}
                                  className="text-xs text-[#4A5656] px-1 cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteOrderId(order.id)}
                                aria-label={`Delete order ${order.orderRef}`}
                                className="p-1.5 rounded text-[#6E1F2A] hover:bg-[#6E1F2A]/10 cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            ))}
                        </div>
                      </div>
                      <ul className="text-xs text-[#1D2828] space-y-1">
                        {order.items.map((line, i) => (
                          <li key={`${line.itemId}-${i}`} className="flex justify-between gap-4">
                            <span>
                              {line.qty}× {line.name} ({line.size})
                            </span>
                            <span className="tabular-nums text-[#4A5656]">
                              {formatPkr(line.qty * line.unitPrice)}
                            </span>
                          </li>
                        ))}
                        {order.deliveryFeePkr > 0 && (
                          <li className="flex justify-between gap-4 text-[#4A5656] pt-1 border-t border-[#EAE4D7]">
                            <span>Delivery charge</span>
                            <span className="tabular-nums">{formatPkr(order.deliveryFeePkr)}</span>
                          </li>
                        )}
                      </ul>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {tab === 'inbox' && (
          <div className="space-y-8">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-xl font-semibold text-[#1B3738]">
                Bookings &amp; Contact Enquiries
              </h2>
              <button
                type="button"
                disabled={inboxLoading}
                onClick={() => void loadInbox()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#DED8CA] bg-[#FCFBF8] text-sm font-medium text-[#1B3738] hover:bg-[#E9F0EF] cursor-pointer"
              >
                <RefreshCw className={`w-4 h-4 ${inboxLoading ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </button>
            </div>

            {/* Bookings */}
            <section className="space-y-3">
              <h3 className="text-sm font-semibold text-[#6E1F2A] inline-flex items-center gap-1.5">
                <Calendar className="w-4 h-4" />
                <span>Table &amp; Event Bookings ({bookings.length})</span>
              </h3>
              {bookings.length === 0 ? (
                <div className="bg-[#FCFBF8] border border-[#DED8CA] rounded-xl p-6 text-sm text-[#4A5656]">
                  {inboxLoading ? 'Loading bookings...' : 'No booking requests yet.'}
                </div>
              ) : (
                <div className="bg-[#FCFBF8] border border-[#DED8CA] rounded-xl divide-y divide-[#EAE4D7]">
                  {bookings.map((bk) => {
                    const lockedForStaff =
                      !isOwner && (bk.status === 'completed' || bk.status === 'declined');
                    const waReply = buildWhatsAppUrl(
                      bk.phone,
                      `Assalam-o-Alaikum ${bk.customerName}! Regarding your table booking at Maza Wok on ${bk.date} at ${formatTime12h(bk.time)} for ${bk.guests} guests: `,
                    );
                    return (
                      <div
                        key={bk.id}
                        className="p-4 flex flex-col md:flex-row md:items-start justify-between gap-3 text-sm"
                      >
                        <div>
                          <p className="font-semibold text-[#1B3738]">
                            {bk.customerName} · {bk.guests} guests · {bk.occasion}
                          </p>
                          <p className="text-xs text-[#4A5656] mt-0.5 tabular-nums">
                            {bk.date} at {formatTime12h(bk.time)} · Requested{' '}
                            {formatDateTime(bk.createdAtMs)}
                          </p>
                          <p className="text-xs text-[#1D2828] mt-1 tabular-nums">
                            {bk.phone}
                            {bk.email ? ` · ${bk.email}` : ''}
                          </p>
                          {bk.notes && <p className="text-xs text-[#4A5656] mt-1">{bk.notes}</p>}
                        </div>
                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <select
                            aria-label={`Booking status for ${bk.customerName}`}
                            disabled={lockedForStaff}
                            value={bk.status}
                            onChange={(e) =>
                              void handleBookingStatus(bk, e.target.value as BookingStatus)
                            }
                            className="px-2.5 py-1.5 rounded-lg bg-[#F6F3EC] border border-[#DED8CA] text-xs font-semibold disabled:opacity-60"
                          >
                            {BOOKING_STATUSES.map((s) => (
                              <option key={s.value} value={s.value}>
                                {s.label}
                              </option>
                            ))}
                          </select>
                          <a
                            href={formatPhoneTel(bk.phone)}
                            aria-label={`Call ${bk.customerName}`}
                            className="p-1.5 rounded-lg border border-[#DED8CA] text-[#1B3738] hover:bg-[#E9F0EF]"
                          >
                            <Phone className="w-3.5 h-3.5" />
                          </a>
                          <a
                            href={waReply}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`WhatsApp ${bk.customerName}`}
                            className="p-1.5 rounded-lg border border-[#315D5E]/35 text-[#315D5E] hover:bg-[#E9F0EF]"
                          >
                            <WhatsAppIcon className="w-3.5 h-3.5" />
                          </a>
                          {isOwner &&
                            (confirmDeleteBookingId === bk.id ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() => void handleDeleteBooking(bk.id)}
                                  className="px-2 py-1 rounded bg-[#6E1F2A] text-white text-xs font-semibold cursor-pointer"
                                >
                                  Delete
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteBookingId(null)}
                                  className="text-xs text-[#4A5656] cursor-pointer"
                                >
                                  No
                                </button>
                              </>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteBookingId(bk.id)}
                                aria-label="Delete booking"
                                className="p-1.5 rounded text-[#6E1F2A] hover:bg-[#6E1F2A]/10 cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Enquiries */}
            <section className="space-y-3">
              <h3 className="text-sm font-semibold text-[#6E1F2A] inline-flex items-center gap-1.5">
                <MessageSquare className="w-4 h-4" />
                <span>Contact Enquiries ({enquiries.length})</span>
              </h3>
              {enquiries.length === 0 ? (
                <div className="bg-[#FCFBF8] border border-[#DED8CA] rounded-xl p-6 text-sm text-[#4A5656]">
                  {inboxLoading ? 'Loading enquiries...' : 'No contact enquiries yet.'}
                </div>
              ) : (
                <div className="bg-[#FCFBF8] border border-[#DED8CA] rounded-xl divide-y divide-[#EAE4D7]">
                  {enquiries.map((enq) => {
                    const lockedForStaff = !isOwner && enq.status === 'archived';
                    const waReply = buildWhatsAppUrl(
                      enq.phone,
                      `Assalam-o-Alaikum ${enq.name}! Thank you for contacting Maza Wok. `,
                    );
                    return (
                      <div
                        key={enq.id}
                        className="p-4 flex flex-col md:flex-row md:items-start justify-between gap-3 text-sm"
                      >
                        <div>
                          <p className="font-semibold text-[#1B3738]">
                            {enq.name}{' '}
                            <span className="text-xs font-normal text-[#4A5656] tabular-nums">
                              · {enq.phone} · {formatDateTime(enq.createdAtMs)}
                            </span>
                          </p>
                          <p className="text-sm text-[#1D2828] mt-1 whitespace-pre-wrap">
                            {enq.message}
                          </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <select
                            aria-label={`Enquiry status for ${enq.name}`}
                            disabled={lockedForStaff}
                            value={enq.status}
                            onChange={(e) =>
                              void handleEnquiryStatus(enq, e.target.value as EnquiryStatus)
                            }
                            className="px-2.5 py-1.5 rounded-lg bg-[#F6F3EC] border border-[#DED8CA] text-xs font-semibold disabled:opacity-60"
                          >
                            {ENQUIRY_STATUSES.map((s) => (
                              <option key={s.value} value={s.value}>
                                {s.label}
                              </option>
                            ))}
                          </select>
                          <a
                            href={waReply}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`WhatsApp ${enq.name}`}
                            className="p-1.5 rounded-lg border border-[#315D5E]/35 text-[#315D5E] hover:bg-[#E9F0EF]"
                          >
                            <WhatsAppIcon className="w-3.5 h-3.5" />
                          </a>
                          {isOwner &&
                            (confirmDeleteEnquiryId === enq.id ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() => void handleDeleteEnquiry(enq.id)}
                                  className="px-2 py-1 rounded bg-[#6E1F2A] text-white text-xs font-semibold cursor-pointer"
                                >
                                  Delete
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteEnquiryId(null)}
                                  className="text-xs text-[#4A5656] cursor-pointer"
                                >
                                  No
                                </button>
                              </>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteEnquiryId(enq.id)}
                                aria-label="Delete enquiry"
                                className="p-1.5 rounded text-[#6E1F2A] hover:bg-[#6E1F2A]/10 cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        )}

        {tab === 'settings' && isOwner && (
          <AdminSettingsTab
            settings={settings}
            gallery={gallery}
            reviews={reviews}
            usingCloudData={usingCloudData}
            onRefresh={refreshCatalog}
            onNotice={showNotice}
          />
        )}

        {tab === 'staff' && isOwner && (
          <div className="space-y-8">
            {/* Staff Access */}
            <section className="bg-[#FCFBF8] border border-[#DED8CA] rounded-xl p-6 space-y-5">
              <div>
                <h2 className="font-display text-xl font-semibold text-[#1B3738]">
                  Team Access (Owner &amp; Staff)
                </h2>
                <p className="text-xs text-[#4A5656] mt-1">
                  <strong>Staff</strong> can mark dishes sold out/in stock and update open orders,
                  bookings, and enquiries. <strong>Owners</strong> can edit prices, settings, staff,
                  and backups. Primary owner accounts ({BOOTSTRAP_OWNER_EMAILS.join(', ')}) always
                  keep Owner access.
                </p>
              </div>

              <form onSubmit={handleAddStaff} className="grid grid-cols-1 md:grid-cols-12 gap-3">
                <input
                  type="email"
                  required
                  placeholder="Google email address *"
                  value={newStaffEmail}
                  onChange={(e) => setNewStaffEmail(e.target.value)}
                  className="md:col-span-5 px-3 py-2 rounded-lg bg-[#F6F3EC] border border-[#DED8CA] text-sm"
                />
                <input
                  type="text"
                  required
                  maxLength={100}
                  placeholder="Name *"
                  value={newStaffName}
                  onChange={(e) => setNewStaffName(e.target.value)}
                  className="md:col-span-3 px-3 py-2 rounded-lg bg-[#F6F3EC] border border-[#DED8CA] text-sm"
                />
                <select
                  value={newStaffRole}
                  onChange={(e) => setNewStaffRole(e.target.value as StaffRole)}
                  aria-label="Role"
                  className="md:col-span-2 px-3 py-2 rounded-lg bg-[#F6F3EC] border border-[#DED8CA] text-sm"
                >
                  <option value="staff">Staff</option>
                  <option value="owner">Owner</option>
                </select>
                <button
                  type="submit"
                  disabled={savingStaff}
                  className="md:col-span-2 px-4 py-2 rounded-lg bg-[#315D5E] text-white text-sm font-semibold hover:bg-[#264B4C] disabled:opacity-50 cursor-pointer"
                >
                  {savingStaff ? 'Adding...' : 'Add User'}
                </button>
              </form>

              {staffLoading && !staffLoaded ? (
                <p className="text-sm text-[#4A5656]">Loading staff list...</p>
              ) : staffList.length === 0 ? (
                <p className="text-sm text-[#4A5656]">No additional staff members added yet.</p>
              ) : (
                <div className="divide-y divide-[#EAE4D7] border-t border-[#EAE4D7]">
                  {staffList.map((member) => (
                    <div
                      key={member.email}
                      className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-[#1B3738]">{member.name}</p>
                        <p className="text-xs text-[#4A5656] break-all">{member.email}</p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <select
                          value={member.role}
                          aria-label={`Role for ${member.email}`}
                          onChange={(e) =>
                            void handleChangeStaffRole(member, e.target.value as StaffRole)
                          }
                          className="px-2.5 py-1 rounded-md bg-[#F6F3EC] border border-[#DED8CA] text-xs font-semibold"
                        >
                          <option value="staff">Staff</option>
                          <option value="owner">Owner</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => void handleToggleStaffActive(member)}
                          className={`px-2.5 py-1 rounded-md text-xs font-semibold border cursor-pointer ${
                            member.active
                              ? 'bg-[#E9F0EF] border-[#315D5E]/35 text-[#1B3738]'
                              : 'bg-[#F6F3EC] border-[#6E1F2A]/30 text-[#6E1F2A]'
                          }`}
                        >
                          {member.active ? 'Active' : 'Suspended'}
                        </button>
                        {confirmDeleteStaffEmail === member.email ? (
                          <>
                            <button
                              type="button"
                              onClick={() => void handleDeleteStaff(member.email)}
                              className="px-2.5 py-1 rounded-md bg-[#6E1F2A] text-white text-xs font-semibold cursor-pointer"
                            >
                              Remove
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteStaffEmail(null)}
                              className="text-xs text-[#4A5656] cursor-pointer"
                            >
                              Cancel
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteStaffEmail(member.email)}
                            aria-label={`Remove ${member.email}`}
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
            </section>

            {/* Backup & Restore */}
            <section className="bg-[#FCFBF8] border border-[#DED8CA] rounded-xl p-6 space-y-5">
              <div>
                <h2 className="font-display text-xl font-semibold text-[#1B3738]">
                  Backup &amp; Restore
                </h2>
                <p className="text-xs text-[#4A5656] mt-1">
                  Export your menu categories, dishes, PKR prices, café settings, gallery, and
                  curated reviews as a single JSON file, or restore a saved backup.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleExportBackup}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#315D5E] text-white text-sm font-semibold hover:bg-[#264B4C] cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Export JSON Backup</span>
                </button>
                <button
                  type="button"
                  disabled={restoring}
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#315D5E]/40 text-sm font-semibold text-[#1B3738] hover:bg-[#E9F0EF] disabled:opacity-50 cursor-pointer"
                >
                  <Upload className="w-4 h-4" />
                  <span>{restoring ? 'Restoring...' : 'Restore JSON Backup'}</span>
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/json,.json"
                  onChange={(e) => void handleRestoreBackup(e)}
                  className="hidden"
                />
              </div>

              <div className="pt-4 border-t border-[#EAE4D7]">
                <p className="text-xs text-[#4A5656] mb-3">
                  Need to restore the original 50-dish menu, default PKR prices, and café details
                  from the specification document?
                </p>
                {confirmResetDefaults ? (
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      disabled={publishingDefaults}
                      onClick={() => void handlePublishDefaults()}
                      className="px-4 py-2 rounded-lg bg-[#6E1F2A] text-white text-sm font-semibold hover:bg-[#571821] disabled:opacity-50 cursor-pointer"
                    >
                      {publishingDefaults ? 'Loading...' : 'Yes, overwrite with 50-dish defaults'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmResetDefaults(false)}
                      className="px-3 py-2 text-sm text-[#4A5656] cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmResetDefaults(true)}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#6E1F2A]/35 text-sm font-semibold text-[#6E1F2A] hover:bg-[#6E1F2A]/10 cursor-pointer"
                  >
                    <CloudUpload className="w-4 h-4" />
                    <span>Load Default 50-Dish Menu</span>
                  </button>
                )}
              </div>
            </section>
          </div>
        )}
      </div>
    </div>
  );
};
