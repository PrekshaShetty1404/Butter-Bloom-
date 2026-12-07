import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Info, ShoppingBag, Sparkles } from 'lucide-react';
import {
  fetchAllActiveCustomizationOptions,
  fetchPublicProducts,
} from '../../services/storefrontService';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import { formatCurrency } from '../../lib/formatters';
import {
  Badge,
  Button,
  Card,
  ErrorBanner,
  LoadingSpinner,
  PageHeader,
} from '../../components/common/UI';
import { FormField, SelectInput, TextArea, TextInput } from '../../components/forms/FormControls';

export function CustomCakeBuilderPage() {
  const { addItem } = useCart();
  const toast = useToast();
  const navigate = useNavigate();

  const [baseProducts, setBaseProducts] = useState([]);
  const [options, setOptions] = useState([]);
  const [selectedProductId, setSelectedProductId] = useState('');
  const [selectedValues, setSelectedValues] = useState({});
  const [cakeMessage, setCakeMessage] = useState('');
  const [instructions, setInstructions] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const [prodRes, opts] = await Promise.all([
          fetchPublicProducts({ productType: 'customizable', onlyAvailable: true, pageSize: 50 }),
          fetchAllActiveCustomizationOptions(),
        ]);
        if (active) {
          setBaseProducts(prodRes.items);
          setOptions(opts);
          if (prodRes.items.length > 0) setSelectedProductId(prodRes.items[0].id);
        }
      } catch (err) {
        if (active) setError(err.message || 'Unable to load cake builder options.');
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  const selectedProduct = baseProducts.find((p) => p.id === selectedProductId);
  let extraCharge = 0;
  let requiresQuote = false;
  const chosenSummary = [];

  for (const opt of options) {
    const valId = selectedValues[opt.id];
    const val = (opt.values || []).find((v) => v.id === valId);
    if (val) {
      extraCharge += Number(val.additional_charge || 0);
      if (val.requires_quote) requiresQuote = true;
      chosenSummary.push({
        option_id: opt.id,
        option_name: opt.name,
        option_value_id: val.id,
        label: val.label,
        additional_charge: Number(val.additional_charge || 0),
      });
    }
  }

  const estimatedTotal = Number(selectedProduct?.selling_price || 0) + extraCharge;

  const handleAddConfiguredCake = async (e) => {
    e.preventDefault();
    if (!selectedProduct) {
      toast.error('Please select a base cake first, or submit a custom cake enquiry.');
      return;
    }
    if (requiresQuote) {
      navigate('/custom-enquiry');
      return;
    }
    const img =
      selectedProduct.product_images?.find((i) => i.is_primary)?.image_url ||
      selectedProduct.product_images?.[0]?.image_url ||
      null;

    await addItem({
      product_id: selectedProduct.id,
      product_name: selectedProduct.name,
      product_slug: selectedProduct.slug,
      image_url: img,
      unit_price_display: estimatedTotal,
      quantity: 1,
      option_value_ids: chosenSummary.map((o) => o.option_value_id),
      selected_options_snapshot: chosenSummary,
      personalized_message: cakeMessage.trim(),
      special_instructions: instructions.trim(),
      preparation_lead_time_hours: selectedProduct.preparation_lead_time_hours ?? 24,
    });
    toast.success(`Added custom "${selectedProduct.name}" to your bag.`);
  };

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 lg:px-10 lg:py-12">
      <PageHeader
        eyebrow="Bespoke Patisserie"
        title="Custom Cake Builder"
        description="Configure your cake using bakery-approved sizes, flavors, fillings, frostings, and colors. Complex designs can be sent for a custom quotation."
        actions={
          <Link to="/custom-enquiry">
            <Button variant="secondary" className="rounded-full">
              <Sparkles className="h-4 w-4" />
              Complex Design? Request Custom Quote
            </Button>
          </Link>
        }
      />

      <div className="mb-6 flex items-start gap-3 rounded-2xl border border-pink-soft bg-pink-pale/55 p-4 text-xs text-brand-cocoa">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-brand-deep-rose" />
        <p>
          <strong>Indicative Estimate Notice:</strong> Displayed totals reflect your selected base cake and configured option charges and are revalidated server-side at checkout. For multi-tier, themed, or photo-inspired designs, please use the{' '}
          <Link to="/custom-enquiry" className="font-semibold underline">
            Custom Cake Quotation Request
          </Link>.
        </p>
      </div>

      <ErrorBanner error={error} />

      {loading ? (
        <LoadingSpinner label="Loading cake customization studio..." />
      ) : baseProducts.length === 0 && options.length === 0 ? (
        <Card className="text-center py-12">
          <Sparkles className="mx-auto mb-3 h-10 w-10 text-brand-deep-rose" />
          <h2 className="font-display text-3xl font-semibold text-brand-cocoa">
            Request Your Custom Cake Design
          </h2>
          <p className="mx-auto mt-2 max-w-lg text-sm text-brand-muted">
            Customizable base cakes and option groups are configured by the bakery in the Admin Panel. Meanwhile, submit your celebration cake requirements directly for a personalized quote!
          </p>
          <Link to="/custom-enquiry" className="mt-6 inline-block">
            <Button size="lg" className="rounded-full">
              Submit Custom Cake Enquiry
            </Button>
          </Link>
        </Card>
      ) : (
        <form onSubmit={handleAddConfiguredCake} className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-8">
            <Card className="space-y-4">
              <h2 className="font-display text-2xl font-semibold text-brand-cocoa">
                1. Choose Base Cake
              </h2>
              {baseProducts.length === 0 ? (
                <p className="text-xs text-brand-muted">
                  No customizable base cakes are published yet. Use{' '}
                  <Link to="/custom-enquiry" className="text-brand-deep-rose underline">
                    Custom Cake Enquiry
                  </Link>{' '}
                  for a quote.
                </p>
              ) : (
                <FormField label="Customizable Cake">
                  <SelectInput
                    value={selectedProductId}
                    onChange={(e) => setSelectedProductId(e.target.value)}
                    required
                  >
                    {baseProducts.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} — Starting at {formatCurrency(p.selling_price)}
                      </option>
                    ))}
                  </SelectInput>
                </FormField>
              )}
            </Card>

            {options.map((opt, idx) => (
              <Card key={opt.id} className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-2xl font-semibold text-brand-cocoa">
                    {idx + 2}. {opt.name}
                  </h2>
                  {opt.description && <span className="text-xs text-brand-muted">{opt.description}</span>}
                </div>
                <div className="flex flex-wrap gap-2.5">
                  {(opt.values || []).map((val) => {
                    const selected = selectedValues[opt.id] === val.id;
                    return (
                      <button
                        key={val.id}
                        type="button"
                        onClick={() =>
                          setSelectedValues((prev) => ({
                            ...prev,
                            [opt.id]: selected ? '' : val.id,
                          }))
                        }
                        className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl border px-4 py-2 text-xs font-medium transition-colors ${
                          selected
                            ? 'border-brand-deep-rose bg-pink-pale text-brand-deep-rose font-semibold'
                            : 'border-brand-border bg-white text-brand-ink hover:border-brand-rose'
                        }`}
                      >
                        {val.swatch_hex && (
                          <span
                            className="h-4 w-4 rounded-full border border-brand-border"
                            style={{ backgroundColor: val.swatch_hex }}
                          />
                        )}
                        <span>{val.label}</span>
                        {Number(val.additional_charge) > 0 && (
                          <span>+{formatCurrency(val.additional_charge)}</span>
                        )}
                        {val.requires_quote && <Badge tone="warning">Quote Required</Badge>}
                      </button>
                    );
                  })}
                </div>
              </Card>
            ))}

            <Card className="space-y-4">
              <h2 className="font-display text-2xl font-semibold text-brand-cocoa">
                Personalization &amp; Notes
              </h2>
              <FormField label="Cake Message (Piped on Cake / Plaque)">
                <TextInput
                  value={cakeMessage}
                  onChange={(e) => setCakeMessage(e.target.value)}
                  placeholder="e.g., Happy Anniversary!"
                  maxLength={120}
                />
              </FormField>
              <FormField label="Design / Dietary Notes">
                <TextArea
                  rows={3}
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  placeholder="Preferred floral tones, piping style, or allergen notes..."
                />
              </FormField>
            </Card>
          </div>

          <div className="lg:col-span-4">
            <Card className="sticky top-24 space-y-4">
              <h3 className="font-display text-2xl font-semibold text-brand-cocoa">
                Your Cake Summary
              </h3>
              <div className="space-y-2 border-y border-brand-border py-3 text-xs">
                <div className="flex justify-between">
                  <span className="text-brand-muted">Base Cake</span>
                  <span className="font-semibold">{selectedProduct?.name || '—'}</span>
                </div>
                {chosenSummary.map((c) => (
                  <div key={c.option_value_id} className="flex justify-between">
                    <span className="text-brand-muted">{c.option_name}</span>
                    <span>
                      {c.label}
                      {c.additional_charge > 0 ? ` (+${formatCurrency(c.additional_charge)})` : ''}
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex items-baseline justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-brand-muted">
                  Indicative Estimate
                </span>
                <span className="text-2xl font-semibold text-brand-cocoa">
                  {requiresQuote ? 'Custom Quote' : formatCurrency(estimatedTotal)}
                </span>
              </div>

              {selectedProduct && !requiresQuote ? (
                <Button type="submit" size="lg" className="w-full rounded-full">
                  <ShoppingBag className="h-4 w-4" />
                  Add Custom Cake to Bag
                </Button>
              ) : (
                <Link to="/custom-enquiry" className="block">
                  <Button size="lg" className="w-full rounded-full">
                    <Sparkles className="h-4 w-4" />
                    Request Custom Quotation
                  </Button>
                </Link>
              )}
            </Card>
          </div>
        </form>
      )}
    </div>
  );
}
