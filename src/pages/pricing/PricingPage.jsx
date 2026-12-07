import React, { useCallback, useEffect, useState } from 'react';
import { Edit2, IndianRupee, Plus, Trash2 } from 'lucide-react';
import {
  deletePriceRule,
  fetchPriceRules,
  savePriceRule,
  updateProductDirectPricing,
} from '../../services/pricingService';
import { fetchProducts } from '../../services/productService';
import { fetchCategories } from '../../services/categoryService';
import { formatCurrency, formatDateTime, titleCaseEnum } from '../../lib/formatters';
import { useToast } from '../../context/ToastContext';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorBanner,
  LoadingSpinner,
  Modal,
  PageHeader,
} from '../../components/common/UI';
import {
  FormField,
  SelectInput,
  TextInput,
  ToggleSwitch,
} from '../../components/forms/FormControls';

export function PricingPage() {
  const toast = useToast();
  const [tab, setTab] = useState('products');
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [rules, setRules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [priceModal, setPriceModal] = useState(null);
  const [priceForm, setPriceForm] = useState({ selling_price: '', mrp_price: '' });

  const [ruleModal, setRuleModal] = useState(null);
  const [ruleForm, setRuleForm] = useState({
    rule_name: '',
    rule_scope: 'product_promo',
    product_id: '',
    category_id: '',
    discount_type: 'percentage',
    discount_value: 0,
    promo_selling_price: '',
    valid_from: '',
    valid_until: '',
    priority: 0,
    is_active: true,
  });
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [prodRes, catRes, ruleRes] = await Promise.all([
        fetchProducts({ page: 1, pageSize: 100 }),
        fetchCategories(),
        fetchPriceRules(),
      ]);
      setProducts(prodRes.items);
      setCategories(catRes);
      setRules(ruleRes);
    } catch (err) {
      setError(err.message || 'Unable to load pricing data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleSaveDirectPrice = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateProductDirectPricing(priceModal.id, priceForm);
      toast.success(`Updated pricing for "${priceModal.name}".`);
      setPriceModal(null);
      await load();
    } catch (err) {
      toast.error(err.message || 'Unable to update price.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveRule = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await savePriceRule(ruleModal?.id || null, ruleForm);
      toast.success('Pricing rule saved.');
      setRuleModal(null);
      await load();
    } catch (err) {
      toast.error(err.message || 'Unable to save pricing rule.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Commercial Rules"
        title="Pricing & Discounts"
        description="Manage INR selling prices, reference MRP values, and scheduled promotional pricing rules. Historical order prices remain immutable."
        actions={
          tab === 'rules' && (
            <Button
              onClick={() => {
                setRuleForm({
                  rule_name: '',
                  rule_scope: 'product_promo',
                  product_id: '',
                  category_id: '',
                  discount_type: 'percentage',
                  discount_value: 0,
                  promo_selling_price: '',
                  valid_from: '',
                  valid_until: '',
                  priority: 0,
                  is_active: true,
                });
                setRuleModal({});
              }}
            >
              <Plus className="h-4 w-4" />
              Add Pricing Rule
            </Button>
          )
        }
      />

      <div className="inline-flex rounded-xl border border-brand-border bg-brand-warm-white p-1">
        <button
          type="button"
          onClick={() => setTab('products')}
          className={`rounded-lg px-4 py-2 text-xs font-semibold ${
            tab === 'products' ? 'bg-pink-pale text-brand-deep-rose' : 'text-brand-muted'
          }`}
        >
          Product Base &amp; MRP ({products.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('rules')}
          className={`rounded-lg px-4 py-2 text-xs font-semibold ${
            tab === 'rules' ? 'bg-pink-pale text-brand-deep-rose' : 'text-brand-muted'
          }`}
        >
          Promotional &amp; Fee Rules ({rules.length})
        </button>
      </div>

      <ErrorBanner error={error} onRetry={load} />

      {loading ? (
        <LoadingSpinner label="Loading pricing configuration..." />
      ) : tab === 'products' ? (
        <Card padding="p-0 overflow-hidden">
          {products.length === 0 ? (
            <EmptyState
              icon={IndianRupee}
              title="No Products Available"
              description="Add products in the Products module to configure selling prices and MRP."
            />
          ) : (
            <div className="overflow-x-auto p-4 sm:p-5">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-brand-border text-[11px] uppercase text-brand-muted">
                    <th className="py-2.5 pr-4">Product</th>
                    <th className="py-2.5 pr-4">Type</th>
                    <th className="py-2.5 pr-4">Selling Price</th>
                    <th className="py-2.5 pr-4">Reference MRP</th>
                    <th className="py-2.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-border/70">
                  {products.map((p) => (
                    <tr key={p.id}>
                      <td className="py-3 pr-4 font-semibold text-brand-ink">{p.name}</td>
                      <td className="py-3 pr-4">
                        <Badge tone="neutral">{titleCaseEnum(p.product_type)}</Badge>
                      </td>
                      <td className="py-3 pr-4 font-semibold text-brand-cocoa">
                        {formatCurrency(p.selling_price)}
                      </td>
                      <td className="py-3 pr-4 text-brand-muted">
                        {p.mrp_price !== null ? formatCurrency(p.mrp_price) : '—'}
                      </td>
                      <td className="py-3 text-right">
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => {
                            setPriceForm({
                              selling_price: p.selling_price ?? '',
                              mrp_price: p.mrp_price ?? '',
                            });
                            setPriceModal(p);
                          }}
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                          Edit Price
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      ) : (
        <Card padding="p-0 overflow-hidden">
          {rules.length === 0 ? (
            <EmptyState
              icon={IndianRupee}
              title="No Pricing Rules Configured"
              description="Add scheduled promotional pricing or category discount rules when approved."
              action={
                <Button onClick={() => setRuleModal({})}>
                  <Plus className="h-4 w-4" />
                  Create Pricing Rule
                </Button>
              }
            />
          ) : (
            <div className="divide-y divide-brand-border/80">
              {rules.map((r) => (
                <div key={r.id} className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-brand-ink">{r.rule_name}</span>
                      <Badge tone="blush">{titleCaseEnum(r.rule_scope)}</Badge>
                      <Badge tone={r.is_active ? 'success' : 'warning'}>
                        {r.is_active ? 'Active' : 'Inactive'}
                      </Badge>
                    </div>
                    <p className="mt-1 text-xs text-brand-muted">
                      Target: {r.product?.name || r.category?.name || 'General'} ·{' '}
                      {r.discount_type === 'percentage'
                        ? `${r.discount_value}% off`
                        : `${formatCurrency(r.discount_value)} off`}
                      {r.valid_until ? ` · Ends ${formatDateTime(r.valid_until)}` : ''}
                    </p>
                  </div>
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setRuleForm({
                          rule_name: r.rule_name,
                          rule_scope: r.rule_scope,
                          product_id: r.product_id || '',
                          category_id: r.category_id || '',
                          discount_type: r.discount_type,
                          discount_value: r.discount_value,
                          promo_selling_price: r.promo_selling_price ?? '',
                          valid_from: r.valid_from ? r.valid_from.slice(0, 16) : '',
                          valid_until: r.valid_until ? r.valid_until.slice(0, 16) : '',
                          priority: r.priority ?? 0,
                          is_active: r.is_active !== false,
                        });
                        setRuleModal(r);
                      }}
                    >
                      <Edit2 className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-error"
                      onClick={async () => {
                        await deletePriceRule(r.id);
                        toast.success('Rule deleted.');
                        await load();
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      <Modal
        open={Boolean(priceModal)}
        onClose={() => setPriceModal(null)}
        title={`Update Price: ${priceModal?.name || ''}`}
      >
        <form onSubmit={handleSaveDirectPrice} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Selling Price (INR)" required>
              <TextInput
                type="number"
                min="0"
                step="0.01"
                value={priceForm.selling_price}
                onChange={(e) => setPriceForm((p) => ({ ...p, selling_price: e.target.value }))}
                required
              />
            </FormField>
            <FormField label="Reference / MRP (INR)">
              <TextInput
                type="number"
                min="0"
                step="0.01"
                value={priceForm.mrp_price}
                onChange={(e) => setPriceForm((p) => ({ ...p, mrp_price: e.target.value }))}
                placeholder="Optional"
              />
            </FormField>
          </div>
          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setPriceModal(null)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              Save Price
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(ruleModal)}
        onClose={() => setRuleModal(null)}
        title={ruleModal?.id ? 'Edit Pricing Rule' : 'Add Pricing Rule'}
      >
        <form onSubmit={handleSaveRule} className="space-y-4">
          <FormField label="Rule Name" required>
            <TextInput
              value={ruleForm.rule_name}
              onChange={(e) => setRuleForm((p) => ({ ...p, rule_name: e.target.value }))}
              required
            />
          </FormField>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField label="Scope">
              <SelectInput
                value={ruleForm.rule_scope}
                onChange={(e) => setRuleForm((p) => ({ ...p, rule_scope: e.target.value }))}
              >
                <option value="product_promo">Product Promotion</option>
                <option value="category_promo">Category Promotion</option>
                <option value="customization_fee">Customization Fee</option>
              </SelectInput>
            </FormField>
            <FormField label="Discount Type">
              <SelectInput
                value={ruleForm.discount_type}
                onChange={(e) => setRuleForm((p) => ({ ...p, discount_type: e.target.value }))}
              >
                <option value="percentage">Percentage (%)</option>
                <option value="fixed">Fixed Amount (INR)</option>
              </SelectInput>
            </FormField>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField label="Target Product">
              <SelectInput
                value={ruleForm.product_id}
                onChange={(e) => setRuleForm((p) => ({ ...p, product_id: e.target.value }))}
              >
                <option value="">None</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </SelectInput>
            </FormField>
            <FormField label="Target Category">
              <SelectInput
                value={ruleForm.category_id}
                onChange={(e) => setRuleForm((p) => ({ ...p, category_id: e.target.value }))}
              >
                <option value="">None</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </SelectInput>
            </FormField>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <FormField label="Discount Value" required>
              <TextInput
                type="number"
                min="0"
                step="0.01"
                value={ruleForm.discount_value}
                onChange={(e) => setRuleForm((p) => ({ ...p, discount_value: e.target.value }))}
                required
              />
            </FormField>
            <FormField label="Valid From">
              <TextInput
                type="datetime-local"
                value={ruleForm.valid_from}
                onChange={(e) => setRuleForm((p) => ({ ...p, valid_from: e.target.value }))}
              />
            </FormField>
            <FormField label="Valid Until">
              <TextInput
                type="datetime-local"
                value={ruleForm.valid_until}
                onChange={(e) => setRuleForm((p) => ({ ...p, valid_until: e.target.value }))}
              />
            </FormField>
          </div>
          <ToggleSwitch
            checked={ruleForm.is_active}
            onChange={(v) => setRuleForm((p) => ({ ...p, is_active: v }))}
            label="Active"
          />
          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setRuleModal(null)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              Save Rule
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
