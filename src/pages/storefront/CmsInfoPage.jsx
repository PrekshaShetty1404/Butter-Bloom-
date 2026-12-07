import React from 'react';
import { Link, useOutletContext, useParams } from 'react-router-dom';
import { Mail, MapPin, Phone } from 'lucide-react';
import { Card, PageHeader } from '../../components/common/UI';

export function CmsInfoPage({ pageType }) {
  const { slug } = useParams();
  const meta = useOutletContext() || {};
  const blocks = meta.contentBlocks || [];
  const brand = meta.brand || {};
  const config = meta.storeConfig || {};

  if (pageType === 'about') {
    const aboutBlocks = blocks.filter(
      (b) => b.section_type === 'about_us' || b.section_type === 'brand_story'
    );
    return (
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:py-14 space-y-6">
        <PageHeader
          eyebrow="Our Bakery"
          title={`About ${brand.brand_name || 'Butter & Bloom'}`}
          description={brand.tagline || 'Bakery • Patisserie • Desserts · Udupi, Karnataka'}
        />
        {aboutBlocks.length === 0 ? (
          <Card className="space-y-3 text-sm leading-relaxed text-brand-muted">
            <p>
              {brand.brand_description ||
                'Butter & Bloom is an artisan bakery and patisserie in Udupi, Karnataka, dedicated to handmade cakes, customized celebration centerpieces, cupcakes, brownies, cookies, macarons, and dessert hampers.'}
            </p>
            <p>
              Published story content added in Admin → Content Management appears here automatically.
            </p>
          </Card>
        ) : (
          aboutBlocks.map((b) => (
            <Card key={b.id} className="space-y-3">
              <h2 className="font-display text-2xl font-semibold text-brand-cocoa">{b.title}</h2>
              {b.image_url && (
                <img src={b.image_url} alt={b.title} className="max-h-72 w-full rounded-xl object-cover" />
              )}
              <p className="whitespace-pre-line text-sm leading-relaxed text-brand-muted">
                {b.body_content || b.description}
              </p>
            </Card>
          ))
        )}
      </div>
    );
  }

  if (pageType === 'contact') {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:py-14 space-y-6">
        <PageHeader
          eyebrow="Get in Touch"
          title="Contact Butter & Bloom"
          description="Reach out for celebration cake questions, pickup guidance, or custom quotations."
        />
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
          <Card className="space-y-2 text-sm">
            <MapPin className="h-5 w-5 text-brand-deep-rose" />
            <h2 className="font-display text-xl font-semibold text-brand-cocoa">Location</h2>
            <p className="text-xs text-brand-muted">
              {brand.address_text || 'Udupi, Karnataka, India (Exact pickup address configurable in Admin)'}
            </p>
          </Card>
          <Card className="space-y-2 text-sm">
            <Phone className="h-5 w-5 text-brand-deep-rose" />
            <h2 className="font-display text-xl font-semibold text-brand-cocoa">Phone &amp; WhatsApp</h2>
            <p className="text-xs text-brand-muted">
              {config.public_contact_phone || brand.brand_phone || 'Not yet published'}
            </p>
            {config.whatsapp_contact_url && (
              <a
                href={config.whatsapp_contact_url}
                target="_blank"
                rel="noreferrer"
                className="inline-block text-xs font-semibold text-brand-deep-rose underline"
              >
                Message on WhatsApp →
              </a>
            )}
          </Card>
          <Card className="space-y-2 text-sm">
            <Mail className="h-5 w-5 text-brand-deep-rose" />
            <h2 className="font-display text-xl font-semibold text-brand-cocoa">Email</h2>
            <p className="text-xs text-brand-muted">
              {config.public_contact_email || brand.brand_email || 'Not yet published'}
            </p>
          </Card>
        </div>
      </div>
    );
  }

  if (pageType === 'faqs') {
    const faqs = blocks.filter((b) => b.section_type === 'faq');
    return (
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:py-14 space-y-6">
        <PageHeader
          eyebrow="Help Center"
          title="Frequently Asked Questions"
          description="Answers on lead times, custom cakes, allergens, Udupi delivery, and bakery pickup."
        />
        {faqs.length === 0 ? (
          <Card className="text-sm text-brand-muted">
            FAQs published in Admin → Content Management will appear here. For bespoke queries, visit{' '}
            <Link to="/custom-enquiry" className="text-brand-deep-rose underline">
              Custom Cake Enquiry
            </Link>.
          </Card>
        ) : (
          <div className="space-y-3">
            {faqs.map((f) => (
              <Card key={f.id} className="space-y-1.5">
                <h2 className="font-display text-xl font-semibold text-brand-cocoa">{f.title}</h2>
                <p className="whitespace-pre-line text-sm text-brand-muted">
                  {f.body_content || f.description}
                </p>
              </Card>
            ))}
          </div>
        )}
      </div>
    );
  }

  // Policies
  const policies = blocks.filter((b) => b.section_type === 'policy');
  const activePolicy = slug
    ? policies.find((p) => p.content_key.includes(slug))
    : policies[0];

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:py-14 space-y-6">
      <PageHeader
        eyebrow="Store Policies"
        title={activePolicy?.title || 'Bakery Policies & Terms'}
        description="Published terms, privacy, delivery, and cancellation policies managed by Butter & Bloom."
      />
      {policies.length === 0 ? (
        <Card className="text-sm text-brand-muted">
          Official store policies have not yet been published by the bakery owner in Admin → Content Management.
        </Card>
      ) : (
        <div className="space-y-4">
          {policies.map((p) => (
            <Card key={p.id} className="space-y-2">
              <h2 className="font-display text-2xl font-semibold text-brand-cocoa">{p.title}</h2>
              <p className="whitespace-pre-line text-sm leading-relaxed text-brand-muted">
                {p.body_content || p.description}
              </p>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
