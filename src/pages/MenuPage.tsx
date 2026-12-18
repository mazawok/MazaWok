import React, { useMemo, useState } from 'react';
import { Download, Plus, Search, X } from 'lucide-react';
import { WhatsAppIcon } from '../components/BrandIcons';
import { SafeImage } from '../components/SafeImage';
import { useApp } from '../context/AppContext';
import { buildWhatsAppSingleDishUrl, exportMenuPdf, formatPkr } from '../lib/helpers';
import { ProteinTag } from '../types';

type PriceFilter = 'all' | 'under500' | 'mid' | 'above900';

export const MenuPage: React.FC = () => {
  const { t, lang, categories, menuItems, settings, addToCart } = useApp();

  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [proteinFilter, setProteinFilter] = useState<'all' | ProteinTag>('all');
  const [priceFilter, setPriceFilter] = useState<PriceFilter>('all');

  const sortedCategories = useMemo(
    () => [...categories].sort((a, b) => a.sortOrder - b.sortOrder),
    [categories],
  );

  const filteredItems = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return menuItems.filter((item) => {
      if (activeCategory !== 'all' && item.categoryId !== activeCategory) return false;
      if (proteinFilter !== 'all') {
        if (proteinFilter === 'vegetarian') {
          if (item.protein !== 'vegetarian') return false;
        } else if (item.protein !== proteinFilter && item.protein !== 'mixed') {
          return false;
        }
      }
      if (priceFilter === 'under500' && item.singlePrice >= 500) return false;
      if (priceFilter === 'mid' && (item.singlePrice < 500 || item.singlePrice > 900)) return false;
      if (priceFilter === 'above900' && item.singlePrice <= 900) return false;

      if (q) {
        const hay = `${item.name} ${item.nameUr || ''} ${item.description || ''} ${item.descriptionUr || ''} ${item.badge}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [menuItems, activeCategory, proteinFilter, priceFilter, searchTerm]);

  const grouped = useMemo(() => {
    return sortedCategories
      .map((cat) => ({
        category: cat,
        items: filteredItems
          .filter((i) => i.categoryId === cat.id)
          .sort((a, b) => a.sortOrder - b.sortOrder),
      }))
      .filter((g) => g.items.length > 0);
  }, [sortedCategories, filteredItems]);

  const hasFilters =
    activeCategory !== 'all' ||
    proteinFilter !== 'all' ||
    priceFilter !== 'all' ||
    searchTerm.trim().length > 0;

  const clearFilters = () => {
    setActiveCategory('all');
    setProteinFilter('all');
    setPriceFilter('all');
    setSearchTerm('');
  };

  const handleCategoryClick = (catId: string) => {
    setActiveCategory(catId);
    if (catId !== 'all') {
      const el = document.getElementById('menu-results-top');
      el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const proteinOptions: { value: 'all' | ProteinTag; label: string }[] = [
    { value: 'all', label: t.menu.allProteins },
    { value: 'chicken', label: t.menu.chicken },
    { value: 'prawns', label: t.menu.prawns },
    { value: 'fish', label: t.menu.fish },
    { value: 'vegetarian', label: t.menu.vegetarian },
  ];

  return (
    <div className="bg-canvas min-h-screen">
      {/* Page header */}
      <section className="bg-band-deep text-[#FAF7F0] border-b border-transparent dark:border-line py-7 md:py-16">
        <div className="max-w-6xl mx-auto px-4 md:px-6 flex flex-col md:flex-row md:items-end justify-between gap-4 md:gap-6">
          <div>
            <h1 className="font-display text-2xl md:text-5xl font-semibold tracking-tight">
              {t.menu.heading}
            </h1>
            <p className="mt-1.5 md:mt-2.5 text-sm md:text-base text-[#D7E2E0] max-w-xl">
              {t.menu.subcopy}
            </p>
            <p className="mt-1.5 md:mt-2 text-xs md:text-sm text-[#F2E2B6]">{t.menu.portionNote}</p>
          </div>
          <button
            type="button"
            onClick={() => exportMenuPdf(settings, categories, menuItems)}
            className="inline-flex items-center justify-center gap-2 px-4 md:px-5 py-2 md:py-2.5 rounded-xl md:rounded-lg border border-[#F2E2B6]/45 text-[#FAF7F0] text-xs md:text-sm font-semibold hover:bg-white/10 transition-colors cursor-pointer whitespace-nowrap shrink-0 self-start md:self-auto"
          >
            <Download className="w-4 h-4" />
            <span>{t.menu.downloadPdf}</span>
          </button>
        </div>
      </section>

      {/* Sticky category tab bar */}
      <div className="sticky top-[calc(52px+env(safe-area-inset-top,0px))] md:top-16 z-30 bg-surface/95 backdrop-blur-md border-b border-line shadow-xs">
        <div className="max-w-6xl mx-auto px-3 md:px-6 overflow-x-auto no-scrollbar">
          <div role="tablist" aria-label="Menu categories" className="flex items-center gap-1 py-2">
            <button
              type="button"
              role="tab"
              aria-selected={activeCategory === 'all'}
              onClick={() => handleCategoryClick('all')}
              className={`px-3.5 py-2 rounded-md text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                activeCategory === 'all'
                  ? 'bg-chip-active text-[#FAF7F0] dark:ring-1 dark:ring-white/15'
                  : 'text-ink-nav hover:bg-surface-tint'
              }`}
            >
              {t.menu.allProteins}
            </button>
            {sortedCategories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={activeCategory === cat.id}
                onClick={() => handleCategoryClick(cat.id)}
                className={`px-3.5 py-2 rounded-md text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  activeCategory === cat.id
                    ? 'bg-wine-btn text-[#FAF7F0]'
                    : 'text-ink-nav hover:bg-surface-tint'
                }`}
              >
                {lang === 'ur' && cat.nameUr ? cat.nameUr : cat.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Search & Filter toolbar */}
      <div
        id="menu-results-top"
        className="scroll-mt-[7.5rem] md:scroll-mt-32 max-w-6xl mx-auto px-4 md:px-6 pt-5 md:pt-8 pb-3 md:pb-4"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 md:gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-ink-muted absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={t.menu.searchPlaceholder}
              aria-label={t.menu.searchPlaceholder}
              className="w-full ps-10 pe-9 py-2.5 rounded-xl md:rounded-lg bg-surface border border-line text-sm text-ink placeholder:text-ink-placeholder focus:outline-none focus:border-brand-line"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                aria-label="Clear search"
                className="absolute end-2.5 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 sm:gap-3">
            {/* Compact protein dropdown on phones to avoid stacked horizontal scrollers */}
            <select
              value={proteinFilter}
              onChange={(e) => setProteinFilter(e.target.value as 'all' | ProteinTag)}
              aria-label={lang === 'ur' ? 'قسم کے لحاظ سے فلٹر کریں' : 'Filter by protein'}
              className="sm:hidden w-full px-3 py-2.5 rounded-xl bg-surface border border-line text-xs font-medium text-ink focus:outline-none focus:border-brand-line"
            >
              {proteinOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>

            <div className="hidden sm:inline-flex items-center p-1 rounded-lg bg-surface-track border border-line overflow-x-auto no-scrollbar max-w-full">
              {proteinOptions.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setProteinFilter(opt.value)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    proteinFilter === opt.value
                      ? 'bg-surface text-ink-strong shadow-xs'
                      : 'text-ink-muted hover:text-ink-strong'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <select
              value={priceFilter}
              onChange={(e) => setPriceFilter(e.target.value as PriceFilter)}
              aria-label="Filter by price range"
              className="w-full sm:w-auto px-3 sm:px-3.5 py-2.5 rounded-xl sm:rounded-lg bg-surface border border-line text-xs font-medium text-ink focus:outline-none focus:border-brand-line"
            >
              <option value="all">{t.menu.allPrices}</option>
              <option value="under500">{t.menu.under500}</option>
              <option value="mid">{t.menu.mid500to900}</option>
              <option value="above900">{t.menu.above900}</option>
            </select>

            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="col-span-2 sm:col-span-1 justify-self-start text-xs font-semibold text-wine-ink hover:underline cursor-pointer whitespace-nowrap py-1 sm:py-0"
              >
                {t.menu.clearFilters}
              </button>
            )}
          </div>
        </div>
        <p className="mt-2.5 md:mt-3 text-xs text-ink-muted tabular-nums">
          {filteredItems.length} {t.menu.dishesCount}
        </p>
      </div>

      {/* Category ledger listings */}
      <div className="max-w-6xl mx-auto px-4 md:px-6 pb-12 md:pb-20 space-y-10 md:space-y-14">
        {grouped.length === 0 ? (
          <div className="py-16 text-center bg-surface border border-line rounded-xl px-6">
            <p className="text-base text-ink-muted">{t.menu.noResults}</p>
            <button
              type="button"
              onClick={clearFilters}
              className="mt-4 px-5 py-2.5 rounded-lg bg-brand-btn text-white text-sm font-semibold hover:bg-brand-hover cursor-pointer"
            >
              {t.menu.clearFilters}
            </button>
          </div>
        ) : (
          grouped.map(({ category, items }) => {
            const catTitle = lang === 'ur' && category.nameUr ? category.nameUr : category.name;
            const catDesc =
              lang === 'ur' && category.descriptionUr
                ? category.descriptionUr
                : category.description;

            return (
              <section
                key={category.id}
                id={`cat-${category.id}`}
                className="scroll-mt-[7.5rem] md:scroll-mt-32"
              >
                <div className="pb-3 border-b-2 border-brand-line flex flex-col sm:flex-row sm:items-end justify-between gap-2">
                  <div>
                    <h2 className="font-display text-2xl md:text-3xl font-semibold text-wine-ink">
                      {catTitle}
                    </h2>
                    {catDesc && <p className="text-sm text-ink-muted mt-1">{catDesc}</p>}
                  </div>
                  <span className="text-xs text-ink-muted tabular-nums shrink-0">
                    {items.length} {t.menu.dishesCount}
                  </span>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-10">
                  {items.map((item) => {
                    const name = lang === 'ur' && item.nameUr ? item.nameUr : item.name;
                    const desc =
                      lang === 'ur' && item.descriptionUr ? item.descriptionUr : item.description;
                    const hasFamily = item.familyPrice !== null;

                    return (
                      <article
                        key={item.id}
                        className={`py-4 md:py-5 border-b border-line flex items-start gap-3 md:gap-4 ${
                          item.available ? '' : 'opacity-60'
                        }`}
                      >
                        {item.imageUrl && (
                          <div className="w-[76px] h-[76px] md:w-20 md:h-20 rounded-xl md:rounded-lg overflow-hidden shrink-0 bg-band-muted mt-0.5">
                            <SafeImage
                              src={item.imageUrl}
                              alt={item.name}
                              fallbackLabel={item.name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        )}

                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <h3 className="font-semibold text-base text-ink-strong leading-snug">
                                {name}
                              </h3>
                              {(item.badge || !item.available) && (
                                <p className="text-xs mt-0.5 font-medium">
                                  {!item.available ? (
                                    <span className="text-wine-ink">{t.menu.unavailable}</span>
                                  ) : (
                                    <span
                                      className={
                                        item.badge === 'Spicy'
                                          ? 'text-wine-ink'
                                          : 'text-gold-ink'
                                      }
                                    >
                                      {item.badge}
                                    </span>
                                  )}
                                </p>
                              )}
                            </div>

                            {item.available && (
                              <a
                                href={buildWhatsAppSingleDishUrl(settings, item, 'Single')}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={`${t.menu.whatsappItem}: ${item.name}`}
                                title={t.menu.whatsappItem}
                                className="w-8 h-8 inline-flex items-center justify-center rounded-md text-brand-ink hover:bg-surface-tint transition-colors shrink-0"
                              >
                                <WhatsAppIcon className="w-4 h-4" />
                              </a>
                            )}
                          </div>

                          {desc && (
                            <p className="text-sm text-ink-muted mt-1 leading-relaxed">{desc}</p>
                          )}

                          {/* Price & quick add controls */}
                          <div className="mt-3 flex flex-wrap items-center gap-2.5">
                            <button
                              type="button"
                              disabled={!item.available}
                              onClick={() => addToCart(item, 'Single')}
                              className="group inline-flex items-center gap-1.5 sm:gap-2 px-3 py-1.5 rounded-xl md:rounded-lg bg-surface border border-brand-line/35 text-xs font-semibold text-ink-strong hover:bg-brand-btn hover:text-white hover:border-brand-line active:scale-[0.98] disabled:pointer-events-none transition-all cursor-pointer min-h-[40px] md:min-h-[36px]"
                            >
                              <span className="text-ink-muted group-hover:text-white font-normal">
                                {t.menu.single}
                              </span>
                              <span className="font-latin tabular-nums">
                                {formatPkr(item.singlePrice)}
                              </span>
                              {item.available && <Plus className="w-3.5 h-3.5" />}
                            </button>

                            {hasFamily && item.familyPrice !== null && (
                              <button
                                type="button"
                                disabled={!item.available}
                                onClick={() => addToCart(item, 'Family')}
                                className="inline-flex items-center gap-1.5 sm:gap-2 px-3 py-1.5 rounded-xl md:rounded-lg bg-surface border border-wine-line/35 text-xs font-semibold text-wine-ink hover:bg-wine-btn hover:text-white hover:border-wine-line active:scale-[0.98] disabled:pointer-events-none transition-all cursor-pointer min-h-[40px] md:min-h-[36px]"
                              >
                                <span className="font-normal">{t.menu.family}</span>
                                <span className="font-latin tabular-nums">
                                  {formatPkr(item.familyPrice)}
                                </span>
                                {item.available && <Plus className="w-3.5 h-3.5" />}
                              </button>
                            )}
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            );
          })
        )}

        {/* Allergen & preparation notice */}
        <div className="bg-surface border border-line rounded-xl p-6 text-sm text-ink-muted">
          <h3 className="font-semibold text-ink-strong mb-1">{t.menu.allergenTitle}</h3>
          <p className="leading-relaxed">{t.menu.allergenBody}</p>
        </div>
      </div>
    </div>
  );
};
