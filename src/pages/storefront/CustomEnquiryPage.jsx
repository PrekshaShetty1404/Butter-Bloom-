import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Sparkles, Upload } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import {
  submitCustomCakeRequest,
  uploadCustomReferenceImage,
} from '../../services/storefrontService';
import { validateImageFile } from '../../lib/validators';
import { useToast } from '../../context/ToastContext';
import { Button, Card, ErrorBanner, PageHeader } from '../../components/common/UI';
import { FormField, SelectInput, TextArea, TextInput } from '../../components/forms/FormControls';

export function CustomEnquiryPage() {
  const { user, profile } = useAuth();
  const toast = useToast();

  const [form, setForm] = useState({
    customer_name: profile?.full_name || '',
    customer_email: profile?.email || user?.email || '',
    customer_phone: profile?.phone || '',
    occasion: '',
    preferred_date: '',
    fulfilment_type: 'pickup',
    servings_or_weight: '',
    flavor_preference: '',
    filling_preference: '',
    frosting_preference: '',
    color_theme: '',
    design_notes: '',
    personalized_message: '',
    special_instructions: '',
  });
  const [imagePaths, setImagePaths] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedRef, setSubmittedRef] = useState(null);

  const handleUploadImages = async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (!files.length) return;
    if (!user) {
      toast.error('Please sign in first to upload private reference images.');
      return;
    }
    setUploading(true);
    try {
      const uploaded = [];
      for (const file of files.slice(0, 3)) {
        const err = validateImageFile(file);
        if (err) {
          toast.error(err);
          continue;
        }
        const path = await uploadCustomReferenceImage(user.id, file);
        uploaded.push(path);
      }
      setImagePaths((prev) => [...prev, ...uploaded]);
      if (uploaded.length > 0) toast.success(`${uploaded.length} reference image(s) uploaded.`);
    } catch (err) {
      toast.error(err.message || 'Unable to upload reference image.');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await submitCustomCakeRequest({
        ...form,
        reference_image_paths: imagePaths,
      });
      setSubmittedRef(res);
      toast.success('Custom cake enquiry submitted!');
    } catch (err) {
      setError(err.message || 'Unable to submit enquiry.');
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedRef) {
    return (
      <div className="mx-auto max-w-xl px-4 py-14">
        <Card className="space-y-4 text-center">
          <CheckCircle2 className="mx-auto h-12 w-12 text-success" />
          <h1 className="font-display text-3xl font-semibold text-brand-cocoa">
            Enquiry Received!
          </h1>
          <p className="text-sm text-brand-muted">
            Your custom cake request number is{' '}
            <strong className="text-brand-deep-rose">{submittedRef.request_number}</strong>. Our bakery team will review your requirements and share a quotation.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link to="/shop">
              <Button variant="secondary" className="rounded-full">
                Continue Browsing
              </Button>
            </Link>
            {user && (
              <Link to="/account?tab=quotations">
                <Button className="rounded-full">View My Enquiries</Button>
              </Link>
            )}
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:py-12">
      <PageHeader
        eyebrow="Bespoke Quotations"
        title="Request a Custom Cake"
        description="Share your celebration theme, servings, flavor preferences, and reference inspiration. A custom enquiry is not an accepted order until the bakery sends a quotation and you approve it."
      />

      <ErrorBanner error={error} />

      <Card>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <FormField label="Your Name" required>
              <TextInput
                required
                value={form.customer_name}
                onChange={(e) => setForm((p) => ({ ...p, customer_name: e.target.value }))}
              />
            </FormField>
            <FormField label="Phone Number" required>
              <TextInput
                required
                value={form.customer_phone}
                onChange={(e) => setForm((p) => ({ ...p, customer_phone: e.target.value }))}
                placeholder="+91 ..."
              />
            </FormField>
            <FormField label="Email Address">
              <TextInput
                type="email"
                value={form.customer_email}
                onChange={(e) => setForm((p) => ({ ...p, customer_email: e.target.value }))}
              />
            </FormField>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <FormField label="Occasion">
              <TextInput
                value={form.occasion}
                onChange={(e) => setForm((p) => ({ ...p, occasion: e.target.value }))}
                placeholder="Birthday, Wedding, Baby Shower"
              />
            </FormField>
            <FormField label="Preferred Date">
              <TextInput
                type="date"
                value={form.preferred_date}
                onChange={(e) => setForm((p) => ({ ...p, preferred_date: e.target.value }))}
              />
            </FormField>
            <FormField label="Fulfilment">
              <SelectInput
                value={form.fulfilment_type}
                onChange={(e) => setForm((p) => ({ ...p, fulfilment_type: e.target.value }))}
              >
                <option value="pickup">Bakery Pickup (Udupi)</option>
                <option value="delivery">Local Delivery (Udupi)</option>
              </SelectInput>
            </FormField>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField label="Weight / Servings">
              <TextInput
                value={form.servings_or_weight}
                onChange={(e) => setForm((p) => ({ ...p, servings_or_weight: e.target.value }))}
                placeholder="e.g., 2 kg / 20–25 guests"
              />
            </FormField>
            <FormField label="Color Theme">
              <TextInput
                value={form.color_theme}
                onChange={(e) => setForm((p) => ({ ...p, color_theme: e.target.value }))}
                placeholder="e.g., Blush pink & ivory with gold leaf"
              />
            </FormField>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <FormField label="Flavor Preference">
              <TextInput
                value={form.flavor_preference}
                onChange={(e) => setForm((p) => ({ ...p, flavor_preference: e.target.value }))}
              />
            </FormField>
            <FormField label="Filling Preference">
              <TextInput
                value={form.filling_preference}
                onChange={(e) => setForm((p) => ({ ...p, filling_preference: e.target.value }))}
              />
            </FormField>
            <FormField label="Frosting Preference">
              <TextInput
                value={form.frosting_preference}
                onChange={(e) => setForm((p) => ({ ...p, frosting_preference: e.target.value }))}
              />
            </FormField>
          </div>

          <FormField label="Personalized Cake Message">
            <TextInput
              value={form.personalized_message}
              onChange={(e) => setForm((p) => ({ ...p, personalized_message: e.target.value }))}
            />
          </FormField>

          <FormField label="Design & Theme Requirements" required>
            <TextArea
              rows={4}
              required
              value={form.design_notes}
              onChange={(e) => setForm((p) => ({ ...p, design_notes: e.target.value }))}
              placeholder="Describe tiers, floral/character elements, and any dietary requirements..."
            />
          </FormField>

          <div className="rounded-xl border border-brand-border bg-brand-ivory/50 p-4 space-y-2">
            <p className="text-xs font-semibold text-brand-cocoa">
              Reference Inspiration Images (Private Bucket)
            </p>
            {user ? (
              <div className="flex flex-wrap items-center gap-3">
                <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-full border border-brand-border bg-white px-4 text-xs font-semibold text-brand-cocoa hover:bg-brand-ivory">
                  <Upload className="h-4 w-4" />
                  {uploading ? 'Uploading...' : 'Upload Reference Photos'}
                  <input
                    type="file"
                    multiple
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleUploadImages}
                    className="hidden"
                  />
                </label>
                {imagePaths.length > 0 && (
                  <span className="text-xs font-medium text-[#355A45]">
                    {imagePaths.length} private image(s) attached
                  </span>
                )}
              </div>
            ) : (
              <p className="text-xs text-brand-muted">
                <Link to="/customer/login" className="font-semibold text-brand-deep-rose underline">
                  Sign in
                </Link>{' '}
                to securely attach private reference photos (up to 5 MB each).
              </p>
            )}
          </div>

          <div className="flex justify-end pt-2">
            <Button type="submit" size="lg" loading={submitting} className="rounded-full px-8">
              <Sparkles className="h-4 w-4" />
              Submit Custom Cake Enquiry
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
