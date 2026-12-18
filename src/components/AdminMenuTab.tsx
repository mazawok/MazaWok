import React, { useMemo, useState } from 'react';
import {
  deleteDoc,
  doc,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { BUNDLED_PHOTO_OPTIONS } from '../data/assets';
import {
  db,
  handleFirestoreError,
  isQuotaExceededError,
  OperationType,
} from '../lib/firebase';
import { formatPkr, isSafeImageUrl, slugifyId } from '../lib/helpers';
import {
  DishBadge,
  FIELD_LIMITS,
  MenuCategory,
  MenuItem,
  ProteinTag,
} from '../types';

interface AdminMenuTabProps {
  categories: MenuCategory[];
  menuItems: MenuItem[];
  isOwner: boolean;
  usingCloudData: boolean;
  onPublishDefaults: () => Promise<void>;
  onRefresh: () => Promise<void>;
  onNotice: (kind: 'success' | 'error', text: string) => void;
}

const PROTEIN_OPTIONS: { value: ProteinTag; label: string }[] = [
  { value: 'chicken', label: 'Chicken' },
  { value: 'prawns', label: 'Prawns' },
  { value: 'fish', label: 'Fish' },
  { value: 'vegetarian', label: 'Vegetarian' },
  { value: 'egg', label: 'Egg' },
  { value: 'mixed', label: 'Mixed' },
];

const BADGE_OPTIONS: { value: DishBadge; label: string }[] = [
  { value: '', label: 'None' },
  { value: 'Best Seller', label: 'Best Seller' },
  { value: "Chef's Special", label: "Chef's Special" },
  { value: 'Spicy', label: 'Spicy' },
  { value: 'New', label: 'New' },
];

interface DishFormState {
  id: string | null;
  categoryId: string;
  name: string;
  nameUr: string;
  description: string;
  descriptionUr: string;
  singlePrice: string;
  familyPrice: string;
  protein: ProteinTag;
  badge: DishBadge;
  imageUrl: string;
  available: boolean;
  featured: boolean;
  sortOrder: string;
}

interface CategoryFormState {
  id: string | null;
  name: string;
  nameUr: string;
  description: string;
  descriptionUr: string;
  sortOrder: string;
}

export const AdminMenuTab: React.FC<AdminMenuTabProps> = ({
  categories,
  menuItems,
  isOwner,
  usingCloudData,
  onPublishDefaults,
  onRefresh,
  onNotice,
}) => {
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('all');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmDeleteDishId, setConfirmDeleteDishId] = useState<string | null>(null);
  const [confirmDeleteCatId, setConfirmDeleteCatId] = useState<string | null>(null);
  const [showCategories, setShowCategories] = useState(false);

  const [dishModal, setDishModal] = useState<DishFormState | null>(null);
  const [dishSaving, setDishSaving] = useState(false);
  const [dishError, setDishError] = useState<string | null>(null);

  const [catModal, setCatModal] = useState<CategoryFormState | null>(null);
  const [catSaving, setCatSaving] = useState(false);
  const [catError, setCatError] = useState<string | null>(null);

  const sortedCategories = useMemo(
    () => [...categories].sort((a, b) => a.sortOrder - b.sortOrder),
    [categories],
  );

  const categoryNameMap = useMemo(() => {
    const out: Record<string, string> = {};
    for (const c of categories) out[c.id] = c.name;
    return out;
  }, [categories]);

  const dishCountByCategory = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const item of menuItems) {
      counts[item.categoryId] = (counts[item.categoryId] || 0) + 1;
    }
    return counts;
  }, [menuItems]);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...menuItems]
      .filter((item) => {
        if (catFilter !== 'all' && item.categoryId !== catFilter) return false;
        if (!q) return true;
        return (
          item.name.toLowerCase().includes(q) ||
          (item.nameUr || '').toLowerCase().includes(q) ||
          item.badge.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        const ca = categories.find((c) => c.id === a.categoryId)?.sortOrder ?? 99;
        const cb = categories.find((c) => c.id === b.categoryId)?.sortOrder ?? 99;
        if (ca !== cb) return ca - cb;
        return a.sortOrder - b.sortOrder;
      });
  }, [menuItems, categories, catFilter, search]);

  const openNewDish = () => {
    const defaultCat = catFilter !== 'all' ? catFilter : sortedCategories[0]?.id ?? '';
    const nextSort = (dishCountByCategory[defaultCat] || 0) + 1;
    setDishError(null);
    setDishModal({
      id: null,
      categoryId: defaultCat,
      name: '',
      nameUr: '',
      description: '',
      descriptionUr: '',
      singlePrice: '',
      familyPrice: '',
      protein: 'chicken',
      badge: '',
      imageUrl: '',
      available: true,
      featured: false,
      sortOrder: String(nextSort),
    });
  };

  const openEditDish = (item: MenuItem) => {
    setDishError(null);
    setDishModal({
      id: item.id,
      categoryId: item.categoryId,
      name: item.name,
      nameUr: item.nameUr || '',
      description: item.description || '',
      descriptionUr: item.descriptionUr || '',
      singlePrice: String(item.singlePrice),
      familyPrice: item.familyPrice !== null ? String(item.familyPrice) : '',
      protein: item.protein,
      badge: item.badge,
      imageUrl: item.imageUrl || '',
      available: item.available,
      featured: item.featured,
      sortOrder: String(item.sortOrder),
    });
  };

  const handleToggleAvailable = async (item: MenuItem) => {
    if (!usingCloudData) {
      onNotice('error', 'Publish the default menu to the cloud first to save availability changes.');
      return;
    }
    setBusyId(item.id);
    try {
      await updateDoc(doc(db, 'menuItems', item.id), {
        available: !item.available,
        updatedAt: serverTimestamp(),
      });
      await onRefresh();
      onNotice(
        'success',
        `${item.name} marked as ${!item.available ? 'available' : 'unavailable'}.`,
      );
    } catch (err) {
      onNotice(
        'error',
        isQuotaExceededError(err)
          ? 'Daily database quota reached. Try again later.'
          : 'Could not update availability. Please check your permissions.',
      );
      try {
        handleFirestoreError(err, OperationType.UPDATE, `menuItems/${item.id}`);
      } catch {
        // Logged structured FirestoreErrorInfo.
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleSaveDish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!dishModal || !isOwner) return;
    setDishError(null);

    const name = dishModal.name.trim().slice(0, FIELD_LIMITS.dishName);
    if (!name) {
      setDishError('Dish name is required.');
      return;
    }
    if (!dishModal.categoryId || !categories.some((c) => c.id === dishModal.categoryId)) {
      setDishError('Please choose a valid category.');
      return;
    }
    const single = Math.round(Number(dishModal.singlePrice));
    if (!Number.isFinite(single) || single < 0 || single > FIELD_LIMITS.maxPrice) {
      setDishError(`Single price must be between 0 and ${FIELD_LIMITS.maxPrice} PKR.`);
      return;
    }
    let family: number | null = null;
    if (dishModal.familyPrice.trim() !== '') {
      const parsed = Math.round(Number(dishModal.familyPrice));
      if (!Number.isFinite(parsed) || parsed < 0 || parsed > FIELD_LIMITS.maxPrice) {
        setDishError(`Family price must be between 0 and ${FIELD_LIMITS.maxPrice} PKR.`);
        return;
      }
      family = parsed;
    }
    const imageUrl = dishModal.imageUrl.trim();
    if (!isSafeImageUrl(imageUrl)) {
      setDishError('Image URL must be empty, a bundled /path, or start with https://');
      return;
    }
    const sortOrder = Math.max(0, Math.min(9999, Math.round(Number(dishModal.sortOrder) || 0)));

    setDishSaving(true);
    try {
      let targetId = dishModal.id;
      if (!targetId) {
        const base = slugifyId(`${dishModal.categoryId}-${name}`, 'dish');
        targetId = menuItems.some((m) => m.id === base)
          ? `${base}-${Date.now().toString(36).slice(-4)}`
          : base;
      }
      await setDoc(doc(db, 'menuItems', targetId), {
        categoryId: dishModal.categoryId,
        name,
        nameUr: dishModal.nameUr.trim().slice(0, FIELD_LIMITS.dishNameUr),
        description: dishModal.description.trim().slice(0, FIELD_LIMITS.dishDesc),
        descriptionUr: dishModal.descriptionUr.trim().slice(0, FIELD_LIMITS.dishDescUr),
        singlePrice: single,
        familyPrice: family,
        protein: dishModal.protein,
        badge: dishModal.badge,
        imageUrl,
        available: dishModal.available,
        featured: dishModal.featured,
        sortOrder,
        updatedAt: serverTimestamp(),
      });
      await onRefresh();
      onNotice('success', dishModal.id ? `Updated "${name}".` : `Added "${name}".`);
      setDishModal(null);
    } catch (err) {
      setDishError(
        isQuotaExceededError(err)
          ? 'Daily database quota reached. Could not save dish.'
          : 'Could not save dish. Verify all fields and try again.',
      );
      try {
        handleFirestoreError(err, OperationType.WRITE, 'menuItems');
      } catch {
        // Logged structured FirestoreErrorInfo.
      }
    } finally {
      setDishSaving(false);
    }
  };

  const handleDeleteDish = async (item: MenuItem) => {
    if (!isOwner || !usingCloudData) return;
    setBusyId(item.id);
    try {
      await deleteDoc(doc(db, 'menuItems', item.id));
      await onRefresh();
      onNotice('success', `Deleted "${item.name}".`);
    } catch (err) {
      onNotice('error', 'Could not delete dish.');
      try {
        handleFirestoreError(err, OperationType.DELETE, `menuItems/${item.id}`);
      } catch {
        // Logged structured FirestoreErrorInfo.
      }
    } finally {
      setBusyId(null);
      setConfirmDeleteDishId(null);
    }
  };

  const openNewCategory = () => {
    setCatError(null);
    setCatModal({
      id: null,
      name: '',
      nameUr: '',
      description: '',
      descriptionUr: '',
      sortOrder: String(sortedCategories.length + 1),
    });
  };

  const openEditCategory = (cat: MenuCategory) => {
    setCatError(null);
    setCatModal({
      id: cat.id,
      name: cat.name,
      nameUr: cat.nameUr || '',
      description: cat.description || '',
      descriptionUr: cat.descriptionUr || '',
      sortOrder: String(cat.sortOrder),
    });
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catModal || !isOwner) return;
    setCatError(null);

    const name = catModal.name.trim().slice(0, FIELD_LIMITS.categoryName);
    if (!name) {
      setCatError('Category name is required.');
      return;
    }
    const sortOrder = Math.max(0, Math.min(999, Math.round(Number(catModal.sortOrder) || 0)));

    setCatSaving(true);
    try {
      let targetId = catModal.id;
      if (!targetId) {
        const base = slugifyId(name, 'cat');
        targetId = categories.some((c) => c.id === base)
          ? `${base}-${Date.now().toString(36).slice(-4)}`
          : base;
      }
      await setDoc(doc(db, 'categories', targetId), {
        name,
        nameUr: catModal.nameUr.trim().slice(0, FIELD_LIMITS.categoryNameUr),
        description: catModal.description.trim().slice(0, FIELD_LIMITS.categoryDesc),
        descriptionUr: catModal.descriptionUr.trim().slice(0, FIELD_LIMITS.categoryDescUr),
        sortOrder,
        updatedAt: serverTimestamp(),
      });
      await onRefresh();
      onNotice('success', catModal.id ? `Updated category "${name}".` : `Added category "${name}".`);
      setCatModal(null);
    } catch (err) {
      setCatError('Could not save category.');
      try {
        handleFirestoreError(err, OperationType.WRITE, 'categories');
      } catch {
        // Logged structured FirestoreErrorInfo.
      }
    } finally {
      setCatSaving(false);
    }
  };

  const handleDeleteCategory = async (cat: MenuCategory) => {
    if (!isOwner || !usingCloudData) return;
    const count = dishCountByCategory[cat.id] || 0;
    if (count > 0) {
      onNotice(
        'error',
        `Move or delete the ${count} dish${count === 1 ? '' : 'es'} inside "${cat.name}" before removing it.`,
      );
      setConfirmDeleteCatId(null);
      return;
    }
    setBusyId(cat.id);
    try {
      await deleteDoc(doc(db, 'categories', cat.id));
      await onRefresh();
      onNotice('success', `Deleted category "${cat.name}".`);
    } catch (err) {
      onNotice('error', 'Could not delete category.');
      try {
        handleFirestoreError(err, OperationType.DELETE, `categories/${cat.id}`);
      } catch {
        // Logged structured FirestoreErrorInfo.
      }
    } finally {
      setBusyId(null);
      setConfirmDeleteCatId(null);
    }
  };

  const isBundledUrl = (url: string) => BUNDLED_PHOTO_OPTIONS.some((o) => o.value === url);

  return (
    <div className="space-y-6">
      {!usingCloudData && (
        <div className="bg-[#FCFBF8] border border-[#C24112]/40 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="text-sm text-[#1D2828]">
            <p className="font-semibold text-[#1B3738]">Viewing bundled menu preview</p>
            <p className="text-[#4A5656] mt-0.5">
              {isOwner
                ? 'Publish the 9 categories and 50 dishes to your cloud database before editing prices or toggling availability.'
                : 'Ask a café owner to publish the default menu to the cloud before toggling item availability.'}
            </p>
          </div>
          {isOwner && (
            <button
              type="button"
              onClick={() => void onPublishDefaults()}
              className="px-4 py-2.5 rounded-lg bg-[#C24112] text-white text-sm font-semibold hover:bg-[#A4350C] cursor-pointer whitespace-nowrap shrink-0"
            >
              Publish Default Menu
            </button>
          )}
        </div>
      )}

      {/* Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 flex-1">
          <div className="relative flex-1 min-w-[220px] max-w-sm">
            <Search className="w-4 h-4 text-[#4A5656] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search dishes..."
              aria-label="Search dishes"
              className="w-full pl-9 pr-3 py-2 rounded-lg bg-[#FCFBF8] border border-[#DED8CA] text-sm focus:outline-none focus:border-[#315D5E]"
            />
          </div>
          <select
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value)}
            aria-label="Filter by category"
            className="px-3 py-2 rounded-lg bg-[#FCFBF8] border border-[#DED8CA] text-sm focus:outline-none focus:border-[#315D5E]"
          >
            <option value="all">All categories ({menuItems.length})</option>
            {sortedCategories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} ({dishCountByCategory[c.id] || 0})
              </option>
            ))}
          </select>
        </div>

        {isOwner && (
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setShowCategories((prev) => !prev)}
              className="px-3.5 py-2 rounded-lg border border-[#DED8CA] bg-[#FCFBF8] text-sm font-medium text-[#1B3738] hover:bg-[#E9F0EF] cursor-pointer whitespace-nowrap"
            >
              {showCategories ? 'Hide Categories' : `Categories (${sortedCategories.length})`}
            </button>
            <button
              type="button"
              disabled={!usingCloudData}
              onClick={openNewDish}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#315D5E] text-white text-sm font-semibold hover:bg-[#264B4C] disabled:opacity-45 disabled:pointer-events-none cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>Add Dish</span>
            </button>
          </div>
        )}
      </div>

      {/* Category Manager Drawer */}
      {isOwner && showCategories && (
        <div className="bg-[#FCFBF8] border border-[#DED8CA] rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h3 className="font-display text-lg font-semibold text-[#1B3738]">Menu Categories</h3>
            <button
              type="button"
              disabled={!usingCloudData}
              onClick={openNewCategory}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#315D5E]/40 text-xs font-semibold text-[#1B3738] hover:bg-[#E9F0EF] disabled:opacity-45 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Category</span>
            </button>
          </div>
          <div className="divide-y divide-[#EAE4D7] border-t border-[#EAE4D7]">
            {sortedCategories.map((cat) => (
              <div key={cat.id} className="py-3 flex flex-wrap items-center justify-between gap-3 text-sm">
                <div className="min-w-0">
                  <span className="text-xs text-[#4A5656] tabular-nums mr-2">#{cat.sortOrder}</span>
                  <span className="font-semibold text-[#1B3738]">{cat.name}</span>
                  {cat.nameUr && <span className="text-[#4A5656] ml-2 font-urdu">{cat.nameUr}</span>}
                  <span className="text-xs text-[#4A5656] ml-2">
                    · {dishCountByCategory[cat.id] || 0} dishes
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={!usingCloudData}
                    onClick={() => openEditCategory(cat)}
                    className="px-2.5 py-1 rounded-md border border-[#DED8CA] text-xs font-medium text-[#1B3738] hover:bg-[#F6F3EC] disabled:opacity-45 cursor-pointer"
                  >
                    Edit
                  </button>
                  {confirmDeleteCatId === cat.id ? (
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={busyId === cat.id}
                        onClick={() => void handleDeleteCategory(cat)}
                        className="px-2.5 py-1 rounded-md bg-[#6E1F2A] text-white text-xs font-semibold cursor-pointer"
                      >
                        Confirm
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteCatId(null)}
                        className="px-2 py-1 text-xs text-[#4A5656] cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={!usingCloudData}
                      onClick={() => setConfirmDeleteCatId(cat.id)}
                      className="px-2.5 py-1 rounded-md border border-[#6E1F2A]/30 text-xs font-medium text-[#6E1F2A] hover:bg-[#6E1F2A]/10 disabled:opacity-45 cursor-pointer"
                    >
                      Delete
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Dish list */}
      <div className="bg-[#FCFBF8] border border-[#DED8CA] rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-[#F6F3EC] border-b border-[#DED8CA] text-xs text-[#4A5656]">
                <th className="py-3 px-4 font-semibold">Dish</th>
                <th className="py-3 px-4 font-semibold">Category</th>
                <th className="py-3 px-4 font-semibold text-right">Single</th>
                <th className="py-3 px-4 font-semibold text-right">Family</th>
                <th className="py-3 px-4 font-semibold text-center">Available</th>
                {isOwner && <th className="py-3 px-4 font-semibold text-right">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAE4D7]">
              {filteredItems.map((item) => (
                <tr key={item.id} className={item.available ? '' : 'bg-[#F6F3EC]/60 opacity-75'}>
                  <td className="py-3 px-4">
                    <p className="font-semibold text-[#1B3738]">{item.name}</p>
                    <p className="text-xs text-[#4A5656]">
                      {item.protein}
                      {item.badge ? ` · ${item.badge}` : ''}
                      {item.featured ? ' · Featured' : ''}
                    </p>
                  </td>
                  <td className="py-3 px-4 text-[#4A5656] whitespace-nowrap">
                    {categoryNameMap[item.categoryId] || item.categoryId}
                  </td>
                  <td className="py-3 px-4 text-right font-semibold tabular-nums whitespace-nowrap">
                    {formatPkr(item.singlePrice)}
                  </td>
                  <td className="py-3 px-4 text-right text-[#4A5656] tabular-nums whitespace-nowrap">
                    {item.familyPrice !== null ? formatPkr(item.familyPrice) : '—'}
                  </td>
                  <td className="py-3 px-4 text-center">
                    <button
                      type="button"
                      disabled={!usingCloudData || busyId === item.id}
                      onClick={() => void handleToggleAvailable(item)}
                      className={`px-3 py-1 rounded-md text-xs font-semibold border transition-colors cursor-pointer disabled:opacity-45 ${
                        item.available
                          ? 'bg-[#E9F0EF] border-[#315D5E]/35 text-[#1B3738] hover:bg-[#315D5E] hover:text-white'
                          : 'bg-[#FCFBF8] border-[#6E1F2A]/35 text-[#6E1F2A] hover:bg-[#6E1F2A] hover:text-white'
                      }`}
                    >
                      {busyId === item.id ? 'Saving...' : item.available ? 'In Stock' : 'Sold Out'}
                    </button>
                  </td>
                  {isOwner && (
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      {confirmDeleteDishId === item.id ? (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={busyId === item.id}
                            onClick={() => void handleDeleteDish(item)}
                            className="px-2.5 py-1 rounded-md bg-[#6E1F2A] text-white text-xs font-semibold cursor-pointer"
                          >
                            Delete
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteDishId(null)}
                            className="px-2 py-1 text-xs text-[#4A5656] cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            disabled={!usingCloudData}
                            onClick={() => openEditDish(item)}
                            aria-label={`Edit ${item.name}`}
                            className="w-8 h-8 inline-flex items-center justify-center rounded-md text-[#315D5E] hover:bg-[#E9F0EF] disabled:opacity-40 cursor-pointer"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            disabled={!usingCloudData}
                            onClick={() => setConfirmDeleteDishId(item.id)}
                            aria-label={`Delete ${item.name}`}
                            className="w-8 h-8 inline-flex items-center justify-center rounded-md text-[#6E1F2A] hover:bg-[#6E1F2A]/10 disabled:opacity-40 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </td>
                  )}
                </tr>
              ))}
              {filteredItems.length === 0 && (
                <tr>
                  <td colSpan={isOwner ? 6 : 5} className="py-10 text-center text-[#4A5656]">
                    No dishes match this filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Dish Modal */}
      {dishModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#102223]/60"
          role="dialog"
          aria-modal="true"
          aria-label={dishModal.id ? 'Edit dish' : 'Add dish'}
        >
          <div className="bg-[#FCFBF8] border border-[#DED8CA] rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 border-b border-[#DED8CA] flex items-center justify-between sticky top-0 bg-[#FCFBF8]">
              <h3 className="font-display text-xl font-semibold text-[#1B3738]">
                {dishModal.id ? 'Edit Dish' : 'Add New Dish'}
              </h3>
              <button
                type="button"
                onClick={() => setDishModal(null)}
                aria-label="Close modal"
                className="w-8 h-8 inline-flex items-center justify-center rounded-md text-[#4A5656] hover:bg-[#F6F3EC] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveDish} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#4A5656] mb-1">
                    Name (English) *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={FIELD_LIMITS.dishName}
                    value={dishModal.name}
                    onChange={(e) => setDishModal({ ...dishModal, name: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-[#F6F3EC] border border-[#DED8CA] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#4A5656] mb-1">
                    Name (Urdu)
                  </label>
                  <input
                    type="text"
                    dir="rtl"
                    maxLength={FIELD_LIMITS.dishNameUr}
                    value={dishModal.nameUr}
                    onChange={(e) => setDishModal({ ...dishModal, nameUr: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-[#F6F3EC] border border-[#DED8CA] text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#4A5656] mb-1">
                    Category *
                  </label>
                  <select
                    value={dishModal.categoryId}
                    onChange={(e) => setDishModal({ ...dishModal, categoryId: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-[#F6F3EC] border border-[#DED8CA] text-sm"
                  >
                    {sortedCategories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#4A5656] mb-1">
                    Single Price (PKR) *
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    max={FIELD_LIMITS.maxPrice}
                    value={dishModal.singlePrice}
                    onChange={(e) => setDishModal({ ...dishModal, singlePrice: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-[#F6F3EC] border border-[#DED8CA] text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#4A5656] mb-1">
                    Family Price (PKR, optional)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={FIELD_LIMITS.maxPrice}
                    placeholder="Leave blank if Single only"
                    value={dishModal.familyPrice}
                    onChange={(e) => setDishModal({ ...dishModal, familyPrice: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-[#F6F3EC] border border-[#DED8CA] text-sm tabular-nums"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#4A5656] mb-1">Protein</label>
                  <select
                    value={dishModal.protein}
                    onChange={(e) =>
                      setDishModal({ ...dishModal, protein: e.target.value as ProteinTag })
                    }
                    className="w-full px-3 py-2 rounded-lg bg-[#F6F3EC] border border-[#DED8CA] text-sm"
                  >
                    {PROTEIN_OPTIONS.map((p) => (
                      <option key={p.value} value={p.value}>
                        {p.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#4A5656] mb-1">Badge</label>
                  <select
                    value={dishModal.badge}
                    onChange={(e) =>
                      setDishModal({ ...dishModal, badge: e.target.value as DishBadge })
                    }
                    className="w-full px-3 py-2 rounded-lg bg-[#F6F3EC] border border-[#DED8CA] text-sm"
                  >
                    {BADGE_OPTIONS.map((b) => (
                      <option key={b.label} value={b.value}>
                        {b.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#4A5656] mb-1">
                    Sort Order
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={9999}
                    value={dishModal.sortOrder}
                    onChange={(e) => setDishModal({ ...dishModal, sortOrder: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-[#F6F3EC] border border-[#DED8CA] text-sm tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#4A5656] mb-1">
                  Description (English)
                </label>
                <textarea
                  rows={2}
                  maxLength={FIELD_LIMITS.dishDesc}
                  value={dishModal.description}
                  onChange={(e) => setDishModal({ ...dishModal, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-[#F6F3EC] border border-[#DED8CA] text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#4A5656] mb-1">
                  Description (Urdu)
                </label>
                <textarea
                  rows={2}
                  dir="rtl"
                  maxLength={FIELD_LIMITS.dishDescUr}
                  value={dishModal.descriptionUr}
                  onChange={(e) => setDishModal({ ...dishModal, descriptionUr: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-[#F6F3EC] border border-[#DED8CA] text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#4A5656] mb-1">
                    Bundled Photo Preset
                  </label>
                  <select
                    value={isBundledUrl(dishModal.imageUrl) ? dishModal.imageUrl : '__custom__'}
                    onChange={(e) => {
                      if (e.target.value !== '__custom__') {
                        setDishModal({ ...dishModal, imageUrl: e.target.value });
                      }
                    }}
                    className="w-full px-3 py-2 rounded-lg bg-[#F6F3EC] border border-[#DED8CA] text-sm"
                  >
                    {BUNDLED_PHOTO_OPTIONS.map((opt) => (
                      <option key={opt.label} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                    {!isBundledUrl(dishModal.imageUrl) && (
                      <option value="__custom__">Custom HTTPS URL</option>
                    )}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#4A5656] mb-1">
                    Or Custom Photo URL (https://)
                  </label>
                  <input
                    type="text"
                    maxLength={FIELD_LIMITS.imageUrl}
                    placeholder="https://..."
                    value={dishModal.imageUrl}
                    onChange={(e) => setDishModal({ ...dishModal, imageUrl: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-[#F6F3EC] border border-[#DED8CA] text-sm"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-6 pt-1">
                <label className="inline-flex items-center gap-2 text-sm text-[#1D2828] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={dishModal.available}
                    onChange={(e) => setDishModal({ ...dishModal, available: e.target.checked })}
                    className="w-4 h-4 accent-[#315D5E]"
                  />
                  <span>Available to order</span>
                </label>
                <label className="inline-flex items-center gap-2 text-sm text-[#1D2828] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={dishModal.featured}
                    onChange={(e) => setDishModal({ ...dishModal, featured: e.target.checked })}
                    className="w-4 h-4 accent-[#315D5E]"
                  />
                  <span>Featured on Home page</span>
                </label>
              </div>

              {dishError && <p className="text-sm font-medium text-[#6E1F2A]">{dishError}</p>}

              <div className="pt-3 border-t border-[#EAE4D7] flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setDishModal(null)}
                  className="px-4 py-2 rounded-lg border border-[#DED8CA] text-sm font-medium text-[#4A5656] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={dishSaving}
                  className="px-5 py-2 rounded-lg bg-[#C24112] text-white text-sm font-semibold hover:bg-[#A4350C] disabled:opacity-50 cursor-pointer"
                >
                  {dishSaving ? 'Saving...' : 'Save Dish'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add / Edit Category Modal */}
      {catModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#102223]/60"
          role="dialog"
          aria-modal="true"
          aria-label={catModal.id ? 'Edit category' : 'Add category'}
        >
          <div className="bg-[#FCFBF8] border border-[#DED8CA] rounded-xl w-full max-w-lg">
            <div className="px-6 py-4 border-b border-[#DED8CA] flex items-center justify-between">
              <h3 className="font-display text-xl font-semibold text-[#1B3738]">
                {catModal.id ? 'Edit Category' : 'Add Category'}
              </h3>
              <button
                type="button"
                onClick={() => setCatModal(null)}
                aria-label="Close modal"
                className="w-8 h-8 inline-flex items-center justify-center rounded-md text-[#4A5656] hover:bg-[#F6F3EC] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveCategory} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#4A5656] mb-1">
                  Name (English) *
                </label>
                <input
                  type="text"
                  required
                  maxLength={FIELD_LIMITS.categoryName}
                  value={catModal.name}
                  onChange={(e) => setCatModal({ ...catModal, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-[#F6F3EC] border border-[#DED8CA] text-sm"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#4A5656] mb-1">
                    Name (Urdu)
                  </label>
                  <input
                    type="text"
                    dir="rtl"
                    maxLength={FIELD_LIMITS.categoryNameUr}
                    value={catModal.nameUr}
                    onChange={(e) => setCatModal({ ...catModal, nameUr: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-[#F6F3EC] border border-[#DED8CA] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#4A5656] mb-1">
                    Sort Order
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={999}
                    value={catModal.sortOrder}
                    onChange={(e) => setCatModal({ ...catModal, sortOrder: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-[#F6F3EC] border border-[#DED8CA] text-sm tabular-nums"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#4A5656] mb-1">
                  Short Description (English)
                </label>
                <input
                  type="text"
                  maxLength={FIELD_LIMITS.categoryDesc}
                  value={catModal.description}
                  onChange={(e) => setCatModal({ ...catModal, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-[#F6F3EC] border border-[#DED8CA] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#4A5656] mb-1">
                  Short Description (Urdu)
                </label>
                <input
                  type="text"
                  dir="rtl"
                  maxLength={FIELD_LIMITS.categoryDescUr}
                  value={catModal.descriptionUr}
                  onChange={(e) => setCatModal({ ...catModal, descriptionUr: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-[#F6F3EC] border border-[#DED8CA] text-sm"
                />
              </div>
              {catError && <p className="text-sm font-medium text-[#6E1F2A]">{catError}</p>}
              <div className="pt-3 border-t border-[#EAE4D7] flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setCatModal(null)}
                  className="px-4 py-2 rounded-lg border border-[#DED8CA] text-sm font-medium text-[#4A5656] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={catSaving}
                  className="px-5 py-2 rounded-lg bg-[#315D5E] text-white text-sm font-semibold hover:bg-[#264B4C] disabled:opacity-50 cursor-pointer"
                >
                  {catSaving ? 'Saving...' : 'Save Category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
