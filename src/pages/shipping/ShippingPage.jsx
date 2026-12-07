import React, { useCallback, useEffect, useState } from 'react';
import { CalendarOff, Clock, MapPin, Plus, Trash2, Truck } from 'lucide-react';
import {
  deleteDeliveryArea,
  deleteHoliday,
  deletePickupLocation,
  deleteTimeSlot,
  fetchShippingData,
  saveCapacityOverride,
  saveDeliveryArea,
  saveHoliday,
  savePickupLocation,
  saveTimeSlot,
} from '../../services/shippingService';
import { formatCurrency, formatDate, titleCaseEnum } from '../../lib/formatters';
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

export function ShippingPage() {
  const toast = useToast();
  const [tab, setTab] = useState('areas');
  const [data, setData] = useState({
    deliveryAreas: [],
    pickupLocations: [],
    timeSlots: [],
    holidays: [],
    capacityOverrides: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const [areaModal, setAreaModal] = useState(null);
  const [areaForm, setAreaForm] = useState({
    region_name: 'Udupi',
    city: 'Udupi',
    locality_name: '',
    pincode: '',
    delivery_fee: 0,
    free_delivery_threshold: '',
    min_order_value: 0,
    is_active: true,
  });

  const [pickupModal, setPickupModal] = useState(null);
  const [pickupForm, setPickupForm] = useState({
    location_name: 'Butter & Bloom Bakery Pickup',
    address_line_1: '',
    address_line_2: '',
    city: 'Udupi',
    state: 'Karnataka',
    pincode: '',
    phone: '',
    instructions: '',
    is_default: true,
    is_active: true,
  });

  const [slotModal, setSlotModal] = useState(null);
  const [slotForm, setSlotForm] = useState({
    label: '',
    start_time: '10:00',
    end_time: '13:00',
    fulfilment_type: 'both',
    max_orders: '',
    is_active: true,
  });

  const [holidayForm, setHolidayForm] = useState({
    unavailable_date: '',
    reason: '',
    block_delivery: true,
    block_pickup: true,
  });

  const [capForm, setCapForm] = useState({ capacity_date: '', max_orders: '', notes: '' });

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetchShippingData();
      setData(res);
    } catch (err) {
      setError(err.message || 'Unable to load shipping and pickup configuration.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleSaveArea = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveDeliveryArea(areaModal?.id || null, areaForm);
      toast.success('Delivery area saved.');
      setAreaModal(null);
      await load();
    } catch (err) {
      toast.error(err.message || 'Unable to save delivery area.');
    } finally {
      setSaving(false);
    }
  };

  const handleSavePickup = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await savePickupLocation(pickupModal?.id || null, pickupForm);
      toast.success('Pickup location saved.');
      setPickupModal(null);
      await load();
    } catch (err) {
      toast.error(err.message || 'Unable to save pickup location.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveSlot = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveTimeSlot(slotModal?.id || null, slotForm);
      toast.success('Time slot saved.');
      setSlotModal(null);
      await load();
    } catch (err) {
      toast.error(err.message || 'Unable to save time slot.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Udupi Fulfilment"
        title="Shipping & Pickup Settings"
        description="Configure Udupi delivery areas, bakery pickup locations, delivery/pickup time slots, holidays, and daily baking capacity overrides."
      />

      <div className="flex flex-wrap gap-1.5 rounded-xl border border-brand-border bg-brand-warm-white p-1.5">
        {[
          { key: 'areas', label: `Delivery Areas (${data.deliveryAreas.length})`, icon: Truck },
          { key: 'pickup', label: `Pickup Locations (${data.pickupLocations.length})`, icon: MapPin },
          { key: 'slots', label: `Time Slots (${data.timeSlots.length})`, icon: Clock },
          { key: 'holidays', label: `Holidays & Capacity (${data.holidays.length})`, icon: CalendarOff },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold ${
                tab === t.key ? 'bg-pink-pale text-brand-deep-rose' : 'text-brand-muted'
              }`}
            >
              <Icon className="h-4 w-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      <ErrorBanner error={error} onRetry={load} />

      {loading ? (
        <LoadingSpinner label="Loading fulfilment settings..." />
      ) : tab === 'areas' ? (
        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-semibold text-brand-cocoa">
              Local &amp; Regional Delivery Areas
            </h2>
            <Button
              size="sm"
              onClick={() => {
                setAreaForm({
                  region_name: 'Udupi',
                  city: 'Udupi',
                  locality_name: '',
                  pincode: '',
                  delivery_fee: 0,
                  free_delivery_threshold: '',
                  min_order_value: 0,
                  is_active: true,
                });
                setAreaModal({});
              }}
            >
              <Plus className="h-4 w-4" />
              Add Locality
            </Button>
          </div>
          {data.deliveryAreas.length === 0 ? (
            <EmptyState
              icon={Truck}
              title="No Delivery Areas Configured"
              description="Add confirmed serviceable Udupi localities, pincodes, and delivery charges."
            />
          ) : (
            <div className="divide-y divide-brand-border rounded-xl border border-brand-border bg-white">
              {data.deliveryAreas.map((a) => (
                <div key={a.id} className="flex flex-wrap items-center justify-between gap-3 p-3.5 text-xs">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-brand-ink">
                        {a.locality_name}, {a.city}
                      </span>
                      {a.pincode && <Badge tone="neutral">{a.pincode}</Badge>}
                      <Badge tone={a.is_active ? 'success' : 'warning'}>
                        {a.is_active ? 'Active' : 'Inactive'}
                      </Badge>
                    </div>
                    <p className="mt-1 text-brand-muted">
                      Fee: {formatCurrency(a.delivery_fee)} · Min Order:{' '}
                      {formatCurrency(a.min_order_value)}
                      {a.free_delivery_threshold !== null &&
                        ` · Free above ${formatCurrency(a.free_delivery_threshold)}`}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => {
                        setAreaForm({
                          region_name: a.region_name,
                          city: a.city,
                          locality_name: a.locality_name,
                          pincode: a.pincode || '',
                          delivery_fee: a.delivery_fee,
                          free_delivery_threshold: a.free_delivery_threshold ?? '',
                          min_order_value: a.min_order_value,
                          is_active: a.is_active !== false,
                        });
                        setAreaModal(a);
                      }}
                    >
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-error"
                      onClick={async () => {
                        await deleteDeliveryArea(a.id);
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
      ) : tab === 'pickup' ? (
        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-semibold text-brand-cocoa">
              Bakery Pickup Locations
            </h2>
            <Button
              size="sm"
              onClick={() => {
                setPickupForm({
                  location_name: 'Butter & Bloom Bakery Pickup',
                  address_line_1: '',
                  address_line_2: '',
                  city: 'Udupi',
                  state: 'Karnataka',
                  pincode: '',
                  phone: '',
                  instructions: '',
                  is_default: data.pickupLocations.length === 0,
                  is_active: true,
                });
                setPickupModal({});
              }}
            >
              <Plus className="h-4 w-4" />
              Add Pickup Location
            </Button>
          </div>
          {data.pickupLocations.length === 0 ? (
            <EmptyState
              icon={MapPin}
              title="No Pickup Address Set"
              description="Enter your confirmed Udupi bakery pickup address when finalized."
            />
          ) : (
            <div className="divide-y divide-brand-border rounded-xl border border-brand-border bg-white">
              {data.pickupLocations.map((loc) => (
                <div key={loc.id} className="flex flex-wrap items-center justify-between gap-3 p-3.5 text-xs">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-brand-ink">{loc.location_name}</span>
                      {loc.is_default && <Badge tone="blush">Default</Badge>}
                      <Badge tone={loc.is_active ? 'success' : 'warning'}>
                        {loc.is_active ? 'Active' : 'Inactive'}
                      </Badge>
                    </div>
                    <p className="mt-1 text-brand-muted">
                      {loc.address_line_1}, {loc.city}, {loc.state} {loc.pincode || ''}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => {
                        setPickupForm({
                          location_name: loc.location_name,
                          address_line_1: loc.address_line_1,
                          address_line_2: loc.address_line_2 || '',
                          city: loc.city,
                          state: loc.state,
                          pincode: loc.pincode || '',
                          phone: loc.phone || '',
                          instructions: loc.instructions || '',
                          is_default: Boolean(loc.is_default),
                          is_active: loc.is_active !== false,
                        });
                        setPickupModal(loc);
                      }}
                    >
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-error"
                      onClick={async () => {
                        await deletePickupLocation(loc.id);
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
      ) : tab === 'slots' ? (
        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-semibold text-brand-cocoa">
              Delivery &amp; Pickup Time Slots
            </h2>
            <Button
              size="sm"
              onClick={() => {
                setSlotForm({
                  label: '',
                  start_time: '10:00',
                  end_time: '13:00',
                  fulfilment_type: 'both',
                  max_orders: '',
                  is_active: true,
                });
                setSlotModal({});
              }}
            >
              <Plus className="h-4 w-4" />
              Add Time Slot
            </Button>
          </div>
          {data.timeSlots.length === 0 ? (
            <EmptyState
              icon={Clock}
              title="No Time Slots Configured"
              description="Define delivery and pickup windows (kept separate from daily baking capacity)."
            />
          ) : (
            <div className="divide-y divide-brand-border rounded-xl border border-brand-border bg-white">
              {data.timeSlots.map((s) => (
                <div key={s.id} className="flex items-center justify-between p-3.5 text-xs">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-brand-ink">{s.label}</span>
                      <Badge tone="blush">{titleCaseEnum(s.fulfilment_type)}</Badge>
                    </div>
                    <p className="mt-1 text-brand-muted">
                      {s.start_time} – {s.end_time}
                      {s.max_orders ? ` · Slot Limit: ${s.max_orders} orders` : ''}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-error"
                    onClick={async () => {
                      await deleteTimeSlot(s.id);
                      await load();
                    }}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card className="space-y-4">
            <h2 className="font-display text-2xl font-semibold text-brand-cocoa">
              Holidays &amp; Unavailable Dates
            </h2>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await saveHoliday(holidayForm);
                toast.success('Unavailable date added.');
                setHolidayForm({
                  unavailable_date: '',
                  reason: '',
                  block_delivery: true,
                  block_pickup: true,
                });
                await load();
              }}
              className="space-y-3 rounded-xl border border-brand-border bg-white p-4"
            >
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <FormField label="Date" required>
                  <TextInput
                    type="date"
                    value={holidayForm.unavailable_date}
                    onChange={(e) =>
                      setHolidayForm((p) => ({ ...p, unavailable_date: e.target.value }))
                    }
                    required
                  />
                </FormField>
                <FormField label="Reason" required>
                  <TextInput
                    value={holidayForm.reason}
                    onChange={(e) => setHolidayForm((p) => ({ ...p, reason: e.target.value }))}
                    placeholder="e.g., Bakery Holiday"
                    required
                  />
                </FormField>
              </div>
              <Button type="submit" size="sm">
                Block Date
              </Button>
            </form>

            {data.holidays.length > 0 && (
              <div className="divide-y divide-brand-border rounded-xl border border-brand-border bg-white text-xs">
                {data.holidays.map((h) => (
                  <div key={h.id} className="flex items-center justify-between p-3">
                    <div>
                      <p className="font-semibold">{formatDate(h.unavailable_date)}</p>
                      <p className="text-brand-muted">{h.reason}</p>
                    </div>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-error"
                      onClick={async () => {
                        await deleteHoliday(h.id);
                        await load();
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </Card>

          <Card className="space-y-4">
            <h2 className="font-display text-2xl font-semibold text-brand-cocoa">
              Daily Baking Capacity Overrides
            </h2>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await saveCapacityOverride(capForm);
                toast.success('Daily capacity override saved.');
                setCapForm({ capacity_date: '', max_orders: '', notes: '' });
                await load();
              }}
              className="space-y-3 rounded-xl border border-brand-border bg-white p-4"
            >
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <FormField label="Date" required>
                  <TextInput
                    type="date"
                    value={capForm.capacity_date}
                    onChange={(e) => setCapForm((p) => ({ ...p, capacity_date: e.target.value }))}
                    required
                  />
                </FormField>
                <FormField label="Max Orders">
                  <TextInput
                    type="number"
                    min="0"
                    value={capForm.max_orders}
                    onChange={(e) => setCapForm((p) => ({ ...p, max_orders: e.target.value }))}
                  />
                </FormField>
              </div>
              <FormField label="Notes">
                <TextInput
                  value={capForm.notes}
                  onChange={(e) => setCapForm((p) => ({ ...p, notes: e.target.value }))}
                  placeholder="e.g., Festival baking schedule"
                />
              </FormField>
              <Button type="submit" size="sm">
                Save Override
              </Button>
            </form>

            {data.capacityOverrides.length > 0 && (
              <div className="divide-y divide-brand-border rounded-xl border border-brand-border bg-white text-xs">
                {data.capacityOverrides.map((c) => (
                  <div key={c.capacity_date} className="flex justify-between p-3">
                    <div>
                      <p className="font-semibold">{formatDate(c.capacity_date)}</p>
                      <p className="text-brand-muted">{c.notes || '—'}</p>
                    </div>
                    <span>
                      Booked: <strong>{c.booked_orders}</strong> / {c.max_orders ?? 'Default'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      )}

      {/* Delivery Area Modal */}
      <Modal
        open={Boolean(areaModal)}
        onClose={() => setAreaModal(null)}
        title={areaModal?.id ? 'Edit Delivery Area' : 'Add Delivery Area'}
      >
        <form onSubmit={handleSaveArea} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Region">
              <TextInput
                value={areaForm.region_name}
                onChange={(e) => setAreaForm((p) => ({ ...p, region_name: e.target.value }))}
              />
            </FormField>
            <FormField label="City">
              <TextInput
                value={areaForm.city}
                onChange={(e) => setAreaForm((p) => ({ ...p, city: e.target.value }))}
              />
            </FormField>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Locality Name" required>
              <TextInput
                value={areaForm.locality_name}
                onChange={(e) => setAreaForm((p) => ({ ...p, locality_name: e.target.value }))}
                placeholder="e.g., Manipal"
                required
              />
            </FormField>
            <FormField label="Pincode">
              <TextInput
                value={areaForm.pincode}
                onChange={(e) => setAreaForm((p) => ({ ...p, pincode: e.target.value }))}
              />
            </FormField>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <FormField label="Delivery Fee (INR)">
              <TextInput
                type="number"
                min="0"
                value={areaForm.delivery_fee}
                onChange={(e) => setAreaForm((p) => ({ ...p, delivery_fee: e.target.value }))}
              />
            </FormField>
            <FormField label="Free Above (INR)">
              <TextInput
                type="number"
                min="0"
                value={areaForm.free_delivery_threshold}
                onChange={(e) =>
                  setAreaForm((p) => ({ ...p, free_delivery_threshold: e.target.value }))
                }
              />
            </FormField>
            <FormField label="Min Order (INR)">
              <TextInput
                type="number"
                min="0"
                value={areaForm.min_order_value}
                onChange={(e) => setAreaForm((p) => ({ ...p, min_order_value: e.target.value }))}
              />
            </FormField>
          </div>
          <ToggleSwitch
            checked={areaForm.is_active}
            onChange={(v) => setAreaForm((p) => ({ ...p, is_active: v }))}
            label="Area Active"
          />
          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setAreaModal(null)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              Save Area
            </Button>
          </div>
        </form>
      </Modal>

      {/* Pickup Location Modal */}
      <Modal
        open={Boolean(pickupModal)}
        onClose={() => setPickupModal(null)}
        title={pickupModal?.id ? 'Edit Pickup Location' : 'Add Pickup Location'}
      >
        <form onSubmit={handleSavePickup} className="space-y-4">
          <FormField label="Location Name" required>
            <TextInput
              value={pickupForm.location_name}
              onChange={(e) => setPickupForm((p) => ({ ...p, location_name: e.target.value }))}
              required
            />
          </FormField>
          <FormField label="Address Line 1" required>
            <TextInput
              value={pickupForm.address_line_1}
              onChange={(e) => setPickupForm((p) => ({ ...p, address_line_1: e.target.value }))}
              required
            />
          </FormField>
          <div className="grid grid-cols-3 gap-3">
            <FormField label="City">
              <TextInput
                value={pickupForm.city}
                onChange={(e) => setPickupForm((p) => ({ ...p, city: e.target.value }))}
              />
            </FormField>
            <FormField label="State">
              <TextInput
                value={pickupForm.state}
                onChange={(e) => setPickupForm((p) => ({ ...p, state: e.target.value }))}
              />
            </FormField>
            <FormField label="Pincode">
              <TextInput
                value={pickupForm.pincode}
                onChange={(e) => setPickupForm((p) => ({ ...p, pincode: e.target.value }))}
              />
            </FormField>
          </div>
          <FormField label="Pickup Instructions">
            <TextArea
              rows={2}
              value={pickupForm.instructions}
              onChange={(e) => setPickupForm((p) => ({ ...p, instructions: e.target.value }))}
            />
          </FormField>
          <ToggleSwitch
            checked={pickupForm.is_default}
            onChange={(v) => setPickupForm((p) => ({ ...p, is_default: v }))}
            label="Default Pickup Location"
          />
          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setPickupModal(null)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              Save Location
            </Button>
          </div>
        </form>
      </Modal>

      {/* Time Slot Modal */}
      <Modal
        open={Boolean(slotModal)}
        onClose={() => setSlotModal(null)}
        title="Add Delivery / Pickup Time Slot"
      >
        <form onSubmit={handleSaveSlot} className="space-y-4">
          <FormField label="Slot Label" required>
            <TextInput
              value={slotForm.label}
              onChange={(e) => setSlotForm((p) => ({ ...p, label: e.target.value }))}
              placeholder="e.g., Morning (10:00 AM – 1:00 PM)"
              required
            />
          </FormField>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Start Time" required>
              <TextInput
                type="time"
                value={slotForm.start_time}
                onChange={(e) => setSlotForm((p) => ({ ...p, start_time: e.target.value }))}
                required
              />
            </FormField>
            <FormField label="End Time" required>
              <TextInput
                type="time"
                value={slotForm.end_time}
                onChange={(e) => setSlotForm((p) => ({ ...p, end_time: e.target.value }))}
                required
              />
            </FormField>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Applies To">
              <SelectInput
                value={slotForm.fulfilment_type}
                onChange={(e) => setSlotForm((p) => ({ ...p, fulfilment_type: e.target.value }))}
              >
                <option value="both">Delivery &amp; Pickup</option>
                <option value="delivery">Delivery Only</option>
                <option value="pickup">Pickup Only</option>
              </SelectInput>
            </FormField>
            <FormField label="Slot Max Orders">
              <TextInput
                type="number"
                min="1"
                value={slotForm.max_orders}
                onChange={(e) => setSlotForm((p) => ({ ...p, max_orders: e.target.value }))}
                placeholder="Optional"
              />
            </FormField>
          </div>
          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setSlotModal(null)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              Save Slot
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
