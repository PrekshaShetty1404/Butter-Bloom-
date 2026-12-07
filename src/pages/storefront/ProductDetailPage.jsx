import React, { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Check,
  Clock,
  Heart,
  Maximize2,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import {
  fetchPublicProductBySlug,
  submitProductReview,
} from '../../services/storefrontService';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { formatCurrency, formatDate, titleCaseEnum } from '../../lib/formatters';
import {
  Badge,
  Button,
  ErrorBanner,
  LoadingSpinner,
} from '../../components/common/UI';
import { FormField, TextArea, TextInput } from '../../components/forms/FormControls';
import { ProductCard } from '../../components/storefront/ProductCard';

export function ProductDetailPage() {
  const { slug } = useParams();
  const { user } = useAuth();
  const { addItem } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const toast = useToast();

  const [data, setData] = useState({ product: null, related: [], reviews: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const [selectedVariantId, setSelectedVariantId] = useState('');
  const [selectedOptions, setSelectedOptions] = useState({});
  const [quantity, setQuantity] = useState(1);
  const [personalizedMessage, setPersonalizedMessage] = useState('');
  const [specialInstructions, setSpecialInstructions] = useState('');

  // Review state
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const loadProduct = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetchPublicProductBySlug(slug);
      setData(res);
      setActiveImageIdx(0);
      const defaultVar =
        res.product.product_variants?.find((v) => v.is_default) ||
        res.product.product_variants?.[0];
      setSelectedVariantId(defaultVar?.id || '');
      setSelectedOptions({});
    } catch (err) {
      setError(err.message || 'Product not found or currently unavailable.');
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    loadProduct();
  }, [loadProduct]);

  if (loading) return <LoadingSpinner label="Loading dessert details..." />;
  if (error || !data.product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-14">
        <ErrorBanner error={error || 'Product unavailable.'} />
        <Link to="/shop">
          <Button variant="secondary" className="rounded-full">
            Back to Shop
          </Button>
        </Link>
      </div>
    );
  }

  const product = data.product;
  const images = product.product_images || [];
  const currentImg = images[activeImageIdx]?.image_url || null;
  const variants = product.product_variants || [];
  const assignments = product.product_option_assignments || [];
  const activeVariant = variants.find((v) => v.id === selectedVariantId);

  // Compute indicative display price (revalidated authoritatively on server at cart/checkout)
  const baseUnit =
    activeVariant?.selling_price !== null && activeVariant?.selling_price !== undefined
      ? Number(activeVariant.selling_price)
      : Number(product.selling_price || 0);
  const variantCharge = Number(activeVariant?.additional_charge || 0);

  let optionsCharge = 0;
  let requiresQuoteSelection = product.product_type === 'quotation_required';
  const selectedOptionValues = [];

  for (const assign of assignments) {
    const opt = assign.option;
    if (!opt) continue;
    const chosenId = selectedOptions[opt.id];
    const val = (opt.values || []).find((v) => v.id === chosenId);
    if (val) {
      optionsCharge += Number(val.additional_charge || 0);
      if (val.requires_quote) requiresQuoteSelection = true;
      selectedOptionValues.push({
        option_id: opt.id,
        option_name: opt.name,
        option_value_id: val.id,
        label: val.label,
        additional_charge: Number(val.additional_charge || 0),
      });
    }
  }

  const unitTotal = baseUnit + variantCharge + optionsCharge;
  const mrp = product.mrp_price !== null ? Number(product.mrp_price) : null;
  const hasDiscount = mrp && mrp > Number(product.selling_price);
  const discountPct = hasDiscount
    ? Math.round(((mrp - Number(product.selling_price)) / mrp) * 100)
    : 0;

  const avgRating =
    data.reviews.length > 0
      ? data.reviews.reduce((s, r) => s + r.rating, 0) / data.reviews.length
      : 0;

  const saved = isInWishlist(product.id);

  const handleAddToCart = async () => {
    for (const assign of assignments) {
      if (assign.is_required && assign.option && !selectedOptions[assign.option.id]) {
        toast.error(`Please select ${assign.option.name}.`);
        return;
      }
    }
    await addItem({
      product_id: product.id,
      variant_id: activeVariant?.id || null,
      product_name: activeVariant
        ? `${product.name} (${activeVariant.variant_label})`
        : product.name,
      product_slug: product.slug,
      image_url: currentImg,
      unit_price_display: unitTotal,
      quantity,
      option_value_ids: selectedOptionValues.map((o) => o.option_value_id),
      selected_options_snapshot: selectedOptionValues,
      personalized_message: personalizedMessage.trim(),
      special_instructions: specialInstructions.trim(),
      preparation_lead_time_hours: product.preparation_lead_time_hours ?? 24,
    });
    toast.success(`Added "${product.name}" to your bag.`);
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    setSubmittingReview(true);
    try {
      await submitProductReview({
        productId: product.id,
        rating: reviewRating,
        title: reviewTitle,
        comment: reviewComment,
      });
      toast.success('Thank you! Your review has been saved.');
      setReviewTitle('');
      setReviewComment('');
      await loadProduct();
    } catch (err) {
      toast.error(err.message || 'Unable to submit review.');
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 lg:px-10 lg:py-12">
      <nav aria-label="Breadcrumb" className="mb-6 text-xs text-brand-muted">
        <Link to="/" className="hover:text-brand-deep-rose">
          Home
        </Link>
        <span className="mx-2">/</span>
        <Link to="/shop" className="hover:text-brand-deep-rose">
          Shop
        </Link>
        {product.category && (
          <>
            <span className="mx-2">/</span>
            <Link to={`/shop/${product.category.slug}`} className="hover:text-brand-deep-rose">
              {product.category.name}
            </Link>
          </>
        )}
        <span className="mx-2">/</span>
        <span className="font-semibold text-brand-cocoa">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Left: Product Image Gallery */}
        <div className="space-y-4 lg:col-span-6">
          <div className="relative aspect-4/5 overflow-hidden rounded-2xl border border-brand-border bg-brand-warm-white">
            {currentImg ? (
              <>
                <img
                  src={currentImg}
                  alt={images[activeImageIdx]?.alt_text || product.name}
                  className="h-full w-full object-cover"
                />
                <button
                  type="button"
                  aria-label="View full screen image"
                  onClick={() => setLightboxOpen(true)}
                  className="absolute bottom-3 right-3 flex h-10 w-10 items-center justify-center rounded-full border border-brand-border bg-brand-warm-white/95 text-brand-cocoa shadow-sm hover:text-brand-deep-rose"
                >
                  <Maximize2 className="h-4 w-4" />
                </button>
              </>
            ) : (
              <div className="flex h-full items-center justify-center bg-pink-pale/40 text-brand-deep-rose">
                <Sparkles className="h-12 w-12" />
              </div>
            )}
          </div>

          {images.length > 1 && (
            <div className="grid grid-cols-5 gap-2.5">
              {images.map((img, idx) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setActiveImageIdx(idx)}
                  className={`aspect-square overflow-hidden rounded-xl border-2 transition-all ${
                    idx === activeImageIdx
                      ? 'border-brand-deep-rose'
                      : 'border-brand-border opacity-75 hover:opacity-100'
                  }`}
                >
                  <img
                    src={img.image_url}
                    alt={img.alt_text || `${product.name} ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Product Info & Bakery Options */}
        <div className="space-y-6 lg:col-span-6">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              {product.category && <Badge tone="blush">{product.category.name}</Badge>}
              <Badge tone="neutral">{titleCaseEnum(product.product_type)}</Badge>
              {product.sku && (
                <span className="text-xs text-brand-muted">SKU: {product.sku}</span>
              )}
            </div>

            <h1 className="mt-2 font-display text-4xl font-semibold text-brand-cocoa">
              {product.name}
            </h1>

            {data.reviews.length > 0 && (
              <div className="mt-2 flex items-center gap-2 text-xs text-brand-cocoa">
                <div className="flex items-center gap-0.5 text-gold-muted">
                  <Star className="h-4 w-4 fill-current" />
                </div>
                <span className="font-semibold">{avgRating.toFixed(1)}</span>
                <span className="text-brand-muted">({data.reviews.length} reviews)</span>
              </div>
            )}

            <div className="mt-4 flex flex-wrap items-baseline gap-3">
              <span className="text-3xl font-semibold text-brand-cocoa">
                {requiresQuoteSelection ? 'Custom Quote' : formatCurrency(unitTotal)}
              </span>
              {!requiresQuoteSelection && hasDiscount && (
                <>
                  <span className="text-base text-brand-muted line-through">
                    {formatCurrency(mrp)}
                  </span>
                  <Badge tone="success">Save {discountPct}%</Badge>
                </>
              )}
            </div>
            <p className="mt-1 text-xs text-brand-muted">
              Final pricing, applicable discounts, and taxes (if enabled) are verified server-side at checkout.
            </p>
          </div>

          {product.short_description && (
            <p className="text-sm leading-relaxed text-brand-ink">{product.short_description}</p>
          )}

          {/* Standalone Variants */}
          {variants.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-brand-cocoa">
                Select Size / Variant
              </p>
              <div className="flex flex-wrap gap-2">
                {variants.map((v) => {
                  const selected = selectedVariantId === v.id;
                  const outOfStock = v.track_stock && v.stock_quantity <= 0;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      disabled={outOfStock}
                      onClick={() => setSelectedVariantId(v.id)}
                      className={`min-h-[42px] rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
                        selected
                          ? 'border-brand-deep-rose bg-pink-pale text-brand-deep-rose'
                          : 'border-brand-border bg-white text-brand-ink hover:border-brand-rose'
                      } disabled:cursor-not-allowed disabled:opacity-45`}
                    >
                      {v.variant_label}
                      {v.selling_price !== null
                        ? ` · ${formatCurrency(v.selling_price)}`
                        : Number(v.additional_charge) > 0
                          ? ` (+${formatCurrency(v.additional_charge)})`
                          : ''}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Dynamic Admin-Configured Customization Options */}
          {assignments.map((assign) => {
            const opt = assign.option;
            if (!opt || !opt.values?.length) return null;
            return (
              <div key={assign.id} className="space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-brand-cocoa">
                  {opt.name} {assign.is_required && <span className="text-error">*</span>}
                </p>
                <div className="flex flex-wrap gap-2">
                  {opt.values.map((val) => {
                    const selected = selectedOptions[opt.id] === val.id;
                    return (
                      <button
                        key={val.id}
                        type="button"
                        onClick={() =>
                          setSelectedOptions((prev) => ({
                            ...prev,
                            [opt.id]: selected && !assign.is_required ? '' : val.id,
                          }))
                        }
                        className={`inline-flex min-h-[40px] items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-medium transition-colors ${
                          selected
                            ? 'border-brand-deep-rose bg-pink-pale text-brand-deep-rose font-semibold'
                            : 'border-brand-border bg-white text-brand-ink hover:border-brand-rose'
                        }`}
                      >
                        {val.swatch_hex && (
                          <span
                            className="inline-block h-3.5 w-3.5 rounded-full border border-brand-border"
                            style={{ backgroundColor: val.swatch_hex }}
                          />
                        )}
                        <span>{val.label}</span>
                        {Number(val.additional_charge) > 0 && (
                          <span className="text-[11px] opacity-80">
                            +{formatCurrency(val.additional_charge)}
                          </span>
                        )}
                        {val.requires_quote && <span className="text-[10px] text-warning">(Quote)</span>}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}

          {/* Personalization / Instructions (for cakes & customizable products) */}
          {product.product_type !== 'ready_made' && (
            <div className="space-y-3 rounded-2xl border border-brand-border bg-brand-warm-white p-4">
              <FormField label="Cake / Gift Message (Optional)">
                <TextInput
                  value={personalizedMessage}
                  onChange={(e) => setPersonalizedMessage(e.target.value)}
                  placeholder="e.g., Happy Birthday Aarav!"
                  maxLength={120}
                />
              </FormField>
              <FormField label="Special / Dietary Instructions (Optional)">
                <TextArea
                  rows={2}
                  value={specialInstructions}
                  onChange={(e) => setSpecialInstructions(e.target.value)}
                  placeholder="Share color notes or preparation requests..."
                />
              </FormField>
            </div>
          )}

          {/* Quantity & Actions */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            {!requiresQuoteSelection && product.is_available && (
              <>
                <div className="inline-flex min-h-[46px] items-center rounded-full border border-brand-border bg-white px-2">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-brand-ivory"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="w-8 text-center text-sm font-semibold">{quantity}</span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    onClick={() => setQuantity((q) => q + 1)}
                    className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-brand-ivory"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>

                <Button size="lg" onClick={handleAddToCart} className="flex-1 rounded-full">
                  <ShoppingBag className="h-4 w-4" />
                  Add to Bag · {formatCurrency(unitTotal * quantity)}
                </Button>
              </>
            )}

            {requiresQuoteSelection && (
              <Link to="/custom-enquiry" className="flex-1">
                <Button size="lg" className="w-full rounded-full">
                  <Sparkles className="h-4 w-4" />
                  Request Custom Quote
                </Button>
              </Link>
            )}

            {!product.is_available && (
              <Button disabled size="lg" className="flex-1 rounded-full">
                Currently Unavailable
              </Button>
            )}

            <Button
              variant="secondary"
              size="lg"
              aria-label="Save to wishlist"
              onClick={() => toggleWishlist(product.id)}
              className="rounded-full px-4"
            >
              <Heart className={`h-4 w-4 ${saved ? 'fill-brand-deep-rose text-brand-deep-rose' : ''}`} />
            </Button>
          </div>

          {/* Lead Time, Ingredients & Allergens */}
          <div className="space-y-3 rounded-2xl border border-brand-border bg-brand-warm-white p-5 text-xs">
            <div className="flex items-center gap-2 font-medium text-brand-cocoa">
              <Clock className="h-4 w-4 text-brand-deep-rose" />
              <span>
                Preparation lead time: {product.preparation_lead_time_hours ?? 24} hours advance notice
              </span>
            </div>
            <div className="flex items-center gap-2 text-brand-muted">
              <Check className="h-4 w-4 text-success" />
              <span>Available for scheduled Udupi delivery &amp; bakery pickup</span>
            </div>
            {product.description && (
              <div className="border-t border-brand-border pt-3">
                <p className="font-semibold text-brand-cocoa">Description</p>
                <p className="mt-1 whitespace-pre-line leading-relaxed text-brand-muted">
                  {product.description}
                </p>
              </div>
            )}
            {product.ingredients && (
              <div className="border-t border-brand-border pt-3">
                <p className="font-semibold text-brand-cocoa">Ingredients</p>
                <p className="mt-1 text-brand-muted">{product.ingredients}</p>
              </div>
            )}
            {product.allergens && (
              <div className="border-t border-brand-border pt-3">
                <p className="font-semibold text-brand-cocoa">Allergen Information</p>
                <p className="mt-1 text-brand-muted">{product.allergens}</p>
              </div>
            )}
            {(product.dietary_tags?.length > 0 || product.occasion_tags?.length > 0) && (
              <div className="flex flex-wrap gap-1.5 border-t border-brand-border pt-3">
                {product.dietary_tags?.map((t) => (
                  <Badge key={t} tone="success">
                    {t}
                  </Badge>
                ))}
                {product.occasion_tags?.map((t) => (
                  <Badge key={t} tone="blush">
                    {t}
                  </Badge>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Customer Reviews Section */}
      <section className="mt-14 border-t border-brand-border pt-12">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-4">
            <h2 className="font-display text-3xl font-semibold text-brand-cocoa">
              Customer Reviews ({data.reviews.length})
            </h2>
            {data.reviews.length === 0 ? (
              <p className="rounded-2xl border border-brand-border bg-brand-warm-white p-6 text-sm text-brand-muted">
                No reviews yet for this product. Be the first verified customer to share your experience!
              </p>
            ) : (
              <div className="space-y-3">
                {data.reviews.map((rev) => (
                  <div key={rev.id} className="rounded-2xl border border-brand-border bg-brand-warm-white p-5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1 text-gold-muted">
                        {Array.from({ length: rev.rating }).map((_, i) => (
                          <Star key={i} className="h-4 w-4 fill-current" />
                        ))}
                      </div>
                      <span className="text-xs text-brand-muted">{formatDate(rev.created_at)}</span>
                    </div>
                    {rev.title && (
                      <p className="mt-2 font-semibold text-brand-cocoa">{rev.title}</p>
                    )}
                    <p className="mt-1 text-sm text-brand-muted">{rev.comment}</p>
                    <div className="mt-2 flex items-center gap-2 text-xs">
                      <span className="font-semibold text-brand-ink">{rev.reviewer_name}</span>
                      {rev.is_verified_purchase && <Badge tone="success">Verified Purchase</Badge>}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-brand-border bg-brand-warm-white p-6">
              <h3 className="font-display text-2xl font-semibold text-brand-cocoa">
                Write a Review
              </h3>
              {!user ? (
                <div className="mt-3 space-y-3 text-sm text-brand-muted">
                  <p>Sign in to your customer account to rate and review this treat.</p>
                  <Link to="/customer/login">
                    <Button variant="secondary" className="rounded-full">
                      Sign In to Review
                    </Button>
                  </Link>
                </div>
              ) : (
                <form onSubmit={handleSubmitReview} className="mt-4 space-y-3">
                  <FormField label="Rating">
                    <div className="flex gap-1.5">
                      {[1, 2, 3, 4, 5].map((num) => (
                        <button
                          key={num}
                          type="button"
                          onClick={() => setReviewRating(num)}
                          className="p-1"
                        >
                          <Star
                            className={`h-6 w-6 ${
                              num <= reviewRating
                                ? 'fill-gold-muted text-gold-muted'
                                : 'text-brand-border'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </FormField>
                  <FormField label="Title (Optional)">
                    <TextInput
                      value={reviewTitle}
                      onChange={(e) => setReviewTitle(e.target.value)}
                      placeholder="Short summary"
                    />
                  </FormField>
                  <FormField label="Your Review" required>
                    <TextArea
                      rows={3}
                      required
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      placeholder="Share your thoughts on taste, freshness, and presentation..."
                    />
                  </FormField>
                  <Button type="submit" loading={submittingReview} className="w-full rounded-full">
                    Submit Review
                  </Button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Related Products */}
      {data.related.length > 0 && (
        <section className="mt-14 border-t border-brand-border pt-12">
          <h2 className="mb-6 font-display text-3xl font-semibold text-brand-cocoa">
            You May Also Enjoy
          </h2>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {data.related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Fullscreen Lightbox */}
      {lightboxOpen && currentImg && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-brand-ink/85 p-4"
          onClick={() => setLightboxOpen(false)}
        >
          <button
            type="button"
            aria-label="Close fullscreen view"
            onClick={() => setLightboxOpen(false)}
            className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full bg-white text-brand-ink"
          >
            <X className="h-5 w-5" />
          </button>
          <img
            src={currentImg}
            alt={product.name}
            className="max-h-[90vh] max-w-full rounded-xl object-contain"
          />
        </div>
      )}
    </div>
  );
}
