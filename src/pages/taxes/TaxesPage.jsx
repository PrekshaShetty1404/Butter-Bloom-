import React, { useCallback, useEffect, useState } from 'react';
import { AlertTriangle, Edit2, Plus, ReceiptText, Trash2 } from 'lucide-react';
import {
  deleteTaxCategory,
  deleteTaxConfiguration,
  fetchTaxData,
  saveTaxCategory,
  saveTaxConfiguration,
} from '../../services/taxService';
import { titleCaseEnum } from '../../lib/formatters';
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

export function TaxesPage() {
  const toast = useToast();
  const [categories, setCategories] = useState([]);
  const [configs, setConfigs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [catModal, setCatModal] = useState(null);
  const [catForm, setCatForm] = useState({ name: '', code: '', hsn_sac_code: '', description: '', is_active: false });

  const [cfgModal, setCfgModal] = useState(null);
  const [cfgForm, setCfgForm] = useState({
    tax_category_id: '',
    tax_name: '',
    cgst_rate: 0,
    sgst_rate: 0,
    igst_rate: 0,
    is_tax_inclusive: false,
    applicability: 'all_products',
    effective_from: '',
    effective_until: '',
    owner_approved: false,
    is_active: false,
    notes: '',
  });
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchTaxData();
      setCategories(data.categories);
      setConfigs(data.configurations);
    } catch (err) {
      setError(err.message || 'Unable to load tax configuration.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleSaveCat = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveTaxCategory(catModal?.id || null, catForm);
      toast.success('Tax category saved.');
      setCatModal(null);
      await load();
    } catch (err) {
      toast.error(err.message || 'Unable to save tax category.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveCfg = async (e) => {
    e.preventDefault();
    if (cfgForm.is_active && !cfgForm.owner_approved) {
      toast.error('Tax configuration cannot be activated without explicit Owner Approval confirmation.');
      return;
    }
    setSaving(true);
    try {
      await saveTaxConfiguration(cfgModal?.id || null, cfgForm);
      toast.success('Tax rule saved.');
      setCfgModal(null);
      await load();
    } catch (err) {
      toast.error(err.message || 'Unable to save tax rule.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Configurable Compliance"
        title="GST & Tax Configuration"
        description="Prepare CGST, SGST, and IGST structures. Tax collection remains inactive until GST registration and rates are confirmed by the owner."
        actions={
          <div className="flex flex-wrap gap-2">
            <Button
              variant="secondary"
              onClick={() => {
                setCatForm({ name: '', code: '', hsn_sac_code: '', description: '', is_active: false });
                setCatModal({});
              }}
            >
              <Plus className="h-4 w-4" />
              Add Tax Category
            </Button>
            <Button
              disabled={categories.length === 0}
              onClick={() => {
                setCfgForm({
                  tax_category_id: categories[0]?.id || '',
                  tax_name: '',
                  cgst_rate: 0,
                  sgst_rate: 0,
                  igst_rate: 0,
                  is_tax_inclusive: false,
                  applicability: 'all_products',
                  effective_from: '',
                  effective_until: '',
                  owner_approved: false,
                  is_active: false,
                  notes: '',
                });
                setCfgModal({});
              }}
            >
              <Plus className="h-4 w-4" />
              Add Tax Rule
            </Button>
          </div>
        }
      />

      <div className="flex items-start gap-3 rounded-xl border border-[#9A641F]/35 bg-[#9A641F]/8 p-4 text-xs text-[#6B4310]">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#9A641F]" />
        <div>
          <p className="font-semibold">GST Registration &amp; Tax Treatment Pending Confirmation</p>
          <p className="mt-0.5 leading-relaxed">
            No GST rates have been assumed or pre-seeded. Do not mark a tax rule as Owner-Approved or Active until your tax adviser confirms Butter &amp; Bloom&apos;s GST registration status and applicable HSN/SAC rates.
          </p>
        </div>
      </div>

      <ErrorBanner error={error} onRetry={load} />

      {loading ? (
        <LoadingSpinner label="Loading tax setup..." />
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card className="space-y-4">
            <h2 className="font-display text-2xl font-semibold text-brand-cocoa">Tax Categories</h2>
            {categories.length === 0 ? (
              <EmptyState
                icon={ReceiptText}
                title="No Tax Categories Defined"
                description="Create tax categories (with HSN/SAC placeholders) when ready."
              />
            ) : (
              <div className="divide-y divide-brand-border rounded-xl border border-brand-border bg-white">
                {categories.map((c) => (
                  <div key={c.id} className="flex items-center justify-between p-3 text-xs">
                    <div>
                      <p className="font-semibold text-brand-ink">
                        {c.name} <span className="text-brand-muted">({c.code})</span>
                      </p>
                      <p className="text-brand-muted">HSN/SAC: {c.hsn_sac_code || 'Not set'}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge tone={c.is_active ? 'success' : 'warning'}>
                        {c.is_active ? 'Active' : 'Inactive'}
                      </Badge>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setCatForm({
                            name: c.name,
                            code: c.code,
                            hsn_sac_code: c.hsn_sac_code || '',
                            description: c.description || '',
                            is_active: Boolean(c.is_active),
                          });
                          setCatModal(c);
                        }}
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-error"
                        onClick={async () => {
                          await deleteTaxCategory(c.id);
                          toast.success('Tax category deleted.');
                          await load();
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

          <Card className="space-y-4">
            <h2 className="font-display text-2xl font-semibold text-brand-cocoa">
              CGST / SGST / IGST Rules
            </h2>
            {configs.length === 0 ? (
              <EmptyState
                icon={ReceiptText}
                title="No Tax Rules Configured"
                description="Add a tax rule only after confirming tax requirements."
              />
            ) : (
              <div className="divide-y divide-brand-border rounded-xl border border-brand-border bg-white">
                {configs.map((cfg) => (
                  <div key={cfg.id} className="flex items-start justify-between gap-3 p-3 text-xs">
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-semibold text-brand-ink">{cfg.tax_name}</span>
                        <Badge tone={cfg.owner_approved ? 'success' : 'warning'}>
                          {cfg.owner_approved ? 'Owner Approved' : 'Unapproved'}
                        </Badge>
                        <Badge tone={cfg.is_active ? 'success' : 'neutral'}>
                          {cfg.is_active ? 'Active' : 'Inactive'}
                        </Badge>
                      </div>
                      <p className="mt-1 text-brand-muted">
                        CGST: {cfg.cgst_rate}% · SGST: {cfg.sgst_rate}% · IGST: {cfg.igst_rate}% ·{' '}
                        {cfg.is_tax_inclusive ? 'Tax-Inclusive' : 'Tax-Exclusive'} ·{' '}
                        {titleCaseEnum(cfg.applicability)}
                      </p>
                    </div>
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setCfgForm({
                            tax_category_id: cfg.tax_category_id,
                            tax_name: cfg.tax_name,
                            cgst_rate: cfg.cgst_rate,
                            sgst_rate: cfg.sgst_rate,
                            igst_rate: cfg.igst_rate,
                            is_tax_inclusive: Boolean(cfg.is_tax_inclusive),
                            applicability: cfg.applicability,
                            effective_from: cfg.effective_from || '',
                            effective_until: cfg.effective_until || '',
                            owner_approved: Boolean(cfg.owner_approved),
                            is_active: Boolean(cfg.is_active),
                            notes: cfg.notes || '',
                          });
                          setCfgModal(cfg);
                        }}
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-error"
                        onClick={async () => {
                          await deleteTaxConfiguration(cfg.id);
                          toast.success('Tax rule removed.');
                          await load();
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

      <Modal
        open={Boolean(catModal)}
        onClose={() => setCatModal(null)}
        title={catModal?.id ? 'Edit Tax Category' : 'Add Tax Category'}
      >
        <form onSubmit={handleSaveCat} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField label="Category Name" required>
              <TextInput
                value={catForm.name}
                onChange={(e) => setCatForm((p) => ({ ...p, name: e.target.value }))}
                required
              />
            </FormField>
            <FormField label="HSN / SAC Code">
              <TextInput
                value={catForm.hsn_sac_code}
                onChange={(e) => setCatForm((p) => ({ ...p, hsn_sac_code: e.target.value }))}
              />
            </FormField>
          </div>
          <FormField label="Description">
            <TextArea
              rows={2}
              value={catForm.description}
              onChange={(e) => setCatForm((p) => ({ ...p, description: e.target.value }))}
            />
          </FormField>
          <ToggleSwitch
            checked={catForm.is_active}
            onChange={(v) => setCatForm((p) => ({ ...p, is_active: v }))}
            label="Category Active"
          />
          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setCatModal(null)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              Save Tax Category
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(cfgModal)}
        onClose={() => setCfgModal(null)}
        title={cfgModal?.id ? 'Edit Tax Rule' : 'Add Tax Rule'}
      >
        <form onSubmit={handleSaveCfg} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField label="Tax Category" required>
              <SelectInput
                value={cfgForm.tax_category_id}
                onChange={(e) => setCfgForm((p) => ({ ...p, tax_category_id: e.target.value }))}
                required
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </SelectInput>
            </FormField>
            <FormField label="Tax Rule Name" required>
              <TextInput
                value={cfgForm.tax_name}
                onChange={(e) => setCfgForm((p) => ({ ...p, tax_name: e.target.value }))}
                required
              />
            </FormField>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <FormField label="CGST (%)">
              <TextInput
                type="number"
                min="0"
                max="100"
                step="0.01"
                value={cfgForm.cgst_rate}
                onChange={(e) => setCfgForm((p) => ({ ...p, cgst_rate: e.target.value }))}
              />
            </FormField>
            <FormField label="SGST (%)">
              <TextInput
                type="number"
                min="0"
                max="100"
                step="0.01"
                value={cfgForm.sgst_rate}
                onChange={(e) => setCfgForm((p) => ({ ...p, sgst_rate: e.target.value }))}
              />
            </FormField>
            <FormField label="IGST (%)">
              <TextInput
                type="number"
                min="0"
                max="100"
                step="0.01"
                value={cfgForm.igst_rate}
                onChange={(e) => setCfgForm((p) => ({ ...p, igst_rate: e.target.value }))}
              />
            </FormField>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <FormField label="Applicability">
              <SelectInput
                value={cfgForm.applicability}
                onChange={(e) => setCfgForm((p) => ({ ...p, applicability: e.target.value }))}
              >
                <option value="all_products">All Products</option>
                <option value="specific_categories">Specific Categories</option>
                <option value="specific_products">Specific Products</option>
                <option value="delivery_charges">Delivery Charges</option>
              </SelectInput>
            </FormField>
            <FormField label="Effective From">
              <TextInput
                type="date"
                value={cfgForm.effective_from}
                onChange={(e) => setCfgForm((p) => ({ ...p, effective_from: e.target.value }))}
              />
            </FormField>
            <FormField label="Effective Until">
              <TextInput
                type="date"
                value={cfgForm.effective_until}
                onChange={(e) => setCfgForm((p) => ({ ...p, effective_until: e.target.value }))}
              />
            </FormField>
          </div>
          <ToggleSwitch
            checked={cfgForm.is_tax_inclusive}
            onChange={(v) => setCfgForm((p) => ({ ...p, is_tax_inclusive: v }))}
            label="Prices are Tax-Inclusive"
          />
          <ToggleSwitch
            checked={cfgForm.owner_approved}
            onChange={(v) =>
              setCfgForm((p) => ({ ...p, owner_approved: v, is_active: v ? p.is_active : false }))
            }
            label="Confirmed & Approved by Bakery Owner / Tax Adviser"
          />
          <ToggleSwitch
            checked={cfgForm.is_active}
            disabled={!cfgForm.owner_approved}
            onChange={(v) => setCfgForm((p) => ({ ...p, is_active: v }))}
            label="Activate Tax Rule"
            description="Requires Owner Approval confirmation above."
          />
          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setCfgModal(null)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              Save Tax Rule
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
