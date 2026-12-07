import React, { useCallback, useEffect, useState } from 'react';
import { fetchBusinessSettings, updateBusinessSettings } from '../../services/settingsService';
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
  SelectInput,
  TextArea,
  TextInput,
  ToggleSwitch,
} from '../../components/forms/FormControls';

export function SettingsPage() {
  const toast = useToast();
  const [settingsId, setSettingsId] = useState(null);
  const [form, setForm] = useState({
    business_region: 'IN',
    default_currency: 'INR',
    currency_confirmed: false,
    timezone: 'Asia/Kolkata',
    hours_summary: '',
    public_contact_email: '',
    public_contact_phone: '',
    whatsapp_contact_url: '',
    default_lead_time_hours: 24,
    advance_booking_days: 30,
    daily_baking_capacity_limit: '',
    daily_capacity_mode: 'order_count',
    min_order_value: 0,
    enable_cod: false,
    enable_pay_on_pickup: false,
    gst_enabled: false,
    gst_registration_status: 'undecided',
    seo_title: '',
    seo_description: '',
    seo_keywords: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchBusinessSettings();
      setSettingsId(data.id);
      setForm({
        business_region: data.business_region || 'IN',
        default_currency: data.default_currency || 'INR',
        currency_confirmed: Boolean(data.currency_confirmed),
        timezone: data.timezone || 'Asia/Kolkata',
        hours_summary: data.business_hours?.summary || '',
        public_contact_email: data.public_contact_email || '',
        public_contact_phone: data.public_contact_phone || '',
        whatsapp_contact_url: data.whatsapp_contact_url || '',
        default_lead_time_hours: data.default_lead_time_hours ?? 24,
        advance_booking_days: data.advance_booking_days ?? 30,
        daily_baking_capacity_limit: data.daily_baking_capacity_limit ?? '',
        daily_capacity_mode: data.daily_capacity_mode || 'order_count',
        min_order_value: data.min_order_value ?? 0,
        enable_cod: Boolean(data.enable_cod),
        enable_pay_on_pickup: Boolean(data.enable_pay_on_pickup),
        gst_enabled: Boolean(data.gst_enabled),
        gst_registration_status: data.gst_registration_status || 'undecided',
        seo_title: data.seo_title || '',
        seo_description: data.seo_description || '',
        seo_keywords: data.seo_keywords || '',
      });
    } catch (err) {
      setError(err.message || 'Unable to load business settings.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!settingsId) return;
    setSaving(true);
    try {
      await updateBusinessSettings(settingsId, {
        ...form,
        business_hours: { summary: form.hours_summary.trim() },
      });
      toast.success('Business & website settings saved.');
    } catch (err) {
      toast.error(err.message || 'Unable to save settings.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Global Configuration"
        title="Website & Business Settings"
        description="Configure Indian timezone, confirmable INR currency, booking windows, baking capacity, offline payment toggles, and SEO defaults."
      />

      <ErrorBanner error={error} onRetry={load} />

      {loading ? (
        <LoadingSpinner label="Loading business settings..." />
      ) : (
        <form onSubmit={handleSubmit} className="max-w-4xl space-y-6">
          <Card className="space-y-4">
            <h2 className="font-display text-2xl font-semibold text-brand-cocoa">
              Region, Currency &amp; Hours
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <FormField label="Business Region">
                <TextInput
                  value={form.business_region}
                  onChange={(e) => setForm((p) => ({ ...p, business_region: e.target.value }))}
                />
              </FormField>
              <FormField label="Display Currency (Default: INR)">
                <TextInput
                  value={form.default_currency}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, default_currency: e.target.value.toUpperCase() }))
                  }
                />
              </FormField>
              <FormField label="Time Zone">
                <SelectInput
                  value={form.timezone}
                  onChange={(e) => setForm((p) => ({ ...p, timezone: e.target.value }))}
                >
                  <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
                </SelectInput>
              </FormField>
            </div>
            <ToggleSwitch
              checked={form.currency_confirmed}
              onChange={(v) => setForm((p) => ({ ...p, currency_confirmed: v }))}
              label="Currency Setting Confirmed by Owner"
            />
            <FormField label="Operating Days & Hours">
              <TextInput
                value={form.hours_summary}
                onChange={(e) => setForm((p) => ({ ...p, hours_summary: e.target.value }))}
                placeholder="e.g., Mon–Sun, 9:30 AM – 8:00 PM (confirm with bakery)"
              />
            </FormField>
          </Card>

          <Card className="space-y-4">
            <h2 className="font-display text-2xl font-semibold text-brand-cocoa">
              Booking, Capacity &amp; Payment Modes
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
              <FormField label="Default Lead Time (Hrs)">
                <TextInput
                  type="number"
                  min="0"
                  value={form.default_lead_time_hours}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, default_lead_time_hours: e.target.value }))
                  }
                />
              </FormField>
              <FormField label="Advance Booking (Days)">
                <TextInput
                  type="number"
                  min="1"
                  value={form.advance_booking_days}
                  onChange={(e) => setForm((p) => ({ ...p, advance_booking_days: e.target.value }))}
                />
              </FormField>
              <FormField label="Daily Capacity Limit">
                <TextInput
                  type="number"
                  min="1"
                  value={form.daily_baking_capacity_limit}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, daily_baking_capacity_limit: e.target.value }))
                  }
                  placeholder="Pending confirmation"
                />
              </FormField>
              <FormField label="Min Order Value (INR)">
                <TextInput
                  type="number"
                  min="0"
                  value={form.min_order_value}
                  onChange={(e) => setForm((p) => ({ ...p, min_order_value: e.target.value }))}
                />
              </FormField>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <ToggleSwitch
                checked={form.enable_cod}
                onChange={(v) => setForm((p) => ({ ...p, enable_cod: v }))}
                label="Enable Cash on Delivery (COD)"
                description="Disabled by default until explicitly enabled by owner."
              />
              <ToggleSwitch
                checked={form.enable_pay_on_pickup}
                onChange={(v) => setForm((p) => ({ ...p, enable_pay_on_pickup: v }))}
                label="Enable Payment on Pickup"
                description="Disabled by default until explicitly enabled by owner."
              />
            </div>
          </Card>

          <Card className="space-y-4">
            <h2 className="font-display text-2xl font-semibold text-brand-cocoa">
              Public Contact &amp; Basic SEO
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <FormField label="Public Contact Email">
                <TextInput
                  type="email"
                  value={form.public_contact_email}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, public_contact_email: e.target.value }))
                  }
                />
              </FormField>
              <FormField label="Public Contact Phone">
                <TextInput
                  value={form.public_contact_phone}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, public_contact_phone: e.target.value }))
                  }
                />
              </FormField>
              <FormField label="WhatsApp Contact Link">
                <TextInput
                  value={form.whatsapp_contact_url}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, whatsapp_contact_url: e.target.value }))
                  }
                  placeholder="https://wa.me/91..."
                />
              </FormField>
            </div>
            <FormField label="Default SEO Title">
              <TextInput
                value={form.seo_title}
                onChange={(e) => setForm((p) => ({ ...p, seo_title: e.target.value }))}
              />
            </FormField>
            <FormField label="Default SEO Meta Description">
              <TextArea
                rows={2}
                value={form.seo_description}
                onChange={(e) => setForm((p) => ({ ...p, seo_description: e.target.value }))}
              />
            </FormField>
          </Card>

          <div className="flex justify-end">
            <Button type="submit" size="lg" loading={saving}>
              Save Business Settings
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
