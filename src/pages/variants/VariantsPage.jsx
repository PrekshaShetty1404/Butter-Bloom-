import React, { useCallback, useEffect, useState } from 'react';
import { Edit2, Layers, Palette, Plus, Trash2 } from 'lucide-react';
import {
  assignOptionToProduct,
  deleteOptionValue,
  deleteProductOption,
  deleteProductVariant,
  fetchOptionsWithValues,
  fetchProductOptionAssignments,
  fetchProductVariants,
  removeOptionAssignment,
  saveOptionValue,
  saveProductOption,
  saveProductVariant,
} from '../../services/variantService';
import { fetchProducts } from '../../services/productService';
import { formatCurrency, titleCaseEnum } from '../../lib/formatters';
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
  TextArea,
  TextInput,
  ToggleSwitch,
} from '../../components/forms/FormControls';

const OPTION_CATEGORIES = [
  'cake_size',
  'cake_weight',
  'flavor',
  'filling',
  'frosting',
  'color',
  'design_type',
  'packaging',
  'other',
];

export function VariantsPage() {
  const toast = useToast();
  const [tab, setTab] = useState('options');
  const [options, setOptions] = useState([]);
  const [products, setProducts] = useState([]);
  const [selectedProductId, setSelectedProductId] = useState('');
  const [assignments, setAssignments] = useState([]);
  const [variants, setVariants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Option Modal
  const [optModal, setOptModal] = useState(null);
  const [optForm, setOptForm] = useState({
    name: '',
    code: '',
    option_category: 'cake_weight',
    input_type: 'single_select',
    description: '',
    display_order: 0,
    is_active: true,
  });

  // Value Modal
  const [valModal, setValModal] = useState(null);
  const [valForm, setValForm] = useState({
    option_id: '',
    label: '',
    value_code: '',
    swatch_hex: '',
    additional_charge: 0,
    requires_quote: false,
    is_active: true,
    display_order: 0,
  });

  // Variant Modal
  const [varModal, setVarModal] = useState(null);
  const [varForm, setVarForm] = useState({
    variant_label: '',
    sku: '',
    selling_price: '',
    additional_charge: 0,
    track_stock: false,
    stock_quantity: 0,
    is_available: true,
    is_default: false,
  });

  const [saving, setSaving] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [opts, prodRes] = await Promise.all([
        fetchOptionsWithValues(),
        fetchProducts({ page: 1, pageSize: 100 }),
      ]);
      setOptions(opts);
      setProducts(prodRes.items);
      if (!selectedProductId && prodRes.items.length > 0) {
        setSelectedProductId(prodRes.items[0].id);
      }
    } catch (err) {
      setError(err.message || 'Unable to load options and variants.');
    } finally {
      setLoading(false);
    }
  }, [selectedProductId]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const loadProductConfig = useCallback(async () => {
    if (!selectedProductId) {
      setAssignments([]);
      setVariants([]);
      return;
    }
    try {
      const [assigns, vars] = await Promise.all([
        fetchProductOptionAssignments(selectedProductId),
        fetchProductVariants(selectedProductId),
      ]);
      setAssignments(assigns);
      setVariants(vars);
    } catch (err) {
      toast.error(err.message || 'Unable to load product assignments.');
    }
  }, [selectedProductId, toast]);

  useEffect(() => {
    loadProductConfig();
  }, [loadProductConfig]);

  const handleSaveOption = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveProductOption(optModal?.id || null, optForm);
      toast.success('Customization option saved.');
      setOptModal(null);
      await loadAll();
    } catch (err) {
      toast.error(err.message || 'Unable to save option.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveValue = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveOptionValue(valModal?.id || null, valForm);
      toast.success('Option value saved.');
      setValModal(null);
      await loadAll();
    } catch (err) {
      toast.error(err.message || 'Unable to save option value.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveVariant = async (e) => {
    e.preventDefault();
    if (!selectedProductId) return;
    setSaving(true);
    try {
      await saveProductVariant(varModal?.id || null, {
        ...varForm,
        product_id: selectedProductId,
      });
      toast.success('Product variant saved.');
      setVarModal(null);
      await loadProductConfig();
    } catch (err) {
      toast.error(err.message || 'Unable to save variant.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Bakery Customization"
        title="Variants & Customization Options"
        description="Configure bakery-specific cake weights, flavors, fillings, frostings, colors, and product variants."
        actions={
          tab === 'options' ? (
            <Button
              onClick={() => {
                setOptForm({
                  name: '',
                  code: '',
                  option_category: 'cake_weight',
                  input_type: 'single_select',
                  description: '',
                  display_order: options.length,
                  is_active: true,
                });
                setOptModal({});
              }}
            >
              <Plus className="h-4 w-4" />
              Add Option Group
            </Button>
          ) : (
            selectedProductId && (
              <Button
                onClick={() => {
                  setVarForm({
                    variant_label: '',
                    sku: '',
                    selling_price: '',
                    additional_charge: 0,
                    track_stock: false,
                    stock_quantity: 0,
                    is_available: true,
                    is_default: false,
                  });
                  setVarModal({});
                }}
              >
                <Plus className="h-4 w-4" />
                Add Product Variant
              </Button>
            )
          )
        }
      />

      <div className="inline-flex rounded-xl border border-brand-border bg-brand-warm-white p-1">
        <button
          type="button"
          onClick={() => setTab('options')}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold ${
            tab === 'options' ? 'bg-pink-pale text-brand-deep-rose' : 'text-brand-muted'
          }`}
        >
          <Palette className="h-4 w-4" />
          Option Groups &amp; Values ({options.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('assign')}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold ${
            tab === 'assign' ? 'bg-pink-pale text-brand-deep-rose' : 'text-brand-muted'
          }`}
        >
          <Layers className="h-4 w-4" />
          Assign to Product &amp; Variants
        </button>
      </div>

      <ErrorBanner error={error} onRetry={loadAll} />

      {loading ? (
        <LoadingSpinner label="Loading bakery customization rules..." />
      ) : tab === 'options' ? (
        options.length === 0 ? (
          <Card>
            <EmptyState
              icon={Palette}
              title="No Customization Options Yet"
              description="Define reusable bakery options like Cake Weight, Flavor, Frosting, Filling, or Color Swatches."
              action={
                <Button onClick={() => setOptModal({})}>
                  <Plus className="h-4 w-4" />
                  Create First Option Group
                </Button>
              }
            />
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {options.map((opt) => (
              <Card key={opt.id} className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-display text-2xl font-semibold text-brand-cocoa">
                        {opt.name}
                      </h3>
                      <Badge tone="blush">{titleCaseEnum(opt.option_category)}</Badge>
                      <Badge tone={opt.is_active ? 'success' : 'warning'}>
                        {opt.is_active ? 'Active' : 'Inactive'}
                      </Badge>
                    </div>
                    {opt.description && (
                      <p className="mt-1 text-xs text-brand-muted">{opt.description}</p>
                    )}
                  </div>
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setOptForm({
                          name: opt.name,
                          code: opt.code,
                          option_category: opt.option_category,
                          input_type: opt.input_type,
                          description: opt.description || '',
                          display_order: opt.display_order ?? 0,
                          is_active: opt.is_active !== false,
                        });
                        setOptModal(opt);
                      }}
                    >
                      <Edit2 className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-error"
                      onClick={async () => {
                        await deleteProductOption(opt.id);
                        toast.success('Option group deleted.');
                        await loadAll();
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                <div className="space-y-2 border-t border-brand-border pt-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-brand-muted">Option Values</span>
                    <Button
                      variant="soft"
                      size="sm"
                      onClick={() => {
                        setValForm({
                          option_id: opt.id,
                          label: '',
                          value_code: '',
                          swatch_hex: opt.option_category === 'color' ? '#D6A2A2' : '',
                          additional_charge: 0,
                          requires_quote: false,
                          is_active: true,
                          display_order: opt.values?.length || 0,
                        });
                        setValModal({});
                      }}
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add Value
                    </Button>
                  </div>

                  {(!opt.values || opt.values.length === 0) ? (
                    <p className="text-xs italic text-brand-muted">No values added yet.</p>
                  ) : (
                    <div className="divide-y divide-brand-border/60 rounded-xl border border-brand-border bg-white">
                      {opt.values.map((val) => (
                        <div key={val.id} className="flex items-center justify-between px-3 py-2 text-xs">
                          <div className="flex items-center gap-2">
                            {val.swatch_hex && (
                              <span
                                className="inline-block h-4 w-4 rounded-full border border-brand-border"
                                style={{ backgroundColor: val.swatch_hex }}
                              />
                            )}
                            <span className="font-medium text-brand-ink">{val.label}</span>
                            {Number(val.additional_charge) > 0 && (
                              <Badge tone="neutral">+{formatCurrency(val.additional_charge)}</Badge>
                            )}
                            {val.requires_quote && <Badge tone="warning">Quote Required</Badge>}
                            {!val.is_active && <Badge tone="error">Disabled</Badge>}
                          </div>
                          <div className="flex gap-1">
                            <button
                              type="button"
                              onClick={() => {
                                setValForm({
                                  option_id: opt.id,
                                  label: val.label,
                                  value_code: val.value_code,
                                  swatch_hex: val.swatch_hex || '',
                                  additional_charge: val.additional_charge ?? 0,
                                  requires_quote: Boolean(val.requires_quote),
                                  is_active: val.is_active !== false,
                                  display_order: val.display_order ?? 0,
                                });
                                setValModal(val);
                              }}
                              className="p-1 text-brand-muted hover:text-brand-ink"
                            >
                              <Edit2 className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={async () => {
                                await deleteOptionValue(val.id);
                                toast.success('Value deleted.');
                                await loadAll();
                              }}
                              className="p-1 text-error hover:opacity-80"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </Card>
            ))}
          </div>
        )
      ) : (
        <div className="space-y-5">
          <Card>
            <FormField label="Select Product to Configure">
              <SelectInput
                value={selectedProductId}
                onChange={(e) => setSelectedProductId(e.target.value)}
              >
                <option value="">Choose a product...</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({titleCaseEnum(p.product_type)})
                  </option>
                ))}
              </SelectInput>
            </FormField>
          </Card>

          {selectedProductId && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <Card className="space-y-4">
                <h3 className="font-display text-2xl font-semibold text-brand-cocoa">
                  Assigned Option Groups
                </h3>
                <div className="flex flex-wrap gap-2">
                  {options.map((opt) => {
                    const existing = assignments.find((a) => a.option_id === opt.id);
                    return existing ? (
                      <Badge key={opt.id} tone="blush" className="py-1 px-3">
                        <span>{opt.name}</span>
                        <button
                          type="button"
                          onClick={async () => {
                            await removeOptionAssignment(existing.id);
                            await loadProductConfig();
                          }}
                          className="ml-1 text-xs font-bold hover:text-error"
                        >
                          ×
                        </button>
                      </Badge>
                    ) : (
                      <Button
                        key={opt.id}
                        size="sm"
                        variant="secondary"
                        onClick={async () => {
                          await assignOptionToProduct(selectedProductId, opt.id, false);
                          toast.success(`Assigned ${opt.name}.`);
                          await loadProductConfig();
                        }}
                      >
                        + {opt.name}
                      </Button>
                    );
                  })}
                </div>
              </Card>

              <Card className="space-y-4">
                <h3 className="font-display text-2xl font-semibold text-brand-cocoa">
                  Specific Product Variants
                </h3>
                {variants.length === 0 ? (
                  <p className="text-xs text-brand-muted">
                    No standalone variants defined for this product yet.
                  </p>
                ) : (
                  <div className="divide-y divide-brand-border rounded-xl border border-brand-border bg-white">
                    {variants.map((v) => (
                      <div key={v.id} className="flex items-center justify-between p-3 text-xs">
                        <div>
                          <p className="font-semibold text-brand-ink">{v.variant_label}</p>
                          <p className="text-brand-muted">
                            {v.sku ? `SKU: ${v.sku} · ` : ''}
                            {v.selling_price !== null
                              ? formatCurrency(v.selling_price)
                              : `+${formatCurrency(v.additional_charge)}`}
                            {v.track_stock ? ` · Stock: ${v.stock_quantity}` : ''}
                          </p>
                        </div>
                        <div className="flex gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setVarForm({
                                variant_label: v.variant_label,
                                sku: v.sku || '',
                                selling_price: v.selling_price ?? '',
                                additional_charge: v.additional_charge ?? 0,
                                track_stock: Boolean(v.track_stock),
                                stock_quantity: v.stock_quantity ?? 0,
                                is_available: v.is_available !== false,
                                is_default: Boolean(v.is_default),
                              });
                              setVarModal(v);
                            }}
                          >
                            <Edit2 className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-error"
                            onClick={async () => {
                              await deleteProductVariant(v.id);
                              await loadProductConfig();
                            }}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            </div>
          )}
        </div>
      )}

      {/* Option Group Modal */}
      <Modal
        open={Boolean(optModal)}
        onClose={() => setOptModal(null)}
        title={optModal?.id ? 'Edit Option Group' : 'Add Option Group'}
      >
        <form onSubmit={handleSaveOption} className="space-y-4">
          <FormField label="Option Name" required>
            <TextInput
              value={optForm.name}
              onChange={(e) => setOptForm((p) => ({ ...p, name: e.target.value }))}
              placeholder="e.g., Cake Weight"
              required
            />
          </FormField>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField label="Bakery Option Category" required>
              <SelectInput
                value={optForm.option_category}
                onChange={(e) => setOptForm((p) => ({ ...p, option_category: e.target.value }))}
              >
                {OPTION_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {titleCaseEnum(c)}
                  </option>
                ))}
              </SelectInput>
            </FormField>
            <FormField label="Selection Type" required>
              <SelectInput
                value={optForm.input_type}
                onChange={(e) => setOptForm((p) => ({ ...p, input_type: e.target.value }))}
              >
                <option value="single_select">Single Select</option>
                <option value="multi_select">Multi Select</option>
                <option value="color_swatch">Color Swatch</option>
                <option value="text_input">Text Input</option>
              </SelectInput>
            </FormField>
          </div>
          <FormField label="Description">
            <TextArea
              rows={2}
              value={optForm.description}
              onChange={(e) => setOptForm((p) => ({ ...p, description: e.target.value }))}
            />
          </FormField>
          <ToggleSwitch
            checked={optForm.is_active}
            onChange={(v) => setOptForm((p) => ({ ...p, is_active: v }))}
            label="Active"
          />
          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setOptModal(null)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              Save Option
            </Button>
          </div>
        </form>
      </Modal>

      {/* Option Value Modal */}
      <Modal
        open={Boolean(valModal)}
        onClose={() => setValModal(null)}
        title={valModal?.id ? 'Edit Option Value' : 'Add Option Value'}
      >
        <form onSubmit={handleSaveValue} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField label="Value Label" required>
              <TextInput
                value={valForm.label}
                onChange={(e) => setValForm((p) => ({ ...p, label: e.target.value }))}
                placeholder="e.g., 1 kg / Blush Pink"
                required
              />
            </FormField>
            <FormField label="Additional Charge (INR)">
              <TextInput
                type="number"
                min="0"
                step="0.01"
                value={valForm.additional_charge}
                onChange={(e) => setValForm((p) => ({ ...p, additional_charge: e.target.value }))}
              />
            </FormField>
          </div>
          <FormField label="Color Swatch HEX (Optional)">
            <div className="flex gap-2">
              <TextInput
                value={valForm.swatch_hex}
                onChange={(e) => setValForm((p) => ({ ...p, swatch_hex: e.target.value }))}
                placeholder="#D6A2A2"
              />
              {valForm.swatch_hex && (
                <input
                  type="color"
                  value={valForm.swatch_hex}
                  onChange={(e) => setValForm((p) => ({ ...p, swatch_hex: e.target.value }))}
                  className="h-11 w-14 rounded-lg border border-brand-border bg-white p-1"
                />
              )}
            </div>
          </FormField>
          <ToggleSwitch
            checked={valForm.requires_quote}
            onChange={(v) => setValForm((p) => ({ ...p, requires_quote: v }))}
            label="Requires Custom Quotation"
            description="Route orders choosing this option to custom quote approval."
          />
          <ToggleSwitch
            checked={valForm.is_active}
            onChange={(v) => setValForm((p) => ({ ...p, is_active: v }))}
            label="Active"
          />
          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setValModal(null)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              Save Value
            </Button>
          </div>
        </form>
      </Modal>

      {/* Variant Modal */}
      <Modal
        open={Boolean(varModal)}
        onClose={() => setVarModal(null)}
        title={varModal?.id ? 'Edit Product Variant' : 'Add Product Variant'}
      >
        <form onSubmit={handleSaveVariant} className="space-y-4">
          <FormField label="Variant Label" required>
            <TextInput
              value={varForm.variant_label}
              onChange={(e) => setVarForm((p) => ({ ...p, variant_label: e.target.value }))}
              placeholder="e.g., 1 kg · Belgian Chocolate · Ganache"
              required
            />
          </FormField>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <FormField label="SKU (Optional)">
              <TextInput
                value={varForm.sku}
                onChange={(e) => setVarForm((p) => ({ ...p, sku: e.target.value }))}
              />
            </FormField>
            <FormField label="Override Price (INR)">
              <TextInput
                type="number"
                min="0"
                step="0.01"
                value={varForm.selling_price}
                onChange={(e) => setVarForm((p) => ({ ...p, selling_price: e.target.value }))}
                placeholder="Optional"
              />
            </FormField>
            <FormField label="Extra Charge (INR)">
              <TextInput
                type="number"
                min="0"
                step="0.01"
                value={varForm.additional_charge}
                onChange={(e) => setVarForm((p) => ({ ...p, additional_charge: e.target.value }))}
              />
            </FormField>
          </div>
          <ToggleSwitch
            checked={varForm.track_stock}
            onChange={(v) => setVarForm((p) => ({ ...p, track_stock: v }))}
            label="Track Variant Stock"
          />
          {varForm.track_stock && (
            <FormField label="Initial Stock Quantity">
              <TextInput
                type="number"
                min="0"
                value={varForm.stock_quantity}
                onChange={(e) => setVarForm((p) => ({ ...p, stock_quantity: e.target.value }))}
              />
            </FormField>
          )}
          <ToggleSwitch
            checked={varForm.is_available}
            onChange={(v) => setVarForm((p) => ({ ...p, is_available: v }))}
            label="Available"
          />
          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setVarModal(null)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              Save Variant
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
