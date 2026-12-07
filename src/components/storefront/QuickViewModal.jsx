import React from 'react';
import { Link } from 'react-router-dom';
import { Clock, Heart, ShoppingBag, Sparkles } from 'lucide-react';
import { formatCurrency, titleCaseEnum } from '../../lib/formatters';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useToast } from '../../context/ToastContext';
import { Badge, Button, Modal } from '../common/UI';

export function QuickViewModal({ product, onClose }) {
  const { addItem } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const toast = useToast();

  if (!product) return null;

  const imgs = product.product_images || [];
  const primaryImg = imgs.find((i) => i.is_primary)?.image_url || imgs[0]?.image_url || null;
  const selling = Number(product.selling_price || 0);
  const mrp = product.mrp_price !== null ? Number(product.mrp_price) : null;
  const hasDiscount = mrp && mrp > selling;
  const saved = isInWishlist(product.id);

  const handleAdd = async () => {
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
    onClose();
  };

  return (
    <Modal open={Boolean(product)} onClose={onClose} title={product.name} maxWidth="max-w-2xl">
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <div className="aspect-4/5 overflow-hidden rounded-xl border border-brand-border bg-cream">
          {primaryImg ? (
            <img src={primaryImg} alt={product.name} className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full items-center justify-center bg-pink-pale/50 text-brand-deep-rose">
              <Sparkles className="h-10 w-10" />
            </div>
          )}
        </div>

        <div className="flex flex-col">
          <div className="flex flex-wrap gap-1.5">
            <Badge tone="blush">{product.category?.name || 'Patisserie'}</Badge>
            <Badge tone="neutral">{titleCaseEnum(product.product_type)}</Badge>
          </div>

          <div className="mt-4 flex items-baseline gap-2.5">
            <span className="text-2xl font-semibold text-brand-cocoa">
              {product.product_type === 'quotation_required'
                ? 'Custom Quote'
                : formatCurrency(selling)}
            </span>
            {hasDiscount && (
              <span className="text-sm text-brand-muted line-through">{formatCurrency(mrp)}</span>
            )}
          </div>

          {product.short_description && (
            <p className="mt-3 text-sm leading-relaxed text-brand-muted">
              {product.short_description}
            </p>
          )}

          <div className="mt-4 space-y-1.5 rounded-xl border border-brand-border bg-brand-ivory/60 p-3 text-xs text-brand-cocoa">
            <p className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-brand-deep-rose" />
              Preparation lead time: {product.preparation_lead_time_hours ?? 24} hours
            </p>
            {product.allergens && <p>Allergens: {product.allergens}</p>}
          </div>

          <div className="mt-auto space-y-2.5 pt-6">
            {product.is_available &&
              product.product_type !== 'quotation_required' &&
              product.product_type !== 'customizable' && (
                <Button onClick={handleAdd} className="w-full rounded-full">
                  <ShoppingBag className="h-4 w-4" />
                  Add to Cart
                </Button>
              )}

            <div className="flex gap-2">
              <Link to={`/product/${product.slug}`} onClick={onClose} className="flex-1">
                <Button variant="secondary" className="w-full rounded-full">
                  View Full Details
                </Button>
              </Link>
              <Button
                variant="soft"
                aria-label="Toggle wishlist"
                onClick={() => toggleWishlist(product.id)}
                className="rounded-full px-3"
              >
                <Heart className={`h-4 w-4 ${saved ? 'fill-current' : ''}`} />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
}
