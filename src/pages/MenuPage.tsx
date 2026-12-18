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
    <div className="bg-[#F6F3EC] min-h-screen">
      {/* Page header */}
      <section className="bg-[#1B3738] text-[#FAF7F0] py-12 md:py-16">
        <div className="max-w-6xl mx-auto px-4 md:px-6 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <h1 className="font-display text-3xl md:text-5xl font-semibold tracking-tight">
              {t.menu.heading}
            </h1>
            <p className="mt-2.5 text-base text-[#D7E2E0] max-w-xl">{t.menu.subcopy}</p>
            <p className="mt-2 text-xs md:text-sm text-[#F2E2B6]">{t.menu.portionNote}</p>
          </div>
          <button
            type="button"
            onClick={() => exportMenuPdf(settings, categories, menuItems)}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg border border-[#F2E2B6]/45 text-[#FAF7F0] text-sm font-semibold hover:bg-white/10 transition-colors cursor-pointer whitespace-nowrap shrink-0 self-start md:self-auto"
          >
            <Download className="w-4 h-4" />
            <span>{t.menu.downloadPdf}</span>
          </button>
        </div>
      </section>

      {/* Sticky category tab bar */}
      <div className="sticky top-14 md:top-16 z-30 bg-[#FCFBF8]/95 backdrop-blur-sm border-b border-[#DED8CA]">
        <div className="max-w-6xl mx-auto px-4 md:px-6 overflow-x-auto no-scrollbar">
          <div role="tablist" aria-label="Menu categories" className="flex items-center gap-1 py-2">
            <button
              type="button"
              role="tab"
              aria-selected={activeCategory === 'all'}
              onClick={() => handleCategoryClick('all')}
              className={`px-3.5 py-2 rounded-md text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                activeCategory === 'all'
                  ? 'bg-[#1B3738] text-[#FAF7F0]'
                  : 'text-[#374646] hover:bg-[#E9F0EF]'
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
                    ? 'bg-[#6E1F2A] text-[#FAF7F0]'
                    : 'text-[#374646] hover:bg-[#E9F0EF]'
                }`}
              >
                {lang === 'ur' && cat.nameUr ? cat.nameUr : cat.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Search & Filter toolbar */}
      <div id="menu-results-top" className="scroll-mt-32 max-w-6xl mx-auto px-4 md:px-6 pt-8 pb-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#4A5656] absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={t.menu.searchPlaceholder}
              aria-label={t.menu.searchPlaceholder}
              className="w-full ps-10 pe-9 py-2.5 rounded-lg bg-[#FCFBF8] border border-[#DED8CA] text-sm text-[#1D2828] placeholder:text-[#6B7777] focus:outline-none focus:border-[#315D5E]"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                aria-label="Clear search"
                className="absolute end-2.5 top-1/2 -translate-y-1/2 text-[#4A5656] hover:text-[#1D2828] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center p-1 rounded-lg bg-[#ECE7DC] border border-[#DED8CA] overflow-x-auto no-scrollbar max-w-full">
              {proteinOptions.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setProteinFilter(opt.value)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    proteinFilter === opt.value
                      ? 'bg-[#FCFBF8] text-[#1B3738] shadow-xs'
                      : 'text-[#4A5656] hover:text-[#1B3738]'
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
              className="px-3.5 py-2.5 rounded-lg bg-[#FCFBF8] border border-[#DED8CA] text-xs font-medium text-[#1D2828] focus:outline-none focus:border-[#315D5E]"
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
                className="text-xs font-semibold text-[#6E1F2A] hover:underline cursor-pointer whitespace-nowrap"
              >
                {t.menu.clearFilters}
              </button>
            )}
          </div>
        </div>
        <p className="mt-3 text-xs text-[#4A5656] tabular-nums">
          {filteredItems.length} {t.menu.dishesCount}
        </p>
      </div>

      {/* Category ledger listings */}
      <div className="max-w-6xl mx-auto px-4 md:px-6 pb-20 space-y-14">
        {grouped.length === 0 ? (
          <div className="py-16 text-center bg-[#FCFBF8] border border-[#DED8CA] rounded-xl px-6">
            <p className="text-base text-[#4A5656]">{t.menu.noResults}</p>
            <button
              type="button"
              onClick={clearFilters}
              className="mt-4 px-5 py-2.5 rounded-lg bg-[#315D5E] text-white text-sm font-semibold hover:bg-[#264B4C] cursor-pointer"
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
              <section key={category.id} id={`cat-${category.id}`} className="scroll-mt-32">
                <div className="pb-3 border-b-2 border-[#315D5E] flex flex-col sm:flex-row sm:items-end justify-between gap-2">
                  <div>
                    <h2 className="font-display text-2xl md:text-3xl font-semibold text-[#6E1F2A]">
                      {catTitle}
                    </h2>
                    {catDesc && <p className="text-sm text-[#4A5656] mt-1">{catDesc}</p>}
                  </div>
                  <span className="text-xs text-[#4A5656] tabular-nums shrink-0">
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
                        className={`py-5 border-b border-[#DED8CA] flex items-start gap-4 ${
                          item.available ? '' : 'opacity-60'
                        }`}
                      >
                        {item.imageUrl && (
                          <div className="w-20 h-20 rounded-lg overflow-hidden shrink-0 bg-[#234546] mt-0.5">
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
                              <h3 className="font-semibold text-base text-[#1B3738] leading-snug">
                                {name}
                              </h3>
                              {(item.badge || !item.available) && (
                                <p className="text-xs mt-0.5 font-medium">
                                  {!item.available ? (
                                    <span className="text-[#6E1F2A]">{t.menu.unavailable}</span>
                                  ) : (
                                    <span
                                      className={
                                        item.badge === 'Spicy'
                                          ? 'text-[#6E1F2A]'
                                          : 'text-[#7A5B14]'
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
                                className="w-8 h-8 inline-flex items-center justify-center rounded-md text-[#315D5E] hover:bg-[#E9F0EF] transition-colors shrink-0"
                              >
                                <WhatsAppIcon className="w-4 h-4" />
                              </a>
                            )}
                          </div>

                          {desc && (
                            <p className="text-sm text-[#4A5656] mt-1 leading-relaxed">{desc}</p>
                          )}

                          {/* Price & quick add controls */}
                          <div className="mt-3 flex flex-wrap items-center gap-2.5">
                            <button
                              type="button"
                              disabled={!item.available}
                              onClick={() => addToCart(item, 'Single')}
                              className="group inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#FCFBF8] border border-[#315D5E]/35 text-xs font-semibold text-[#1B3738] hover:bg-[#315D5E] hover:text-white hover:border-[#315D5E] disabled:pointer-events-none transition-colors cursor-pointer min-h-[36px]"
                            >
                              <span className="text-[#4A5656] group-hover:text-white font-normal">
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
                                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#FCFBF8] border border-[#6E1F2A]/35 text-xs font-semibold text-[#6E1F2A] hover:bg-[#6E1F2A] hover:text-white hover:border-[#6E1F2A] disabled:pointer-events-none transition-colors cursor-pointer min-h-[36px]"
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
        <div className="bg-[#FCFBF8] border border-[#DED8CA] rounded-xl p-6 text-sm text-[#4A5656]">
          <h3 className="font-semibold text-[#1B3738] mb-1">{t.menu.allergenTitle}</h3>
          <p className="leading-relaxed">{t.menu.allergenBody}</p>
        </div>
      </div>
    </div>
  );
};
