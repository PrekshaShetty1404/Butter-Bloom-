import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useOutletContext, useParams, useSearchParams } from 'react-router-dom';
import { Filter, Package, RotateCcw, Search, X } from 'lucide-react';
import { fetchPublicProducts } from '../../services/storefrontService';
import {
  Button,
  EmptyState,
  ErrorBanner,
  LoadingSpinner,
  Pagination,
} from '../../components/common/UI';
import { ProductCard } from '../../components/storefront/ProductCard';
import { QuickViewModal } from '../../components/storefront/QuickViewModal';

const PAGE_SIZE = 12;

export function ShopPage() {
  const { categorySlug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const meta = useOutletContext() || {};
  const categories = meta.categories || [];
  const collections = meta.collections || [];

  const [search, setSearch] = useState(searchParams.get('q') || '');
  const [selectedSubcategory, setSelectedSubcategory] = useState(searchParams.get('sub') || '');
  const [collectionSlug, setCollectionSlug] = useState(searchParams.get('collection') || '');
  const [productType, setProductType] = useState(searchParams.get('type') || '');
  const [dietaryTag, setDietaryTag] = useState('');
  const [occasionTag, setOccasionTag] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [sortBy, setSortBy] = useState(searchParams.get('sort') || 'recommended');
  const [page, setPage] = useState(1);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [quickViewProduct, setQuickViewProduct] = useState(null);

  useEffect(() => {
    setSearch(searchParams.get('q') || '');
  }, [searchParams]);

  const mainCategories = useMemo(() => categories.filter((c) => !c.parent_id), [categories]);
  const activeCategory = useMemo(
    () => categories.find((c) => c.slug === categorySlug),
    [categories, categorySlug]
  );
  const subcategories = useMemo(() => {
    if (!activeCategory) return [];
    const parentId = activeCategory.parent_id || activeCategory.id;
    return categories.filter((c) => c.parent_id === parentId);
  }, [categories, activeCategory]);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetchPublicProducts({
        search,
        categorySlug: categorySlug || '',
        subcategorySlug: selectedSubcategory,
        collectionSlug,
        productType,
        dietaryTag,
        occasionTag,
        minPrice,
        maxPrice,
        onlyAvailable,
        sortBy,
        page,
        pageSize: PAGE_SIZE,
      });
      setProducts(res.items);
      setTotal(res.total);
    } catch (err) {
      setError(err.message || 'Unable to load products.');
    } finally {
      setLoading(false);
    }
  }, [
    search,
    categorySlug,
    selectedSubcategory,
    collectionSlug,
    productType,
    dietaryTag,
    occasionTag,
    minPrice,
    maxPrice,
    onlyAvailable,
    sortBy,
    page,
  ]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const resetFilters = () => {
    setSearch('');
    setSelectedSubcategory('');
    setCollectionSlug('');
    setProductType('');
    setDietaryTag('');
    setOccasionTag('');
    setMinPrice('');
    setMaxPrice('');
    setOnlyAvailable(false);
    setSortBy('recommended');
    setPage(1);
    setSearchParams({});
  };

  const FiltersContent = (
    <div className="space-y-5 text-sm">
      {/* Categories */}
      <div>
        <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-brand-cocoa">
          Categories
        </h3>
        <div className="space-y-1">
          <Link
            to="/shop"
            onClick={() => {
              setSelectedSubcategory('');
              setPage(1);
            }}
            className={`block rounded-lg px-2.5 py-1.5 text-xs ${
              !categorySlug
                ? 'bg-pink-pale font-semibold text-brand-deep-rose'
                : 'text-brand-muted hover:bg-brand-ivory'
            }`}
          >
            All Products
          </Link>
          {mainCategories.map((c) => (
            <Link
              key={c.id}
              to={`/shop/${c.slug}`}
              onClick={() => {
                setSelectedSubcategory('');
                setPage(1);
              }}
              className={`block rounded-lg px-2.5 py-1.5 text-xs ${
                categorySlug === c.slug
                  ? 'bg-pink-pale font-semibold text-brand-deep-rose'
                  : 'text-brand-muted hover:bg-brand-ivory'
              }`}
            >
              {c.name}
            </Link>
          ))}
        </div>
      </div>

      {/* Subcategories */}
      {subcategories.length > 0 && (
        <div>
          <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-brand-cocoa">
            Subcategories
          </h3>
          <select
            value={selectedSubcategory}
            onChange={(e) => {
              setSelectedSubcategory(e.target.value);
              setPage(1);
            }}
            className="min-h-[40px] w-full rounded-lg border border-brand-border bg-white px-3 text-xs"
          >
            <option value="">All Subcategories</option>
            {subcategories.map((sc) => (
              <option key={sc.id} value={sc.slug}>
                {sc.name}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Collections */}
      {collections.length > 0 && (
        <div>
          <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-brand-cocoa">
            Collections
          </h3>
          <select
            value={collectionSlug}
            onChange={(e) => {
              setCollectionSlug(e.target.value);
              setPage(1);
            }}
            className="min-h-[40px] w-full rounded-lg border border-brand-border bg-white px-3 text-xs"
          >
            <option value="">All Collections</option>
            {collections.map((col) => (
              <option key={col.id} value={col.slug}>
                {col.name}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Product Type */}
      <div>
        <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-brand-cocoa">
          Order Type
        </h3>
        <select
          value={productType}
          onChange={(e) => {
            setProductType(e.target.value);
            setPage(1);
          }}
          className="min-h-[40px] w-full rounded-lg border border-brand-border bg-white px-3 text-xs"
        >
          <option value="">All Types</option>
          <option value="ready_made">Ready-Made</option>
          <option value="made_to_order">Made-to-Order</option>
          <option value="customizable">Customizable</option>
          <option value="quotation_required">Custom Quote</option>
        </select>
      </div>

      {/* Price Range */}
      <div>
        <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-brand-cocoa">
          Price Range (INR)
        </h3>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            min="0"
            placeholder="Min"
            value={minPrice}
            onChange={(e) => {
              setMinPrice(e.target.value);
              setPage(1);
            }}
            className="min-h-[40px] rounded-lg border border-brand-border bg-white px-2.5 text-xs"
          />
          <input
            type="number"
            min="0"
            placeholder="Max"
            value={maxPrice}
            onChange={(e) => {
              setMaxPrice(e.target.value);
              setPage(1);
            }}
            className="min-h-[40px] rounded-lg border border-brand-border bg-white px-2.5 text-xs"
          />
        </div>
      </div>

      {/* Dietary & Occasion Tags */}
      <div className="space-y-3">
        <div>
          <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-brand-cocoa">
            Dietary Tag
          </label>
          <input
            type="text"
            value={dietaryTag}
            onChange={(e) => {
              setDietaryTag(e.target.value);
              setPage(1);
            }}
            placeholder="e.g., Eggless"
            className="min-h-[40px] w-full rounded-lg border border-brand-border bg-white px-3 text-xs"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-brand-cocoa">
            Occasion Tag
          </label>
          <input
            type="text"
            value={occasionTag}
            onChange={(e) => {
              setOccasionTag(e.target.value);
              setPage(1);
            }}
            placeholder="e.g., Birthday"
            className="min-h-[40px] w-full rounded-lg border border-brand-border bg-white px-3 text-xs"
          />
        </div>
      </div>

      <label className="flex items-center gap-2 text-xs text-brand-ink">
        <input
          type="checkbox"
          checked={onlyAvailable}
          onChange={(e) => {
            setOnlyAvailable(e.target.checked);
            setPage(1);
          }}
        />
        <span>Available items only</span>
      </label>

      <Button variant="secondary" size="sm" onClick={resetFilters} className="w-full rounded-full">
        <RotateCcw className="h-3.5 w-3.5" />
        Reset Filters
      </Button>
    </div>
  );

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 lg:px-10 lg:py-12">
      {/* Breadcrumb & Header */}
      <nav aria-label="Breadcrumb" className="mb-4 text-xs text-brand-muted">
        <Link to="/" className="hover:text-brand-deep-rose">
          Home
        </Link>
        <span className="mx-2">/</span>
        <Link to="/shop" className="hover:text-brand-deep-rose">
          Shop
        </Link>
        {activeCategory && (
          <>
            <span className="mx-2">/</span>
            <span className="font-semibold text-brand-cocoa">{activeCategory.name}</span>
          </>
        )}
      </nav>

      <div className="mb-8 flex flex-col gap-4 border-b border-brand-border pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-4xl font-semibold text-brand-cocoa">
            {activeCategory?.name || 'Bakery & Patisserie Collection'}
          </h1>
          <p className="mt-1 text-sm text-brand-muted">
            {activeCategory?.description ||
              'Explore handmade cakes, mini desserts, brownies, cookies, macarons, and celebration hampers.'}
          </p>
        </div>
        <p className="text-xs font-medium text-brand-muted">{total} product(s) found</p>
      </div>

      {/* Top Search & Sort Bar */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-muted" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by name, flavor, description..."
            className="min-h-[44px] w-full rounded-full border border-brand-border bg-brand-warm-white pl-10 pr-4 text-sm outline-none focus:border-brand-rose"
          />
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setMobileFiltersOpen(true)}
            className="rounded-full lg:hidden"
          >
            <Filter className="h-4 w-4" />
            Filters
          </Button>
          <select
            aria-label="Sort products"
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value);
              setPage(1);
            }}
            className="min-h-[42px] rounded-full border border-brand-border bg-brand-warm-white px-4 text-xs font-medium text-brand-cocoa"
          >
            <option value="recommended">Recommended</option>
            <option value="newest">Newest Arrivals</option>
            <option value="bestselling">Bestselling</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      <ErrorBanner error={error} onRetry={loadProducts} />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Desktop Sidebar Filters */}
        <aside className="hidden rounded-2xl border border-brand-border bg-brand-warm-white p-5 lg:col-span-3 lg:block lg:self-start">
          {FiltersContent}
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-9">
          {loading ? (
            <LoadingSpinner label="Loading bakery catalogue..." />
          ) : products.length === 0 ? (
            <div className="rounded-2xl border border-brand-border bg-brand-warm-white p-8">
              <EmptyState
                icon={Package}
                title="No Matching Treats Found"
                description="Try clearing your search or adjusting filters, or request a custom cake design."
                action={
                  <div className="flex flex-wrap justify-center gap-3">
                    <Button variant="secondary" onClick={resetFilters} className="rounded-full">
                      Clear All Filters
                    </Button>
                    <Link to="/custom-enquiry">
                      <Button className="rounded-full">Request Custom Cake</Button>
                    </Link>
                  </div>
                }
              />
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {products.map((p) => (
                  <ProductCard key={p.id} product={p} onQuickView={setQuickViewProduct} />
                ))}
              </div>
              <Pagination page={page} pageSize={PAGE_SIZE} total={total} onPageChange={setPage} />
            </>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 flex justify-end lg:hidden" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-brand-ink/40"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="relative z-10 h-full w-80 max-w-[85vw] overflow-y-auto bg-brand-warm-white p-5 shadow-xl">
            <div className="mb-4 flex items-center justify-between border-b border-brand-border pb-3">
              <h2 className="font-display text-2xl font-semibold text-brand-cocoa">Filters</h2>
              <button
                type="button"
                aria-label="Close filters"
                onClick={() => setMobileFiltersOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-lg hover:bg-brand-ivory"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {FiltersContent}
          </div>
        </div>
      )}

      <QuickViewModal product={quickViewProduct} onClose={() => setQuickViewProduct(null)} />
    </div>
  );
}
