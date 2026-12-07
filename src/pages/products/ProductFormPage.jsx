import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Loader2, Star, Trash2, Upload } from 'lucide-react';
import {
  deleteProductImage,
  fetchProductById,
  saveProduct,
  setPrimaryProductImage,
  updateProductImageMeta,
  uploadProductImage,
} from '../../services/productService';
import { fetchCategories, fetchCollections } from '../../services/categoryService';
import { slugify } from '../../lib/formatters';
import { validateImageFile } from '../../lib/validators';
import { useToast } from '../../context/ToastContext';
import {
  Badge,
  Button,
  Card,
  ErrorBanner,
  LoadingSpinner,
  PageHeader,
} from '../../components/common/UI';
import {
  FormField,
  SelectInput,
  TextArea,
  TextInput,
  ToggleSwitch,
} from '../../components/forms/FormControls';

const initialForm = {
  name: '',
  slug: '',
  sku: '',
  category_id: '',
  subcategory_id: '',
  product_type: 'made_to_order',
  status: 'active',
  selling_price: '',
  mrp_price: '',
  short_description: '',
  description: '',
  is_available: true,
  track_stock: false,
  low_stock_threshold: '',
  preparation_lead_time_hours: 24,
  ingredients: '',
  allergens: '',
  dietary_tags_text: '',
  occasion_tags_text: '',
  is_featured: false,
  is_bestseller: false,
  is_seasonal: false,
};

export function ProductFormPage() {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const navigate = useNavigate();
  const toast = useToast();
  const fileInputRef = useRef(null);

  const [form, setForm] = useState(initialForm);
  const [categories, setCategories] = useState([]);
  const [collections, setCollections] = useState([]);
  const [selectedCollections, setSelectedCollections] = useState([]);
  const [existingImages, setExistingImages] = useState([]);
  const [pendingFiles, setPendingFiles] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const loadInitial = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [cats, cols] = await Promise.all([fetchCategories(), fetchCollections()]);
      setCategories(cats);
      setCollections(cols);

      if (isEditing) {
        const prod = await fetchProductById(id);
        setForm({
          name: prod.name || '',
          slug: prod.slug || '',
          sku: prod.sku || '',
          category_id: prod.category_id || '',
          subcategory_id: prod.subcategory_id || '',
          product_type: prod.product_type || 'made_to_order',
          status: prod.status || 'draft',
          selling_price: prod.selling_price ?? '',
          mrp_price: prod.mrp_price ?? '',
          short_description: prod.short_description || '',
          description: prod.description || '',
          is_available: prod.is_available !== false,
          track_stock: Boolean(prod.track_stock),
          low_stock_threshold: prod.low_stock_threshold ?? '',
          preparation_lead_time_hours: prod.preparation_lead_time_hours ?? 24,
          ingredients: prod.ingredients || '',
          allergens: prod.allergens || '',
          dietary_tags_text: (prod.dietary_tags || []).join(', '),
          occasion_tags_text: (prod.occasion_tags || []).join(', '),
          is_featured: Boolean(prod.is_featured),
          is_bestseller: Boolean(prod.is_bestseller),
          is_seasonal: Boolean(prod.is_seasonal),
        });
        setExistingImages(prod.product_images || []);
        setSelectedCollections((prod.product_collections || []).map((c) => c.collection_id));
      }
    } catch (err) {
      setError(err.message || 'Unable to load product form.');
    } finally {
      setLoading(false);
    }
  }, [id, isEditing]);

  useEffect(() => {
    loadInitial();
  }, [loadInitial]);

  const mainCategories = useMemo(() => categories.filter((c) => !c.parent_id), [categories]);
  const subcategories = useMemo(
    () => categories.filter((c) => c.parent_id && c.parent_id === form.category_id),
    [categories, form.category_id]
  );

  const handleField = (key, value) => {
    setForm((prev) => {
      const next = { ...prev, [key]: value };
      if (key === 'name' && !isEditing) {
        next.slug = slugify(value);
      }
      if (key === 'category_id') {
        next.subcategory_id = '';
      }
      return next;
    });
  };

  const handleFilesSelected = async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (files.length === 0) return;

    for (const file of files) {
      const err = validateImageFile(file);
      if (err) {
        toast.error(err);
        return;
      }
    }

    if (isEditing) {
      setUploading(true);
      try {
        let orderStart = existingImages.length;
        for (let i = 0; i < files.length; i += 1) {
          const isPrimary = existingImages.length === 0 && i === 0;
          await uploadProductImage(id, files[i], {
            altText: form.name,
            isPrimary,
            displayOrder: orderStart + i,
          });
        }
        toast.success(`${files.length} image(s) uploaded.`);
        const refreshed = await fetchProductById(id);
        setExistingImages(refreshed.product_images || []);
      } catch (err) {
        toast.error(err.message || 'Unable to upload product images.');
      } finally {
        setUploading(false);
      }
    } else {
      const staged = files.map((file) => ({
        file,
        previewUrl: URL.createObjectURL(file),
        altText: form.name || file.name,
      }));
      setPendingFiles((prev) => [...prev, ...staged]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.name.trim() || !form.category_id) {
      setError('Product name and main category are required.');
      return;
    }
    if (form.selling_price === '' || Number(form.selling_price) < 0) {
      setError('Selling price must be 0 or greater.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        ...form,
        dietary_tags: form.dietary_tags_text
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
        occasion_tags: form.occasion_tags_text
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
      };

      const saved = await saveProduct(id || null, payload, selectedCollections);

      if (!isEditing && pendingFiles.length > 0) {
        for (let i = 0; i < pendingFiles.length; i += 1) {
          await uploadProductImage(saved.id, pendingFiles[i].file, {
            altText: pendingFiles[i].altText || saved.name,
            isPrimary: i === 0,
            displayOrder: i,
          });
        }
      }

      toast.success(isEditing ? 'Product updated.' : 'Product created.');
      navigate('/products');
    } catch (err) {
      setError(err.message || 'Unable to save product.');
    } finally {
      setSaving(false);
    }
  };

  const handleSetPrimary = async (imageId) => {
    try {
      await setPrimaryProductImage(id, imageId);
      setExistingImages((prev) => prev.map((img) => ({ ...img, is_primary: img.id === imageId })));
      toast.success('Primary image updated.');
    } catch (err) {
      toast.error(err.message || 'Unable to update primary image.');
    }
  };

  const handleDeleteImage = async (img) => {
    try {
      await deleteProductImage(img);
      setExistingImages((prev) => prev.filter((i) => i.id !== img.id));
      toast.success('Image deleted.');
    } catch (err) {
      toast.error(err.message || 'Unable to delete image.');
    }
  };

  const handleImageMetaSave = async (img) => {
    try {
      await updateProductImageMeta(img.id, {
        altText: img.alt_text || '',
        displayOrder: Number(img.display_order || 0),
      });
      toast.success('Image metadata saved.');
    } catch (err) {
      toast.error(err.message || 'Unable to update image details.');
    }
  };

  if (loading) return <LoadingSpinner label="Loading product form..." />;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Product Management"
        title={isEditing ? `Edit: ${form.name || 'Product'}` : 'Add Product'}
        description="Configure bakery product details, pricing, stock rules, and multi-angle photography."
        actions={
          <Link to="/products">
            <Button variant="secondary">
              <ArrowLeft className="h-4 w-4" />
              Back to Products
            </Button>
          </Link>
        }
      />

      <ErrorBanner error={error} />

      <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card className="space-y-4">
            <h2 className="font-display text-2xl font-semibold text-brand-cocoa">Basic Details</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField label="Product Name" required>
                <TextInput
                  value={form.name}
                  onChange={(e) => handleField('name', e.target.value)}
                  placeholder="e.g., Belgian Dark Chocolate Truffle Cake"
                  required
                />
              </FormField>
              <FormField label="URL Slug" required>
                <TextInput
                  value={form.slug}
                  onChange={(e) => handleField('slug', slugify(e.target.value))}
                  placeholder="belgian-chocolate-truffle-cake"
                  required
                />
              </FormField>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <FormField label="SKU (Optional)">
                <TextInput
                  value={form.sku}
                  onChange={(e) => handleField('sku', e.target.value)}
                  placeholder="BB-CAKE-001"
                />
              </FormField>
              <FormField label="Main Category" required>
                <SelectInput
                  value={form.category_id}
                  onChange={(e) => handleField('category_id', e.target.value)}
                  required
                >
                  <option value="">Select category...</option>
                  {mainCategories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </SelectInput>
              </FormField>
              <FormField label="Subcategory">
                <SelectInput
                  value={form.subcategory_id}
                  onChange={(e) => handleField('subcategory_id', e.target.value)}
                  disabled={subcategories.length === 0}
                >
                  <option value="">None</option>
                  {subcategories.map((sc) => (
                    <option key={sc.id} value={sc.id}>
                      {sc.name}
                    </option>
                  ))}
                </SelectInput>
              </FormField>
            </div>

            <FormField label="Short Descriptor">
              <TextInput
                value={form.short_description}
                onChange={(e) => handleField('short_description', e.target.value)}
                placeholder="One-line summary shown on product cards"
              />
            </FormField>

            <FormField label="Full Description">
              <TextArea
                rows={4}
                value={form.description}
                onChange={(e) => handleField('description', e.target.value)}
                placeholder="Describe flavor profile, layers, frosting, and celebration suitability..."
              />
            </FormField>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField label="Ingredients (Optional)">
                <TextArea
                  rows={2}
                  value={form.ingredients}
                  onChange={(e) => handleField('ingredients', e.target.value)}
                  placeholder="Only enter verified bakery ingredients"
                />
              </FormField>
              <FormField label="Allergen Information (Optional)">
                <TextArea
                  rows={2}
                  value={form.allergens}
                  onChange={(e) => handleField('allergens', e.target.value)}
                  placeholder="e.g., Dairy, Gluten, Tree Nuts"
                />
              </FormField>
            </div>
          </Card>

          {/* Multiple Product Images */}
          <Card className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl font-semibold text-brand-cocoa">
                  Product Photography
                </h2>
                <p className="text-xs text-brand-muted">
                  Upload multiple views to Supabase Storage (`product-media`). JPEG, PNG, WebP, AVIF up to 5 MB.
                </p>
              </div>
              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  onChange={handleFilesSelected}
                  className="hidden"
                />
                <Button
                  variant="soft"
                  size="sm"
                  disabled={uploading}
                  onClick={() => fileInputRef.current?.click()}
                >
                  {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                  {uploading ? 'Uploading...' : 'Add Photos'}
                </Button>
              </div>
            </div>

            {isEditing ? (
              existingImages.length === 0 ? (
                <p className="rounded-xl border border-dashed border-brand-border py-8 text-center text-xs text-brand-muted">
                  No product photos uploaded yet.
                </p>
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {existingImages.map((img, idx) => (
                    <div
                      key={img.id}
                      className="flex gap-3 rounded-xl border border-brand-border bg-white p-3"
                    >
                      <img
                        src={img.image_url}
                        alt={img.alt_text || form.name}
                        className="h-24 w-24 shrink-0 rounded-lg object-cover"
                      />
                      <div className="min-w-0 flex-1 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          {img.is_primary ? (
                            <Badge tone="blush">Primary Image</Badge>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleSetPrimary(img.id)}
                              className="inline-flex items-center gap-1 text-xs font-semibold text-brand-deep-rose hover:underline"
                            >
                              <Star className="h-3.5 w-3.5" /> Set Primary
                            </button>
                          )}
                          <button
                            type="button"
                            aria-label="Delete image"
                            onClick={() => handleDeleteImage(img)}
                            className="text-error hover:opacity-80"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                        <input
                          type="text"
                          value={img.alt_text || ''}
                          onChange={(e) => {
                            const val = e.target.value;
                            setExistingImages((prev) =>
                              prev.map((p, i) => (i === idx ? { ...p, alt_text: val } : p))
                            );
                          }}
                          placeholder="Alt text for accessibility"
                          className="w-full rounded border border-brand-border px-2 py-1 text-xs"
                        />
                        <div className="flex items-center gap-2">
                          <label className="text-[11px] text-brand-muted">Order</label>
                          <input
                            type="number"
                            min="0"
                            value={img.display_order ?? 0}
                            onChange={(e) => {
                              const val = e.target.value;
                              setExistingImages((prev) =>
                                prev.map((p, i) => (i === idx ? { ...p, display_order: val } : p))
                              );
                            }}
                            className="w-16 rounded border border-brand-border px-2 py-1 text-xs"
                          />
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => handleImageMetaSave(img)}
                          >
                            Save Meta
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )
            ) : pendingFiles.length === 0 ? (
              <p className="rounded-xl border border-dashed border-brand-border py-8 text-center text-xs text-brand-muted">
                Selected images will upload automatically when you save this product.
              </p>
            ) : (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {pendingFiles.map((pf, idx) => (
                  <div key={pf.previewUrl} className="relative rounded-xl border border-brand-border bg-white p-2">
                    <img
                      src={pf.previewUrl}
                      alt={pf.altText}
                      className="h-24 w-full rounded-lg object-cover"
                    />
                    {idx === 0 && (
                      <span className="mt-1 inline-block text-[10px] font-semibold text-brand-deep-rose">
                        Primary on save
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        setPendingFiles((prev) => prev.filter((_, i) => i !== idx))
                      }
                      className="mt-1 block text-xs text-error hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        {/* Right Column: Pricing, Type, Lead Time & Flags */}
        <div className="space-y-6">
          <Card className="space-y-4">
            <h2 className="font-display text-2xl font-semibold text-brand-cocoa">
              Pricing &amp; Ordering Model
            </h2>

            <FormField label="Product Type" required>
              <SelectInput
                value={form.product_type}
                onChange={(e) => handleField('product_type', e.target.value)}
              >
                <option value="ready_made">Ready-Made</option>
                <option value="made_to_order">Made-to-Order</option>
                <option value="customizable">Customizable</option>
                <option value="quotation_required">Quotation Required</option>
              </SelectInput>
            </FormField>

            <FormField label="Product Status" required>
              <SelectInput
                value={form.status}
                onChange={(e) => handleField('status', e.target.value)}
              >
                <option value="active">Active</option>
                <option value="draft">Draft</option>
                <option value="inactive">Inactive</option>
                <option value="archived">Archived</option>
              </SelectInput>
            </FormField>

            <div className="grid grid-cols-2 gap-3">
              <FormField label="Selling Price (INR)" required>
                <TextInput
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.selling_price}
                  onChange={(e) => handleField('selling_price', e.target.value)}
                  placeholder="0.00"
                  required
                />
              </FormField>
              <FormField label="Reference / MRP (INR)">
                <TextInput
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.mrp_price}
                  onChange={(e) => handleField('mrp_price', e.target.value)}
                  placeholder="Optional"
                />
              </FormField>
            </div>

            <FormField label="Preparation Lead Time (Hours)" required>
              <TextInput
                type="number"
                min="0"
                value={form.preparation_lead_time_hours}
                onChange={(e) => handleField('preparation_lead_time_hours', e.target.value)}
                required
              />
            </FormField>

            <ToggleSwitch
              checked={form.is_available}
              onChange={(v) => handleField('is_available', v)}
              label="Available for Ordering"
            />

            <ToggleSwitch
              checked={form.track_stock}
              onChange={(v) => handleField('track_stock', v)}
              label="Enable Stock Tracking"
              description="Recommended only for ready-made items, not made-to-order cakes."
            />

            {form.track_stock && (
              <FormField label="Low Stock Alert Threshold">
                <TextInput
                  type="number"
                  min="0"
                  value={form.low_stock_threshold}
                  onChange={(e) => handleField('low_stock_threshold', e.target.value)}
                  placeholder="e.g., 5"
                />
              </FormField>
            )}
          </Card>

          <Card className="space-y-4">
            <h2 className="font-display text-2xl font-semibold text-brand-cocoa">
              Tags &amp; Collections
            </h2>
            <FormField label="Dietary Tags" hint="Comma-separated (only verified claims)">
              <TextInput
                value={form.dietary_tags_text}
                onChange={(e) => handleField('dietary_tags_text', e.target.value)}
                placeholder="Eggless, Nut-Free"
              />
            </FormField>
            <FormField label="Occasion Tags" hint="Comma-separated">
              <TextInput
                value={form.occasion_tags_text}
                onChange={(e) => handleField('occasion_tags_text', e.target.value)}
                placeholder="Birthday, Anniversary"
              />
            </FormField>
            {collections.length > 0 && (
              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-brand-cocoa">Collections</p>
                <div className="space-y-1.5 rounded-xl border border-brand-border bg-white p-3">
                  {collections.map((col) => {
                    const checked = selectedCollections.includes(col.id);
                    return (
                      <label key={col.id} className="flex items-center gap-2 text-xs text-brand-ink">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedCollections((p) => [...p, col.id]);
                            } else {
                              setSelectedCollections((p) => p.filter((x) => x !== col.id));
                            }
                          }}
                        />
                        <span>{col.name}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            )}
            <ToggleSwitch
              checked={form.is_featured}
              onChange={(v) => handleField('is_featured', v)}
              label="Featured Product"
            />
            <ToggleSwitch
              checked={form.is_bestseller}
              onChange={(v) => handleField('is_bestseller', v)}
              label="Bestseller"
            />
            <ToggleSwitch
              checked={form.is_seasonal}
              onChange={(v) => handleField('is_seasonal', v)}
              label="Seasonal Collection"
            />
          </Card>

          <div className="flex gap-3">
            <Button
              variant="secondary"
              className="flex-1"
              onClick={() => navigate('/products')}
            >
              Cancel
            </Button>
            <Button type="submit" loading={saving} className="flex-1">
              {isEditing ? 'Save Product' : 'Create Product'}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
