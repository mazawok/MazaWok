import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import { collection, doc, getDoc, getDocs, limit, orderBy, query } from 'firebase/firestore';
import {
  DEFAULT_CATEGORIES,
  DEFAULT_GALLERY,
  DEFAULT_MENU_ITEMS,
  DEFAULT_REVIEWS,
  DEFAULT_SETTINGS,
} from '../data/defaultMenu';
import { TRANSLATIONS, Translations } from '../data/translations';
import {
  auth,
  BOOTSTRAP_OWNER_EMAILS,
  db,
  googleProvider,
  handleFirestoreError,
  isQuotaExceededError,
  OperationType,
  testConnection,
} from '../lib/firebase';
import {
  CartItem,
  FIELD_LIMITS,
  GalleryItem,
  GuestReview,
  Lang,
  MenuCategory,
  MenuItem,
  ServingSize,
  SiteSettings,
  StaffRole,
} from '../types';

export type Theme = 'classic' | 'dark';

interface AppContextValue {
  lang: Lang;
  setLang: (l: Lang) => void;
  toggleLang: () => void;
  theme: Theme;
  setTheme: (next: Theme) => void;
  toggleTheme: () => void;
  t: Translations;
  categories: MenuCategory[];
  menuItems: MenuItem[];
  settings: SiteSettings;
  gallery: GalleryItem[];
  reviews: GuestReview[];
  usingCloudData: boolean;
  catalogLoading: boolean;
  catalogError: string | null;
  quotaExceeded: boolean;
  mapsQuotaExceeded: boolean;
  dismissMapsQuota: () => void;
  refreshCatalog: () => Promise<void>;
  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  cartDrawerOpen: boolean;
  setCartDrawerOpen: (open: boolean) => void;
  addToCart: (item: MenuItem, size: ServingSize) => void;
  updateCartQty: (itemId: string, size: ServingSize, delta: number) => void;
  removeFromCart: (itemId: string, size: ServingSize) => void;
  clearCart: () => void;
  toastMessage: string | null;
  user: User | null;
  authReady: boolean;
  userRole: StaffRole | null;
  roleLoading: boolean;
  authError: string | null;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

const CART_KEY = 'mazawok_cart_v1';
const LANG_KEY = 'mazawok_lang_v1';
const THEME_KEY = 'mazawok_theme_v1';

function readStoredCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (x) =>
          x &&
          typeof x.itemId === 'string' &&
          typeof x.name === 'string' &&
          (x.size === 'Single' || x.size === 'Family') &&
          typeof x.unitPrice === 'number' &&
          typeof x.qty === 'number' &&
          x.qty >= 1,
      )
      .slice(0, FIELD_LIMITS.maxCartLines);
  } catch {
    return [];
  }
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<Lang>(() => {
    try {
      const saved = localStorage.getItem(LANG_KEY);
      return saved === 'ur' ? 'ur' : 'en';
    } catch {
      return 'en';
    }
  });

  const [theme, setThemeState] = useState<Theme>(() => {
    try {
      return localStorage.getItem(THEME_KEY) === 'dark' ? 'dark' : 'classic';
    } catch {
      return 'classic';
    }
  });

  const [categories, setCategories] = useState<MenuCategory[]>(DEFAULT_CATEGORIES);
  const [menuItems, setMenuItems] = useState<MenuItem[]>(DEFAULT_MENU_ITEMS);
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SETTINGS);
  const [gallery, setGallery] = useState<GalleryItem[]>(DEFAULT_GALLERY);
  const [reviews, setReviews] = useState<GuestReview[]>(DEFAULT_REVIEWS);
  const [usingCloudData, setUsingCloudData] = useState(false);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [catalogError, setCatalogError] = useState<string | null>(null);
  const [quotaExceeded, setQuotaExceeded] = useState(false);
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);

  const [cart, setCart] = useState<CartItem[]>(readStoredCart);
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [userRole, setUserRole] = useState<StaffRole | null>(null);
  const [roleLoading, setRoleLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    try {
      localStorage.setItem(LANG_KEY, next);
    } catch {
      // Ignore storage errors in restricted browsing modes.
    }
  }, []);

  const toggleLang = useCallback(() => {
    setLangState((prev) => {
      const next = prev === 'en' ? 'ur' : 'en';
      try {
        localStorage.setItem(LANG_KEY, next);
      } catch {
        // Ignore storage errors.
      }
      return next;
    });
  }, []);

  const setTheme = useCallback((next: Theme) => {
    setThemeState(next);
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      // Ignore storage errors in restricted browsing modes.
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => {
      const next: Theme = prev === 'dark' ? 'classic' : 'dark';
      try {
        localStorage.setItem(THEME_KEY, next);
      } catch {
        // Ignore storage errors.
      }
      return next;
    });
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ur' ? 'rtl' : 'ltr';
  }, [lang]);

  useEffect(() => {
    const isDark = theme === 'dark';
    document.documentElement.classList.toggle('dark', isDark);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', isDark ? '#09090B' : '#1B3738');
    }
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage errors.
    }
  }, [cart]);

  useEffect(() => {
    const onMapsQuota = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onMapsQuota);
    return () => window.removeEventListener('gmp-quota-exceeded', onMapsQuota);
  }, []);

  const dismissMapsQuota = useCallback(() => setMapsQuotaExceeded(false), []);

  const refreshCatalog = useCallback(async () => {
    setCatalogLoading(true);
    setCatalogError(null);
    try {
      const [catSnap, itemSnap, setSnap, galSnap, revSnap] = await Promise.all([
        getDocs(query(collection(db, 'categories'), orderBy('sortOrder', 'asc'), limit(30))),
        getDocs(query(collection(db, 'menuItems'), limit(150))),
        getDoc(doc(db, 'settings', 'public')),
        getDocs(query(collection(db, 'gallery'), orderBy('sortOrder', 'asc'), limit(40))),
        getDocs(query(collection(db, 'reviews'), limit(30))),
      ]);

      let hasCloud = false;

      if (!catSnap.empty) {
        const loadedCats: MenuCategory[] = catSnap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            name: String(data.name ?? ''),
            nameUr: typeof data.nameUr === 'string' ? data.nameUr : '',
            description: typeof data.description === 'string' ? data.description : '',
            descriptionUr: typeof data.descriptionUr === 'string' ? data.descriptionUr : '',
            sortOrder: Number(data.sortOrder ?? 0),
          };
        });
        loadedCats.sort((a, b) => a.sortOrder - b.sortOrder);
        setCategories(loadedCats);
        hasCloud = true;
      }

      if (!itemSnap.empty) {
        const loadedItems: MenuItem[] = itemSnap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            categoryId: String(data.categoryId ?? ''),
            name: String(data.name ?? ''),
            nameUr: typeof data.nameUr === 'string' ? data.nameUr : '',
            description: typeof data.description === 'string' ? data.description : '',
            descriptionUr: typeof data.descriptionUr === 'string' ? data.descriptionUr : '',
            singlePrice: Number(data.singlePrice ?? 0),
            familyPrice: typeof data.familyPrice === 'number' ? data.familyPrice : null,
            protein: data.protein ?? 'chicken',
            badge: data.badge ?? '',
            imageUrl: typeof data.imageUrl === 'string' ? data.imageUrl : '',
            available: Boolean(data.available ?? true),
            featured: Boolean(data.featured ?? false),
            sortOrder: Number(data.sortOrder ?? 0),
          };
        });
        setMenuItems(loadedItems);
        hasCloud = true;
      }

      if (setSnap.exists()) {
        const data = setSnap.data();
        setSettings({
          ...DEFAULT_SETTINGS,
          brandName: String(data.brandName ?? DEFAULT_SETTINGS.brandName),
          address: String(data.address ?? DEFAULT_SETTINGS.address),
          addressUr: typeof data.addressUr === 'string' ? data.addressUr : DEFAULT_SETTINGS.addressUr,
          phonePrimary: String(data.phonePrimary ?? DEFAULT_SETTINGS.phonePrimary),
          phoneSecondary:
            typeof data.phoneSecondary === 'string' ? data.phoneSecondary : DEFAULT_SETTINGS.phoneSecondary,
          whatsappNumber: String(data.whatsappNumber ?? DEFAULT_SETTINGS.whatsappNumber),
          emailPrimary: String(data.emailPrimary ?? DEFAULT_SETTINGS.emailPrimary),
          emailSecondary:
            typeof data.emailSecondary === 'string' ? data.emailSecondary : DEFAULT_SETTINGS.emailSecondary,
          openTime: String(data.openTime ?? DEFAULT_SETTINGS.openTime),
          closeTime: String(data.closeTime ?? DEFAULT_SETTINGS.closeTime),
          closedDay: data.closedDay ?? 'None',
          bannerEnabled: Boolean(data.bannerEnabled ?? false),
          bannerText: typeof data.bannerText === 'string' ? data.bannerText : '',
          bannerTextUr: typeof data.bannerTextUr === 'string' ? data.bannerTextUr : '',
          instagramUrl: typeof data.instagramUrl === 'string' ? data.instagramUrl : '',
          facebookUrl: typeof data.facebookUrl === 'string' ? data.facebookUrl : '',
          tiktokUrl: typeof data.tiktokUrl === 'string' ? data.tiktokUrl : '',
          googleReviewUrl:
            typeof data.googleReviewUrl === 'string' && data.googleReviewUrl
              ? data.googleReviewUrl
              : DEFAULT_SETTINGS.googleReviewUrl,
          deliveryZones: Array.isArray(data.deliveryZones)
            ? data.deliveryZones.slice(0, FIELD_LIMITS.maxZones)
            : DEFAULT_SETTINGS.deliveryZones,
        });
        hasCloud = true;
      }

      if (!galSnap.empty) {
        const loadedGal: GalleryItem[] = galSnap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            title: String(data.title ?? ''),
            titleUr: typeof data.titleUr === 'string' ? data.titleUr : '',
            category: data.category ?? 'Food',
            imageUrl: String(data.imageUrl ?? ''),
            alt: String(data.alt ?? ''),
            sortOrder: Number(data.sortOrder ?? 0),
          };
        });
        loadedGal.sort((a, b) => a.sortOrder - b.sortOrder);
        setGallery(loadedGal);
      }

      if (!revSnap.empty) {
        const loadedRev: GuestReview[] = revSnap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            author: String(data.author ?? ''),
            source: String(data.source ?? 'Google'),
            rating: Number(data.rating ?? 5),
            quote: String(data.quote ?? ''),
            published: Boolean(data.published ?? true),
          };
        });
        setReviews(loadedRev);
      } else {
        setReviews([]);
      }

      setUsingCloudData(hasCloud);
    } catch (error) {
      if (isQuotaExceededError(error)) {
        setQuotaExceeded(true);
      }
      setCatalogError('Showing standard menu while syncing with the database.');
      try {
        handleFirestoreError(error, OperationType.LIST, 'categories/menuItems/settings');
      } catch {
        // Logged structured FirestoreErrorInfo; keep bundled menu visible for diners.
      }
    } finally {
      setCatalogLoading(false);
    }
  }, []);

  useEffect(() => {
    void testConnection();
    void refreshCatalog();
  }, [refreshCatalog]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      setAuthError(null);

      if (!nextUser || !nextUser.email || !nextUser.emailVerified) {
        setUserRole(null);
        setRoleLoading(false);
        return;
      }

      const emailLower = nextUser.email.toLowerCase();
      if ((BOOTSTRAP_OWNER_EMAILS as readonly string[]).includes(emailLower)) {
        setUserRole('owner');
        setRoleLoading(false);
        return;
      }

      setRoleLoading(true);
      try {
        const staffSnap = await getDoc(doc(db, 'staff', emailLower));
        if (staffSnap.exists()) {
          const data = staffSnap.data();
          if (data.active === true && (data.role === 'owner' || data.role === 'staff')) {
            setUserRole(data.role);
          } else {
            setUserRole(null);
          }
        } else {
          setUserRole(null);
        }
      } catch (error) {
        setUserRole(null);
        try {
          handleFirestoreError(error, OperationType.GET, `staff/${emailLower}`);
        } catch {
          // Structured error logged.
        }
      } finally {
        setRoleLoading(false);
      }
    });
    return unsub;
  }, []);

  const signInWithGoogle = useCallback(async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Sign-in failed.';
      if (!msg.includes('popup-closed-by-user')) {
        setAuthError('Could not complete Google sign-in. Please allow popups and try again.');
      }
    }
  }, []);

  const signOutUser = useCallback(async () => {
    await signOut(auth);
    setUserRole(null);
  }, []);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 2400);
  }, []);

  const addToCart = useCallback(
    (item: MenuItem, size: ServingSize) => {
      if (!item.available) return;
      const unitPrice =
        size === 'Family' && item.familyPrice !== null ? item.familyPrice : item.singlePrice;
      setCart((prev) => {
        const idx = prev.findIndex((c) => c.itemId === item.id && c.size === size);
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = {
            ...next[idx],
            qty: Math.min(FIELD_LIMITS.maxQty, next[idx].qty + 1),
          };
          return next;
        }
        if (prev.length >= FIELD_LIMITS.maxCartLines) return prev;
        return [
          ...prev,
          {
            itemId: item.id,
            name: item.name,
            nameUr: item.nameUr,
            size,
            unitPrice,
            qty: 1,
          },
        ];
      });
      showToast(
        lang === 'ur'
          ? `${item.nameUr || item.name} ٹوکری میں شامل ہو گیا`
          : `Added ${item.name} (${size})`,
      );
    },
    [lang, showToast],
  );

  const updateCartQty = useCallback((itemId: string, size: ServingSize, delta: number) => {
    setCart((prev) =>
      prev
        .map((c) =>
          c.itemId === itemId && c.size === size
            ? { ...c, qty: Math.min(FIELD_LIMITS.maxQty, c.qty + delta) }
            : c,
        )
        .filter((c) => c.qty > 0),
    );
  }, []);

  const removeFromCart = useCallback((itemId: string, size: ServingSize) => {
    setCart((prev) => prev.filter((c) => !(c.itemId === itemId && c.size === size)));
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const cartCount = useMemo(() => cart.reduce((sum, c) => sum + c.qty, 0), [cart]);
  const cartSubtotal = useMemo(
    () => cart.reduce((sum, c) => sum + c.qty * c.unitPrice, 0),
    [cart],
  );

  const value = useMemo<AppContextValue>(
    () => ({
      lang,
      setLang,
      toggleLang,
      theme,
      setTheme,
      toggleTheme,
      t: TRANSLATIONS[lang],
      categories,
      menuItems,
      settings,
      gallery,
      reviews,
      usingCloudData,
      catalogLoading,
      catalogError,
      quotaExceeded,
      mapsQuotaExceeded,
      dismissMapsQuota,
      refreshCatalog,
      cart,
      cartCount,
      cartSubtotal,
      cartDrawerOpen,
      setCartDrawerOpen,
      addToCart,
      updateCartQty,
      removeFromCart,
      clearCart,
      toastMessage,
      user,
      authReady,
      userRole,
      roleLoading,
      authError,
      signInWithGoogle,
      signOutUser,
    }),
    [
      lang,
      setLang,
      toggleLang,
      theme,
      setTheme,
      toggleTheme,
      categories,
      menuItems,
      settings,
      gallery,
      reviews,
      usingCloudData,
      catalogLoading,
      catalogError,
      quotaExceeded,
      mapsQuotaExceeded,
      dismissMapsQuota,
      refreshCatalog,
      cart,
      cartCount,
      cartSubtotal,
      cartDrawerOpen,
      addToCart,
      updateCartQty,
      removeFromCart,
      clearCart,
      toastMessage,
      user,
      authReady,
      userRole,
      roleLoading,
      authError,
      signInWithGoogle,
      signOutUser,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
