import React, { useCallback, useEffect, useState } from 'react';
import { Edit2, FileText, Plus, Trash2 } from 'lucide-react';
import {
  deleteWebsiteContent,
  fetchWebsiteContent,
  saveWebsiteContent,
  uploadContentImage,
} from '../../services/contentService';
import { titleCaseEnum } from '../../lib/formatters';
import { useToast } from '../../context/ToastContext';
import {
  Badge,
  Button,
  Card,
  ConfirmDialog,
  EmptyState,
  ErrorBanner,
  LoadingSpinner,
  Modal,
  PageHeader,
} from '../../components/common/UI';
import {
  FormField,
  SelectInput,
  SingleImageUpload,
  TextArea,
  TextInput,
  ToggleSwitch,
} from '../../components/forms/FormControls';

const SECTION_TYPES = [
  'hero_banner',
  'promotional_section',
  'about_us',
  'brand_story',
  'contact_details',
  'faq',
  'policy',
  'gallery_item',
  'featured_collection',
  'seasonal_content',
];

const emptyForm = {
  section_type: 'hero_banner',
  content_key: '',
  title: '',
  subtitle: '',
  description: '',
  body_content: '',
  image_url: '',
  image_storage_path: '',
  cta_label: '',
  cta_destination: '',
  display_order: 0,
  is_active: false,
  publish_from: '',
  publish_until: '',
};

export function ContentPage() {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [filterType, setFilterType] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetchWebsiteContent();
      setItems(res);
    } catch (err) {
      setError(err.message || 'Unable to load website content.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = filterType ? items.filter((i) => i.section_type === filterType) : items;

  const handleUpload = async (file) => {
    setUploading(true);
    try {
      const { imageUrl, imageStoragePath } = await uploadContentImage(file);
      setForm((p) => ({ ...p, image_url: imageUrl, image_storage_path: imageStoragePath }));
      toast.success('Content image uploaded.');
    } catch (err) {
      toast.error(err.message || 'Image upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveWebsiteContent(editing?.id || null, form);
      toast.success('Content block saved.');
      setModalOpen(false);
      await load();
    } catch (err) {
      toast.error(err.message || 'Unable to save content block.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Storefront CMS"
        title="Banners & Website Content"
        description="Manage homepage banners, brand story, FAQs, policies, gallery items, and seasonal content for Phase 3 storefront rendering."
        actions={
          <Button
            onClick={() => {
              setEditing(null);
              setForm(emptyForm);
              setModalOpen(true);
            }}
          >
            <Plus className="h-4 w-4" />
            Add Content Block
          </Button>
        }
      />

      <div className="flex flex-wrap items-center gap-3">
        <SelectInput
          aria-label="Filter by content section"
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
          className="sm:w-64"
        >
          <option value="">All Content Sections ({items.length})</option>
          {SECTION_TYPES.map((t) => (
            <option key={t} value={t}>
              {titleCaseEnum(t)}
            </option>
          ))}
        </SelectInput>
      </div>

      <ErrorBanner error={error} onRetry={load} />

      <Card padding="p-0 overflow-hidden">
        {loading ? (
          <LoadingSpinner label="Loading content blocks..." />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={FileText}
            title="No Content Blocks Yet"
            description="Create approved homepage banners, About Us copy, FAQs, and bakery policies when ready."
            action={
              <Button
                onClick={() => {
                  setEditing(null);
                  setForm(emptyForm);
                  setModalOpen(true);
                }}
              >
                <Plus className="h-4 w-4" />
                Add First Content Block
              </Button>
            }
          />
        ) : (
          <div className="divide-y divide-brand-border">
            {filtered.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center"
              >
                <div className="flex items-center gap-3.5">
                  {item.image_url ? (
                    <img
                      src={item.image_url}
                      alt={item.title}
                      className="h-14 w-20 rounded-lg border border-brand-border object-cover"
                    />
                  ) : (
                    <div className="flex h-14 w-20 items-center justify-center rounded-lg border border-brand-border bg-pink-pale/50 text-brand-deep-rose">
                      <FileText className="h-5 w-5" />
                    </div>
                  )}
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-brand-ink">{item.title}</span>
                      <Badge tone="blush">{titleCaseEnum(item.section_type)}</Badge>
                      <Badge tone={item.is_active ? 'success' : 'warning'}>
                        {item.is_active ? 'Active' : 'Draft / Inactive'}
                      </Badge>
                    </div>
                    <p className="mt-0.5 text-xs text-brand-muted">
                      Key: <code>{item.content_key}</code> · Order: {item.display_order}
                    </p>
                  </div>
                </div>
                <div className="flex gap-1 self-end sm:self-center">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      setEditing(item);
                      setForm({
                        section_type: item.section_type,
                        content_key: item.content_key,
                        title: item.title,
                        subtitle: item.subtitle || '',
                        description: item.description || '',
                        body_content: item.body_content || '',
                        image_url: item.image_url || '',
                        image_storage_path: item.image_storage_path || '',
                        cta_label: item.cta_label || '',
                        cta_destination: item.cta_destination || '',
                        display_order: item.display_order ?? 0,
                        is_active: Boolean(item.is_active),
                        publish_from: item.publish_from ? item.publish_from.slice(0, 16) : '',
                        publish_until: item.publish_until ? item.publish_until.slice(0, 16) : '',
                      });
                      setModalOpen(true);
                    }}
                  >
                    <Edit2 className="h-3.5 w-3.5" />
                    Edit
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-error"
                    onClick={() => setConfirmDelete(item)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Content Block' : 'Add Content Block'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField label="Section Type" required>
              <SelectInput
                value={form.section_type}
                onChange={(e) => setForm((p) => ({ ...p, section_type: e.target.value }))}
              >
                {SECTION_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {titleCaseEnum(t)}
                  </option>
                ))}
              </SelectInput>
            </FormField>
            <FormField label="Display Order">
              <TextInput
                type="number"
                min="0"
                value={form.display_order}
                onChange={(e) => setForm((p) => ({ ...p, display_order: e.target.value }))}
              />
            </FormField>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField label="Title / Question" required>
              <TextInput
                value={form.title}
                onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                required
              />
            </FormField>
            <FormField label="Subtitle">
              <TextInput
                value={form.subtitle}
                onChange={(e) => setForm((p) => ({ ...p, subtitle: e.target.value }))}
              />
            </FormField>
          </div>
          <FormField label="Summary / Short Description">
            <TextArea
              rows={2}
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
            />
          </FormField>
          <FormField label="Full Body / Policy / FAQ Answer">
            <TextArea
              rows={4}
              value={form.body_content}
              onChange={(e) => setForm((p) => ({ ...p, body_content: e.target.value }))}
            />
          </FormField>
          <FormField label="Section Image">
            <SingleImageUpload
              imageUrl={form.image_url}
              uploading={uploading}
              onUpload={handleUpload}
              onRemove={() => setForm((p) => ({ ...p, image_url: '', image_storage_path: '' }))}
            />
          </FormField>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField label="CTA Label">
              <TextInput
                value={form.cta_label}
                onChange={(e) => setForm((p) => ({ ...p, cta_label: e.target.value }))}
                placeholder="e.g., Explore Cakes"
              />
            </FormField>
            <FormField label="CTA Destination">
              <TextInput
                value={form.cta_destination}
                onChange={(e) => setForm((p) => ({ ...p, cta_destination: e.target.value }))}
                placeholder="/shop/cakes"
              />
            </FormField>
          </div>
          <ToggleSwitch
            checked={form.is_active}
            onChange={(v) => setForm((p) => ({ ...p, is_active: v }))}
            label="Active / Published"
          />
          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              Save Content
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(confirmDelete)}
        onClose={() => setConfirmDelete(null)}
        onConfirm={async () => {
          await deleteWebsiteContent(confirmDelete.id);
          toast.success('Content deleted.');
          setConfirmDelete(null);
          await load();
        }}
        title="Delete Content Block"
        message={`Delete "${confirmDelete?.title}"?`}
        confirmLabel="Delete"
      />
    </div>
  );
}
