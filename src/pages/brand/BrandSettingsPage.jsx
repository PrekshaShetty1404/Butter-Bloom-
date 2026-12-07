import React, { useCallback, useEffect, useState } from 'react';
import { Award } from 'lucide-react';
import {
  fetchBrandSettings,
  updateBrandSettings,
  uploadBrandLogo,
} from '../../services/brandService';
import { useToast } from '../../context/ToastContext';
import {
  Button,
  Card,
  ErrorBanner,
  LoadingSpinner,
  PageHeader,
} from '../../components/common/UI';
import {
  FormField,
  SingleImageUpload,
  TextArea,
  TextInput,
} from '../../components/forms/FormControls';
import defaultLogo from '../../assets/butter-and-bloom-logo.png';

export function BrandSettingsPage() {
  const toast = useToast();
  const [brandId, setBrandId] = useState(null);
  const [form, setForm] = useState({
    brand_name: 'Butter & Bloom',
    tagline: 'Bakery • Patisserie • Desserts',
    brand_description: '',
    logo_url: '',
    logo_storage_path: '',
    brand_email: '',
    brand_phone: '',
    whatsapp_number: '',
    address_text: '',
    instagram: '',
    facebook: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const loadBrand = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchBrandSettings();
      setBrandId(data.id);
      setForm({
        brand_name: data.brand_name || 'Butter & Bloom',
        tagline: data.tagline || '',
        brand_description: data.brand_description || '',
        logo_url: data.logo_url || '',
        logo_storage_path: data.logo_storage_path || '',
        brand_email: data.brand_email || '',
        brand_phone: data.brand_phone || '',
        whatsapp_number: data.whatsapp_number || '',
        address_text: data.address_text || '',
        instagram: data.social_links?.instagram || '',
        facebook: data.social_links?.facebook || '',
      });
    } catch (err) {
      setError(err.message || 'Unable to load brand settings.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBrand();
  }, [loadBrand]);

  const handleUploadLogo = async (file) => {
    setUploading(true);
    try {
      const { logoPath, logoUrl } = await uploadBrandLogo(file);
      setForm((p) => ({ ...p, logo_url: logoUrl, logo_storage_path: logoPath }));
      toast.success('Brand logo uploaded.');
    } catch (err) {
      toast.error(err.message || 'Logo upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!brandId) return;
    setSaving(true);
    try {
      await updateBrandSettings(brandId, {
        ...form,
        social_links: {
          instagram: form.instagram.trim(),
          facebook: form.facebook.trim(),
        },
      });
      toast.success('Brand settings updated.');
    } catch (err) {
      toast.error(err.message || 'Unable to save brand settings.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Single-Brand Identity"
        title="Brand Settings"
        description="Manage Butter & Bloom brand identity, official logo, contact details, and social channels."
      />

      <ErrorBanner error={error} onRetry={loadBrand} />

      {loading ? (
        <LoadingSpinner label="Loading brand profile..." />
      ) : (
        <form onSubmit={handleSubmit} className="max-w-3xl space-y-6">
          <Card className="space-y-4">
            <div className="flex items-center gap-3 rounded-xl border border-pink-soft bg-pink-pale/50 p-4">
              <Award className="h-5 w-5 shrink-0 text-brand-deep-rose" />
              <p className="text-xs text-brand-cocoa">
                Butter &amp; Bloom operates strictly as a <strong>single-brand patisserie store</strong>. Multi-brand or marketplace records are disabled.
              </p>
            </div>

            <FormField label="Brand Logo" hint="Leave empty to use the bundled Butter & Bloom artwork.">
              <SingleImageUpload
                imageUrl={form.logo_url || defaultLogo}
                uploading={uploading}
                allowSvg
                onUpload={handleUploadLogo}
                onRemove={
                  form.logo_url
                    ? () => setForm((p) => ({ ...p, logo_url: '', logo_storage_path: '' }))
                    : undefined
                }
                label="Upload New Logo"
              />
            </FormField>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField label="Brand Name" required>
                <TextInput
                  value={form.brand_name}
                  onChange={(e) => setForm((p) => ({ ...p, brand_name: e.target.value }))}
                  required
                />
              </FormField>
              <FormField label="Tagline" required>
                <TextInput
                  value={form.tagline}
                  onChange={(e) => setForm((p) => ({ ...p, tagline: e.target.value }))}
                  required
                />
              </FormField>
            </div>

            <FormField label="Brand Description">
              <TextArea
                rows={3}
                value={form.brand_description}
                onChange={(e) => setForm((p) => ({ ...p, brand_description: e.target.value }))}
                placeholder="Warm, accurate description of your artisan bakery..."
              />
            </FormField>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <FormField label="Brand Email">
                <TextInput
                  type="email"
                  value={form.brand_email}
                  onChange={(e) => setForm((p) => ({ ...p, brand_email: e.target.value }))}
                  placeholder="hello@butterandbloom.in"
                />
              </FormField>
              <FormField label="Phone">
                <TextInput
                  value={form.brand_phone}
                  onChange={(e) => setForm((p) => ({ ...p, brand_phone: e.target.value }))}
                  placeholder="+91 ..."
                />
              </FormField>
              <FormField label="WhatsApp Number">
                <TextInput
                  value={form.whatsapp_number}
                  onChange={(e) => setForm((p) => ({ ...p, whatsapp_number: e.target.value }))}
                  placeholder="+91 ..."
                />
              </FormField>
            </div>

            <FormField label="Bakery Address (Udupi)">
              <TextArea
                rows={2}
                value={form.address_text}
                onChange={(e) => setForm((p) => ({ ...p, address_text: e.target.value }))}
                placeholder="Enter confirmed Udupi address when finalized"
              />
            </FormField>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField label="Instagram URL">
                <TextInput
                  value={form.instagram}
                  onChange={(e) => setForm((p) => ({ ...p, instagram: e.target.value }))}
                  placeholder="https://instagram.com/..."
                />
              </FormField>
              <FormField label="Facebook URL">
                <TextInput
                  value={form.facebook}
                  onChange={(e) => setForm((p) => ({ ...p, facebook: e.target.value }))}
                  placeholder="https://facebook.com/..."
                />
              </FormField>
            </div>

            <div className="flex justify-end pt-2">
              <Button type="submit" loading={saving}>
                Save Brand Settings
              </Button>
            </div>
          </Card>
        </form>
      )}
    </div>
  );
}
