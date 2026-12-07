import React, { useCallback, useEffect, useState } from 'react';
import { Edit2, Plus, Trash2, Warehouse } from 'lucide-react';
import {
  deleteSupplier,
  fetchSuppliers,
  saveSupplier,
} from '../../services/supplierService';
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
  SearchFilterBar,
} from '../../components/common/UI';
import {
  FormField,
  SelectInput,
  TextArea,
  TextInput,
  ToggleSwitch,
} from '../../components/forms/FormControls';
import { DataTable } from '../../components/tables/DataTable';

const emptyForm = {
  supplier_name: '',
  contact_person: '',
  phone: '',
  email: '',
  address: '',
  supplier_type: 'baking_ingredients',
  materials_supplied: '',
  notes: '',
  is_active: true,
};

export function SuppliersPage() {
  const toast = useToast();
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [supplierType, setSupplierType] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchSuppliers({ search, supplierType });
      setSuppliers(data);
    } catch (err) {
      setError(err.message || 'Unable to load suppliers.');
    } finally {
      setLoading(false);
    }
  }, [search, supplierType]);

  useEffect(() => {
    load();
  }, [load]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveSupplier(editing?.id || null, form);
      toast.success(`Supplier "${form.supplier_name}" saved.`);
      setModalOpen(false);
      await load();
    } catch (err) {
      toast.error(err.message || 'Unable to save supplier.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;
    setDeleting(true);
    try {
      await deleteSupplier(confirmDelete.id);
      toast.success('Supplier removed.');
      setConfirmDelete(null);
      await load();
    } catch (err) {
      toast.error(err.message || 'Unable to delete supplier.');
    } finally {
      setDeleting(false);
    }
  };

  const columns = [
    {
      key: 'supplier_name',
      label: 'Supplier',
      render: (r) => (
        <div>
          <p className="font-semibold text-brand-ink">{r.supplier_name}</p>
          <p className="text-xs text-brand-muted">{r.contact_person || 'No contact name'}</p>
        </div>
      ),
    },
    {
      key: 'supplier_type',
      label: 'Type',
      render: (r) => <Badge tone="blush">{titleCaseEnum(r.supplier_type)}</Badge>,
    },
    {
      key: 'contact',
      label: 'Contact',
      render: (r) => (
        <div className="text-xs">
          <p>{r.phone || '—'}</p>
          <p className="text-brand-muted">{r.email || '—'}</p>
        </div>
      ),
    },
    {
      key: 'materials_supplied',
      label: 'Materials Supplied',
      render: (r) => <span className="text-xs text-brand-muted">{r.materials_supplied || '—'}</span>,
    },
    {
      key: 'is_active',
      label: 'Status',
      render: (r) => (
        <Badge tone={r.is_active ? 'success' : 'warning'}>{r.is_active ? 'Active' : 'Inactive'}</Badge>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (r) => (
        <div className="flex justify-end gap-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setEditing(r);
              setForm({
                supplier_name: r.supplier_name,
                contact_person: r.contact_person || '',
                phone: r.phone || '',
                email: r.email || '',
                address: r.address || '',
                supplier_type: r.supplier_type,
                materials_supplied: r.materials_supplied || '',
                notes: r.notes || '',
                is_active: r.is_active !== false,
              });
              setModalOpen(true);
            }}
          >
            <Edit2 className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="text-error"
            onClick={() => setConfirmDelete(r)}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Vendor Directory"
        title="Suppliers"
        description="Basic directory of verified ingredient, packaging, and decoration suppliers (excludes procurement/AP)."
        actions={
          <Button
            onClick={() => {
              setEditing(null);
              setForm(emptyForm);
              setModalOpen(true);
            }}
          >
            <Plus className="h-4 w-4" />
            Add Supplier
          </Button>
        }
      />

      <SearchFilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search supplier name, contact, or materials..."
      >
        <SelectInput
          value={supplierType}
          onChange={(e) => setSupplierType(e.target.value)}
          className="sm:w-52"
        >
          <option value="">All Supplier Types</option>
          <option value="baking_ingredients">Baking Ingredients</option>
          <option value="packaging">Packaging</option>
          <option value="decoration_materials">Decoration Materials</option>
          <option value="other_supplies">Other Supplies</option>
        </SelectInput>
      </SearchFilterBar>

      <ErrorBanner error={error} onRetry={load} />

      <Card padding="p-0 overflow-hidden">
        {loading ? (
          <LoadingSpinner label="Loading supplier directory..." />
        ) : (
          <div className="p-4 sm:p-5">
            <DataTable
              columns={columns}
              rows={suppliers}
              emptyState={
                <EmptyState
                  icon={Warehouse}
                  title="No Suppliers Added Yet"
                  description="Record your verified bakery ingredient and packaging suppliers here."
                  action={
                    <Button
                      onClick={() => {
                        setEditing(null);
                        setForm(emptyForm);
                        setModalOpen(true);
                      }}
                    >
                      <Plus className="h-4 w-4" />
                      Add First Supplier
                    </Button>
                  }
                />
              }
            />
          </div>
        )}
      </Card>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Supplier' : 'Add Supplier'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField label="Supplier Name" required>
              <TextInput
                value={form.supplier_name}
                onChange={(e) => setForm((p) => ({ ...p, supplier_name: e.target.value }))}
                required
              />
            </FormField>
            <FormField label="Supplier Type" required>
              <SelectInput
                value={form.supplier_type}
                onChange={(e) => setForm((p) => ({ ...p, supplier_type: e.target.value }))}
              >
                <option value="baking_ingredients">Baking Ingredients</option>
                <option value="packaging">Packaging</option>
                <option value="decoration_materials">Decoration Materials</option>
                <option value="other_supplies">Other Supplies</option>
              </SelectInput>
            </FormField>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <FormField label="Contact Person">
              <TextInput
                value={form.contact_person}
                onChange={(e) => setForm((p) => ({ ...p, contact_person: e.target.value }))}
              />
            </FormField>
            <FormField label="Phone">
              <TextInput
                value={form.phone}
                onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
              />
            </FormField>
            <FormField label="Email">
              <TextInput
                type="email"
                value={form.email}
                onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
              />
            </FormField>
          </div>
          <FormField label="Products / Materials Supplied">
            <TextInput
              value={form.materials_supplied}
              onChange={(e) => setForm((p) => ({ ...p, materials_supplied: e.target.value }))}
              placeholder="e.g., Couverture chocolate, cake boxes, edible florals"
            />
          </FormField>
          <FormField label="Address">
            <TextArea
              rows={2}
              value={form.address}
              onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
            />
          </FormField>
          <FormField label="Notes">
            <TextArea
              rows={2}
              value={form.notes}
              onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
            />
          </FormField>
          <ToggleSwitch
            checked={form.is_active}
            onChange={(v) => setForm((p) => ({ ...p, is_active: v }))}
            label="Active Supplier"
          />
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              Save Supplier
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(confirmDelete)}
        onClose={() => setConfirmDelete(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Supplier"
        message={`Delete supplier "${confirmDelete?.supplier_name}"?`}
        confirmLabel="Delete"
      />
    </div>
  );
}
