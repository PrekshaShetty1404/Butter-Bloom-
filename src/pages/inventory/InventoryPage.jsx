import React, { useCallback, useEffect, useState } from 'react';
import { ArrowUpDown, Boxes, History } from 'lucide-react';
import {
  adjustProductStock,
  fetchInventoryOverview,
  fetchStockMovements,
} from '../../services/inventoryService';
import { formatDateTime, titleCaseEnum } from '../../lib/formatters';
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

export function InventoryPage() {
  const toast = useToast();
  const [tab, setTab] = useState('stock');
  const [rows, setRows] = useState([]);
  const [movements, setMovements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [adjustModal, setAdjustModal] = useState(null);
  const [adjForm, setAdjForm] = useState({
    movementType: 'restock',
    quantityChange: 0,
    reason: '',
    isTrackingEnabled: true,
    lowStockThreshold: '',
  });
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [invRows, movRows] = await Promise.all([
        fetchInventoryOverview(),
        fetchStockMovements(75),
      ]);
      setRows(invRows);
      setMovements(movRows);
    } catch (err) {
      setError(err.message || 'Unable to load inventory.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openAdjust = (row) => {
    setAdjustModal(row);
    setAdjForm({
      movementType: row.inventory ? 'restock' : 'initial_set',
      quantityChange: 0,
      reason: '',
      isTrackingEnabled: row.is_tracking_enabled,
      lowStockThreshold: row.low_stock_threshold ?? '',
    });
  };

  const handleAdjustSubmit = async (e) => {
    e.preventDefault();
    if (!adjustModal) return;
    if (!adjForm.reason.trim()) {
      toast.error('Please enter a reason for this stock adjustment.');
      return;
    }
    setSaving(true);
    try {
      await adjustProductStock({
        productId: adjustModal.product.id,
        movementType: adjForm.movementType,
        quantityChange: adjForm.quantityChange,
        reason: adjForm.reason,
        isTrackingEnabled: adjForm.isTrackingEnabled,
        lowStockThreshold: adjForm.lowStockThreshold,
      });
      toast.success(`Stock updated for "${adjustModal.product.name}".`);
      setAdjustModal(null);
      await load();
    } catch (err) {
      toast.error(err.message || 'Stock adjustment failed.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Product Availability"
        title="Inventory & Stock"
        description="Manage ready-made product stock with atomic negative-stock prevention. Made-to-order cakes use lead times & daily baking capacity instead."
      />

      <div className="inline-flex rounded-xl border border-brand-border bg-brand-warm-white p-1">
        <button
          type="button"
          onClick={() => setTab('stock')}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold ${
            tab === 'stock' ? 'bg-pink-pale text-brand-deep-rose' : 'text-brand-muted'
          }`}
        >
          <Boxes className="h-4 w-4" />
          Product Stock Levels
        </button>
        <button
          type="button"
          onClick={() => setTab('movements')}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold ${
            tab === 'movements' ? 'bg-pink-pale text-brand-deep-rose' : 'text-brand-muted'
          }`}
        >
          <History className="h-4 w-4" />
          Stock Movement Log ({movements.length})
        </button>
      </div>

      <ErrorBanner error={error} onRetry={load} />

      {loading ? (
        <LoadingSpinner label="Loading inventory records..." />
      ) : tab === 'stock' ? (
        <Card padding="p-0 overflow-hidden">
          {rows.length === 0 ? (
            <EmptyState
              icon={Boxes}
              title="No Products in Catalogue"
              description="Add ready-made or made-to-order products first to manage stock tracking."
            />
          ) : (
            <div className="overflow-x-auto p-4 sm:p-5">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-brand-border text-[11px] uppercase text-brand-muted">
                    <th className="py-2.5 pr-4">Product</th>
                    <th className="py-2.5 pr-4">Order Model</th>
                    <th className="py-2.5 pr-4">Tracking</th>
                    <th className="py-2.5 pr-4">On Hand</th>
                    <th className="py-2.5 pr-4">Threshold</th>
                    <th className="py-2.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-border/70">
                  {rows.map((row) => {
                    const isLow =
                      row.is_tracking_enabled &&
                      row.low_stock_threshold !== null &&
                      row.quantity_on_hand <= row.low_stock_threshold;
                    return (
                      <tr key={row.product.id}>
                        <td className="py-3 pr-4">
                          <p className="font-semibold text-brand-ink">{row.product.name}</p>
                          <p className="text-xs text-brand-muted">{row.product.sku || 'No SKU'}</p>
                        </td>
                        <td className="py-3 pr-4">
                          <Badge tone="neutral">{titleCaseEnum(row.product.product_type)}</Badge>
                        </td>
                        <td className="py-3 pr-4">
                          <Badge tone={row.is_tracking_enabled ? 'blush' : 'neutral'}>
                            {row.is_tracking_enabled ? 'Tracked' : 'Made-to-Order / Untracked'}
                          </Badge>
                        </td>
                        <td className="py-3 pr-4 font-semibold">
                          {row.is_tracking_enabled ? (
                            <span className={isLow ? 'text-error' : 'text-brand-cocoa'}>
                              {row.quantity_on_hand} {isLow && '(Low)'}
                            </span>
                          ) : (
                            '—'
                          )}
                        </td>
                        <td className="py-3 pr-4 text-xs text-brand-muted">
                          {row.low_stock_threshold ?? '—'}
                        </td>
                        <td className="py-3 text-right">
                          <Button size="sm" variant="secondary" onClick={() => openAdjust(row)}>
                            <ArrowUpDown className="h-3.5 w-3.5" />
                            Adjust
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      ) : (
        <Card padding="p-0 overflow-hidden">
          {movements.length === 0 ? (
            <EmptyState
              icon={History}
              title="No Stock Movements Yet"
              description="Every stock adjustment records before/after quantities, reason, and administrator actor here."
            />
          ) : (
            <div className="overflow-x-auto p-4 sm:p-5">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-brand-border text-[11px] uppercase text-brand-muted">
                    <th className="py-2 pr-3">Date</th>
                    <th className="py-2 pr-3">Product</th>
                    <th className="py-2 pr-3">Type</th>
                    <th className="py-2 pr-3">Change</th>
                    <th className="py-2 pr-3">Before → After</th>
                    <th className="py-2 pr-3">Reason</th>
                    <th className="py-2">By</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-border/70">
                  {movements.map((m) => (
                    <tr key={m.id}>
                      <td className="py-2.5 pr-3 text-brand-muted">{formatDateTime(m.created_at)}</td>
                      <td className="py-2.5 pr-3 font-medium text-brand-ink">
                        {m.product?.name || '—'}
                      </td>
                      <td className="py-2.5 pr-3">
                        <Badge tone="neutral">{titleCaseEnum(m.movement_type)}</Badge>
                      </td>
                      <td
                        className={`py-2.5 pr-3 font-bold ${
                          m.quantity_change >= 0 ? 'text-success' : 'text-error'
                        }`}
                      >
                        {m.quantity_change >= 0 ? `+${m.quantity_change}` : m.quantity_change}
                      </td>
                      <td className="py-2.5 pr-3">
                        {m.quantity_before} → <strong>{m.quantity_after}</strong>
                      </td>
                      <td className="py-2.5 pr-3 text-brand-muted">{m.reason}</td>
                      <td className="py-2.5 text-brand-muted">{m.actor?.email || 'System'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      )}

      <Modal
        open={Boolean(adjustModal)}
        onClose={() => setAdjustModal(null)}
        title={`Adjust Stock: ${adjustModal?.product?.name || ''}`}
        subtitle={`Current On Hand: ${adjustModal?.quantity_on_hand ?? 0}`}
      >
        <form onSubmit={handleAdjustSubmit} className="space-y-4">
          <ToggleSwitch
            checked={adjForm.isTrackingEnabled}
            onChange={(v) => setAdjForm((p) => ({ ...p, isTrackingEnabled: v }))}
            label="Enable Stock Tracking"
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField label="Movement Type" required>
              <SelectInput
                value={adjForm.movementType}
                onChange={(e) => setAdjForm((p) => ({ ...p, movementType: e.target.value }))}
              >
                <option value="initial_set">Set Exact Quantity</option>
                <option value="restock">Restock (+)</option>
                <option value="adjustment_in">Adjustment In (+)</option>
                <option value="adjustment_out">Adjustment Out (-)</option>
                <option value="damage_waste">Damage / Spoilage (-)</option>
              </SelectInput>
            </FormField>
            <FormField
              label={
                adjForm.movementType === 'initial_set'
                  ? 'New Exact Quantity'
                  : 'Quantity Delta (use negative for deductions)'
              }
              required
            >
              <TextInput
                type="number"
                value={adjForm.quantityChange}
                onChange={(e) => setAdjForm((p) => ({ ...p, quantityChange: e.target.value }))}
                required
              />
            </FormField>
          </div>

          <FormField label="Low Stock Alert Threshold (Optional)">
            <TextInput
              type="number"
              min="0"
              value={adjForm.lowStockThreshold}
              onChange={(e) => setAdjForm((p) => ({ ...p, lowStockThreshold: e.target.value }))}
            />
          </FormField>

          <FormField label="Reason for Adjustment" required>
            <TextInput
              value={adjForm.reason}
              onChange={(e) => setAdjForm((p) => ({ ...p, reason: e.target.value }))}
              placeholder="e.g., Fresh morning batch baked / Damaged box"
              required
            />
          </FormField>

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={() => setAdjustModal(null)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              Apply Stock Adjustment
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
