import React from 'react';
import { Link } from 'react-router-dom';
import { Eye, Heart, ShoppingBag, Sparkles, Star } from 'lucide-react';
import { useWishlist } from '../../context/WishlistContext';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import { formatCurrency } from '../../lib/formatters';

export function ProductCard({ product, onQuickView, ratingSummary }) {
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { addItem } = useCart();
  const toast = useToast();

  const imgs = product.product_images || [];
  const primaryImg = imgs.find((i) => i.is_primary)?.image_url || imgs[0]?.image_url || null;
  const secondaryImg = imgs.find((i) => !i.is_primary)?.image_url || null;
  const saved = isInWishlist(product.id);

  const selling = Number(product.selling_price || 0);
  const mrp = product.mrp_price !== null ? Number(product.mrp_price) : null;
  const hasDiscount = mrp && mrp > selling;
  const discountPct = hasDiscount ? Math.round(((mrp - selling) / mrp) * 100) : 0;

  const isQuoteOnly = product.product_type === 'quotation_required';
  const isCustomizable = product.product_type === 'customizable';
  const isMadeToOrder = product.product_type === 'made_to_order';

  const handleWishlist = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    const res = await toggleWishlist(product.id);
    toast.info(res.added ? `Saved "${product.name}" to wishlist.` : `Removed from wishlist.`);
  };

  const handleQuickAdd = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!product.is_available) return;
    await addItem({
      product_id: product.id,
      product_name: product.name,
      product_slug: product.slug,
      image_url: primaryImg,
      unit_price_display: selling,
      quantity: 1,
      option_value_ids: [],
      selected_options_snapshot: [],
      preparation_lead_time_hours: product.preparation_lead_time_hours ?? 24,
    });
    toast.success(`Added "${product.name}" to your bag.`);
  };

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-brand-border bg-brand-warm-white transition-all duration-200 hover:shadow-(--shadow-card-hover)">
      {/* 4:5 Portrait Image Frame per DESIGN.md */}
      <div className="relative aspect-4/5 w-full overflow-hidden bg-cream">
        <Link to={`/product/${product.slug}`} className="block h-full w-full">
          {primaryImg ? (
            <>
              <img
                src={primaryImg}
                alt={product.name}
                loading="lazy"
                className={`h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03] ${
                  secondaryImg ? 'group-hover:opacity-0' : ''
                }`}
              />
              {secondaryImg && (
                <img
                  src={secondaryImg}
                  alt={`${product.name} alternate view`}
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                />
              )}
            </>
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-pink-pale/50 p-6 text-center text-brand-cocoa">
              <Sparkles className="h-8 w-8 text-brand-deep-rose/70" />
              <span className="font-display text-lg font-medium">{product.name}</span>
            </div>
          )}
        </Link>

        {/* Top Left Genuine Status Badges */}
        <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap gap-1.5">
          {!product.is_available && (
            <span className="rounded-full bg-brand-ink/85 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-white">
              Unavailable
            </span>
          )}
          {product.is_bestseller && (
            <span className="rounded-full bg-pink-pale/95 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-brand-deep-rose">
              Bestseller
            </span>
          )}
          {product.is_seasonal && (
            <span className="rounded-full bg-cream/95 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-brand-cocoa">
              Seasonal
            </span>
          )}
          {hasDiscount && (
            <span className="rounded-full bg-brand-deep-rose px-2.5 py-1 text-[10px] font-semibold text-white">
              {discountPct}% Off
            </span>
          )}
        </div>

        {/* Top Right Wishlist & Quick View */}
        <div className="absolute right-3 top-3 flex flex-col gap-2">
          <button
            type="button"
            onClick={handleWishlist}
            aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
            className={`flex h-9 w-9 items-center justify-center rounded-full border border-brand-border bg-brand-warm-white/95 shadow-xs transition-colors ${
              saved ? 'text-brand-deep-rose' : 'text-brand-cocoa hover:text-brand-deep-rose'
            }`}
          >
            <Heart className={`h-4 w-4 ${saved ? 'fill-current' : ''}`} />
          </button>
          {onQuickView && (
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onQuickView(product);
              }}
              aria-label={`Quick view ${product.name}`}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-brand-border bg-brand-warm-white/95 text-brand-cocoa shadow-xs hover:text-brand-deep-rose"
            >
              <Eye className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2 text-[11px] font-medium uppercase tracking-wider text-brand-muted">
          <span className="truncate">{product.category?.name || 'Patisserie'}</span>
          {ratingSummary?.count > 0 && (
            <span className="inline-flex items-center gap-1 text-brand-cocoa">
              <Star className="h-3.5 w-3.5 fill-gold-muted text-gold-muted" />
              {ratingSummary.avg.toFixed(1)}
            </span>
          )}
        </div>

        <Link
          to={`/product/${product.slug}`}
          className="mt-1 font-display text-xl font-semibold leading-snug text-brand-ink hover:text-brand-deep-rose"
        >
          {product.name}
        </Link>

        {product.short_description && (
          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-brand-muted">
            {product.short_description}
          </p>
        )}

        <div className="mt-auto pt-4">
          <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
            <div className="flex items-baseline gap-2">
              <span className="text-base font-semibold text-brand-cocoa">
                {isQuoteOnly ? 'Custom Quote' : formatCurrency(selling)}
              </span>
              {!isQuoteOnly && hasDiscount && (
                <span className="text-xs text-brand-muted line-through">{formatCurrency(mrp)}</span>
              )}
            </div>
            {(isMadeToOrder || isCustomizable) && product.preparation_lead_time_hours > 0 && (
              <span className="text-[11px] text-brand-muted">
                {product.preparation_lead_time_hours}h prep
              </span>
            )}
          </div>

          {!product.is_available ? (
            <Link
              to={`/product/${product.slug}`}
              className="inline-flex min-h-[42px] w-full items-center justify-center rounded-full border border-brand-border bg-brand-ivory px-4 text-xs font-semibold text-brand-muted"
            >
              View Details
            </Link>
          ) : isQuoteOnly ? (
            <Link
              to="/custom-enquiry"
              className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-full border border-brand-deep-rose bg-transparent px-4 text-xs font-semibold text-brand-deep-rose transition-colors hover:bg-pink-pale"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Request Custom Quote
            </Link>
          ) : isCustomizable ? (
            <Link
              to={`/product/${product.slug}`}
              className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-full bg-brand-deep-rose px-4 text-xs font-semibold text-brand-warm-white transition-colors hover:bg-[#914E57]"
            >
              Customize &amp; Order
            </Link>
          ) : (
            <button
              type="button"
              onClick={handleQuickAdd}
              className="inline-flex min-h-[42px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-brand-deep-rose px-4 text-xs font-semibold text-brand-warm-white transition-colors hover:bg-[#914E57]"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              Add to Cart
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
