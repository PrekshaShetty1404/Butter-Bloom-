import React, { useEffect, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { ArrowRight, Cake, CheckCircle2, HeartHandshake, Sparkles, Star } from 'lucide-react';
import {
  fetchPublicProducts,
  subscribeNewsletter,
} from '../../services/storefrontService';
import { useToast } from '../../context/ToastContext';
import { Button, LoadingSpinner } from '../../components/common/UI';
import { ProductCard } from '../../components/storefront/ProductCard';
import { QuickViewModal } from '../../components/storefront/QuickViewModal';
import logoImg from '../../assets/butter-and-bloom-logo.png';

export function HomePage() {
  const meta = useOutletContext() || {};
  const toast = useToast();

  const [featured, setFeatured] = useState([]);
  const [bestsellers, setBestsellers] = useState([]);
  const [newArrivals, setNewArrivals] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [quickViewProduct, setQuickViewProduct] = useState(null);

  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterConsent, setNewsletterConsent] = useState(true);
  const [subscribing, setSubscribing] = useState(false);
  const [subscribed, setSubscribed] = useState(false);

  useEffect(() => {
    let active = true;
    const loadHomeProducts = async () => {
      setLoadingProducts(true);
      try {
        const [featRes, bestRes, newRes] = await Promise.all([
          fetchPublicProducts({ onlyFeatured: true, pageSize: 4 }),
          fetchPublicProducts({ onlyBestseller: true, pageSize: 4 }),
          fetchPublicProducts({ sortBy: 'newest', pageSize: 4 }),
        ]);
        if (active) {
          setFeatured(featRes.items);
          setBestsellers(bestRes.items);
          setNewArrivals(newRes.items);
        }
      } catch (err) {
        console.warn('Homepage product fetch error:', err.message);
      } finally {
        if (active) setLoadingProducts(false);
      }
    };
    loadHomeProducts();
    return () => {
      active = false;
    };
  }, []);

  const categories = (meta.categories || []).filter((c) => !c.parent_id);
  const contentBlocks = meta.contentBlocks || [];
  const heroBlock = contentBlocks.find((b) => b.section_type === 'hero_banner');
  const storyBlock = contentBlocks.find(
    (b) => b.section_type === 'brand_story' || b.section_type === 'about_us'
  );
  const promoBlock =
    meta.promotions?.[0] ||
    contentBlocks.find((b) => b.section_type === 'promotional_section' || b.section_type === 'seasonal_content');
  const testimonials = meta.testimonials || [];

  const handleNewsletter = async (e) => {
    e.preventDefault();
    if (!newsletterConsent) {
      toast.error('Please accept email updates consent first.');
      return;
    }
    setSubscribing(true);
    try {
      await subscribeNewsletter(newsletterEmail);
      setSubscribed(true);
      setNewsletterEmail('');
      toast.success('Thank you for subscribing to Butter & Bloom updates!');
    } catch (err) {
      toast.error(err.message || 'Unable to subscribe right now.');
    } finally {
      setSubscribing(false);
    }
  };

  return (
    <div>
      {/* C. Hero Banner (DESIGN.md Section 5.1) */}
      <section
        className="relative overflow-hidden border-b border-brand-border"
        style={{
          background: 'linear-gradient(110deg, #F5E4E3 0%, #E8C8C9 52%, #E7D4CF 100%)',
        }}
      >
        <div className="mx-auto grid max-w-[1280px] grid-cols-1 items-center gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-12 lg:px-10 lg:py-20">
          <div className="space-y-5 text-center lg:col-span-7 lg:text-left">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-deep-rose/25 bg-brand-warm-white/90 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-deep-rose">
              <Sparkles className="h-3.5 w-3.5" />
              Artisan Patisserie · Udupi
            </span>

            <h1 className="font-display text-4xl font-semibold leading-[1.12] text-brand-ink sm:text-5xl lg:text-[62px]">
              {heroBlock?.title || 'A little sweetness, made by hand.'}
            </h1>

            <p className="mx-auto max-w-xl text-sm leading-relaxed text-brand-cocoa sm:text-base lg:mx-0">
              {heroBlock?.description ||
                'Handcrafted celebration cakes, bespoke birthday designs, cupcakes, brownies, cookies, and macarons baked fresh in Udupi for life’s sweetest moments.'}
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2 lg:justify-start">
              <Link to={heroBlock?.cta_destination || '/shop'}>
                <Button size="lg" className="rounded-full px-7">
                  {heroBlock?.cta_label || 'Shop Now'}
                </Button>
              </Link>
              <Link to="/custom-cakes">
                <Button variant="secondary" size="lg" className="rounded-full px-7">
                  Custom Cake Builder
                </Button>
              </Link>
            </div>
          </div>

          <div className="flex justify-center lg:col-span-5">
            <div className="relative overflow-hidden rounded-3xl border border-brand-warm-white/80 bg-brand-warm-white/95 p-6 shadow-(--shadow-overlay) sm:p-8">
              <img
                src={heroBlock?.image_url || meta.brand?.logo_url || logoImg}
                alt="Butter & Bloom Signature Cakes"
                className="mx-auto max-h-80 w-auto object-contain"
              />
            </div>
          </div>
        </div>
      </section>

      {/* D. Shop by Category (Dynamic from Supabase) */}
      <section className="mx-auto max-w-[1280px] px-4 py-14 sm:px-6 lg:px-10 lg:py-18">
        <div className="mb-10 text-center">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-brand-deep-rose">
            Signature Offerings
          </p>
          <h2 className="mt-1 font-display text-3xl font-semibold text-brand-cocoa sm:text-4xl">
            Shop by Category
          </h2>
          <p className="mx-auto mt-2 max-w-lg text-sm text-brand-muted">
            Explore our handcrafted collections prepared to order or ready for celebration.
          </p>
        </div>

        {categories.length === 0 ? (
          <p className="text-center text-sm text-brand-muted">Categories will appear here once active.</p>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                to={`/shop/${cat.slug}`}
                className="group flex flex-col overflow-hidden rounded-2xl border border-brand-border bg-brand-warm-white transition-all hover:-translate-y-0.5 hover:shadow-(--shadow-card-hover)"
              >
                <div className="aspect-16/10 w-full overflow-hidden bg-pink-pale/55">
                  {cat.image_url ? (
                    <img
                      src={cat.image_url}
                      alt={cat.name}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-brand-deep-rose/70">
                      <Cake className="h-10 w-10" />
                    </div>
                  )}
                </div>
                <div className="flex items-center justify-between gap-3 p-5">
                  <div>
                    <h3 className="font-display text-2xl font-semibold text-brand-cocoa group-hover:text-brand-deep-rose">
                      {cat.name}
                    </h3>
                    {cat.description && (
                      <p className="mt-1 line-clamp-1 text-xs text-brand-muted">{cat.description}</p>
                    )}
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-brand-deep-rose transition-transform group-hover:translate-x-1" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* E, F & H. Featured / Bestsellers / New Arrivals (Dynamic Live Products) */}
      <section className="border-y border-brand-border bg-brand-warm-white py-14 lg:py-18">
        <div className="mx-auto max-w-[1280px] space-y-14 px-4 sm:px-6 lg:px-10">
          {loadingProducts ? (
            <LoadingSpinner label="Loading freshly curated treats..." />
          ) : (
            <>
              {/* Featured Products */}
              {featured.length > 0 && (
                <div>
                  <div className="mb-7 flex flex-wrap items-end justify-between gap-3">
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-brand-deep-rose">
                        Curated Selection
                      </p>
                      <h2 className="mt-1 font-display text-3xl font-semibold text-brand-cocoa sm:text-4xl">
                        Featured Treats
                      </h2>
                    </div>
                    <Link
                      to="/shop"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-deep-rose hover:underline"
                    >
                      Explore All <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                    {featured.map((p) => (
                      <ProductCard key={p.id} product={p} onQuickView={setQuickViewProduct} />
                    ))}
                  </div>
                </div>
              )}

              {/* Bestsellers */}
              {bestsellers.length > 0 && (
                <div>
                  <div className="mb-7 flex flex-wrap items-end justify-between gap-3">
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-brand-deep-rose">
                        Customer Favorites
                      </p>
                      <h2 className="mt-1 font-display text-3xl font-semibold text-brand-cocoa sm:text-4xl">
                        Bestsellers
                      </h2>
                    </div>
                    <Link
                      to="/shop?sort=bestselling"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-deep-rose hover:underline"
                    >
                      View Bestsellers <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                    {bestsellers.map((p) => (
                      <ProductCard key={p.id} product={p} onQuickView={setQuickViewProduct} />
                    ))}
                  </div>
                </div>
              )}

              {/* New Arrivals (always shown when active products exist) */}
              <div>
                <div className="mb-7 flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-brand-deep-rose">
                      Fresh From The Kitchen
                    </p>
                    <h2 className="mt-1 font-display text-3xl font-semibold text-brand-cocoa sm:text-4xl">
                      New Arrivals
                    </h2>
                  </div>
                  <Link
                    to="/shop?sort=newest"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-deep-rose hover:underline"
                  >
                    Shop All Products <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>

                {newArrivals.length === 0 ? (
                  <div className="rounded-2xl border border-brand-border bg-brand-ivory/60 p-10 text-center">
                    <Cake className="mx-auto mb-3 h-9 w-9 text-brand-deep-rose" />
                    <h3 className="font-display text-2xl font-semibold text-brand-cocoa">
                      Menu Coming Soon
                    </h3>
                    <p className="mx-auto mt-1 max-w-md text-sm text-brand-muted">
                      Active products published in the Admin Panel will appear here automatically. You can also submit a custom cake enquiry anytime.
                    </p>
                    <Link to="/custom-enquiry" className="mt-5 inline-block">
                      <Button className="rounded-full">Request a Custom Cake</Button>
                    </Link>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                    {newArrivals.map((p) => (
                      <ProductCard key={p.id} product={p} onQuickView={setQuickViewProduct} />
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </section>

      {/* G. Promotional / Custom Cake Highlight Band (DESIGN.md Section 5.1) */}
      <section
        className="border-b border-brand-border py-14 lg:py-18"
        style={{ background: 'linear-gradient(110deg, #D6A2A2 0%, #E8C8C9 100%)' }}
      >
        <div className="mx-auto grid max-w-[1280px] grid-cols-1 items-center gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:px-10">
          <div className="space-y-4 lg:col-span-7">
            <span className="inline-block rounded-full bg-brand-warm-white/90 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-brand-deep-rose">
              {promoBlock?.badge_text || 'Bespoke Celebrations'}
            </span>
            <h2 className="font-display text-3xl font-semibold text-brand-ink sm:text-5xl">
              {promoBlock?.title || 'Design a Custom Cake for Your Celebration'}
            </h2>
            <p className="max-w-xl text-sm leading-relaxed text-brand-cocoa sm:text-base">
              {promoBlock?.description ||
                'Choose your preferred size, flavor, filling, frosting, and celebration message—or share reference photos for a bespoke bakery quotation.'}
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link to={promoBlock?.cta_destination || '/custom-cakes'}>
                <Button size="lg" className="rounded-full px-7">
                  {promoBlock?.cta_label || 'Open Custom Cake Builder'}
                </Button>
              </Link>
              <Link to="/custom-enquiry">
                <Button variant="secondary" size="lg" className="rounded-full px-7">
                  Request a Custom Quote
                </Button>
              </Link>
            </div>
          </div>

          <div className="rounded-2xl border border-brand-warm-white/80 bg-brand-warm-white/95 p-6 lg:col-span-5">
            <h3 className="font-display text-2xl font-semibold text-brand-cocoa">
              How Custom Orders Work
            </h3>
            <ul className="mt-4 space-y-3 text-xs leading-relaxed text-brand-muted">
              <li className="flex gap-2.5">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-pink-pale font-bold text-brand-deep-rose">
                  1
                </span>
                <span>Configure available flavors &amp; sizes for an indicative estimate, or submit complex inspiration images for a custom quote.</span>
              </li>
              <li className="flex gap-2.5">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-pink-pale font-bold text-brand-deep-rose">
                  2
                </span>
                <span>Select your preferred Udupi delivery locality or bakery pickup slot in advance.</span>
              </li>
              <li className="flex gap-2.5">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-pink-pale font-bold text-brand-deep-rose">
                  3
                </span>
                <span>Receive bakery confirmation and real-time status updates until celebration day.</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* I. Brand Story & Handmade Promise */}
      <section className="mx-auto max-w-[1280px] px-4 py-14 sm:px-6 lg:px-10 lg:py-18">
        <div className="grid grid-cols-1 items-center gap-10 rounded-3xl border border-brand-border bg-brand-warm-white p-6 sm:p-10 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-4">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-brand-deep-rose">
              Our Craftsmanship
            </p>
            <h2 className="font-display text-3xl font-semibold text-brand-cocoa sm:text-4xl">
              {storyBlock?.title || 'Thoughtfully Baked in Small Batches'}
            </h2>
            <p className="text-sm leading-relaxed text-brand-muted sm:text-base">
              {storyBlock?.body_content ||
                storyBlock?.description ||
                meta.brand?.brand_description ||
                'Every Butter & Bloom cake and pastry is crafted fresh to order using carefully selected ingredients, balanced sweetness, and refined patisserie finishing—never mass-produced.'}
            </p>
            <Link to="/about" className="inline-block pt-1">
              <Button variant="secondary" className="rounded-full">
                Read Our Story
              </Button>
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-4 lg:col-span-5">
            <div className="rounded-2xl border border-brand-border bg-brand-ivory/60 p-4">
              <HeartHandshake className="mb-2 h-6 w-6 text-brand-deep-rose" />
              <p className="font-display text-lg font-semibold text-brand-cocoa">Made to Order</p>
              <p className="mt-1 text-xs text-brand-muted">Baked fresh for your scheduled date &amp; time slot.</p>
            </div>
            <div className="rounded-2xl border border-brand-border bg-brand-ivory/60 p-4">
              <Sparkles className="mb-2 h-6 w-6 text-brand-deep-rose" />
              <p className="font-display text-lg font-semibold text-brand-cocoa">Bespoke Design</p>
              <p className="mt-1 text-xs text-brand-muted">Personalized colors, flavors &amp; custom quotes.</p>
            </div>
          </div>
        </div>
      </section>

      {/* J. Genuine Customer Testimonials (No fabricated reviews) */}
      {testimonials.length > 0 && (
        <section className="border-t border-brand-border bg-brand-warm-white py-14 lg:py-18">
          <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-10">
            <div className="mb-10 text-center">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-brand-deep-rose">
                Verified Feedback
              </p>
              <h2 className="mt-1 font-display text-3xl font-semibold text-brand-cocoa sm:text-4xl">
                Loved by Celebrations Across Udupi
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              {testimonials.slice(0, 3).map((rev) => (
                <div key={rev.id} className="rounded-2xl border border-brand-border bg-white p-5">
                  <div className="flex items-center gap-1 text-gold-muted">
                    {Array.from({ length: rev.rating }).map((_, idx) => (
                      <Star key={idx} className="h-4 w-4 fill-current" />
                    ))}
                  </div>
                  {rev.title && (
                    <p className="mt-2 font-semibold text-brand-cocoa">{rev.title}</p>
                  )}
                  <p className="mt-1.5 text-sm leading-relaxed text-brand-muted">
                    &ldquo;{rev.comment}&rdquo;
                  </p>
                  <div className="mt-4 flex items-center justify-between text-xs text-brand-muted">
                    <span className="font-semibold text-brand-ink">{rev.reviewer_name}</span>
                    {rev.is_verified_purchase && (
                      <span className="text-[#355A45] font-medium">Verified Purchase</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* K. Newsletter Subscription */}
      <section className="border-t border-brand-border bg-cream py-12 lg:py-16">
        <div className="mx-auto max-w-xl px-4 text-center">
          <h2 className="font-display text-3xl font-semibold text-brand-cocoa">
            Stay in the Sweet Loop
          </h2>
          <p className="mt-1.5 text-sm text-brand-muted">
            Receive seasonal menu launches, festive hamper previews, and celebration inspiration.
          </p>

          {subscribed ? (
            <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-success/30 bg-white px-5 py-2.5 text-xs font-semibold text-[#355A45]">
              <CheckCircle2 className="h-4 w-4" />
              Subscribed! Thank you for joining Butter &amp; Bloom.
            </div>
          ) : (
            <form onSubmit={handleNewsletter} className="mt-6 space-y-3">
              <div className="flex flex-col gap-2.5 sm:flex-row">
                <input
                  type="email"
                  required
                  aria-label="Email address for newsletter"
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="Enter your email address"
                  className="min-h-[46px] flex-1 rounded-full border border-brand-border bg-white px-5 text-sm outline-none focus:border-brand-rose"
                />
                <Button type="submit" loading={subscribing} className="min-h-[46px] rounded-full px-7">
                  Subscribe
                </Button>
              </div>
              <label className="inline-flex items-center gap-2 text-xs text-brand-muted">
                <input
                  type="checkbox"
                  checked={newsletterConsent}
                  onChange={(e) => setNewsletterConsent(e.target.checked)}
                />
                <span>I consent to receive Butter &amp; Bloom menu &amp; seasonal email updates.</span>
              </label>
            </form>
          )}
        </div>
      </section>

      <QuickViewModal product={quickViewProduct} onClose={() => setQuickViewProduct(null)} />
    </div>
  );
}
