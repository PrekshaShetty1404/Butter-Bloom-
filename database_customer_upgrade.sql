-- ============================================================================
-- BUTTER & BLOOM — CUSTOMER WEBSITE DATABASE UPGRADE (PHASE 2)
-- ============================================================================
-- Run this additive, idempotent script in Supabase SQL Editor AFTER
-- database_setup.sql has been installed.
--
-- Adds (without modifying or deleting Phase 1 records):
-- 1. Persistent Cart Items (`cart_items`), Wishlists (`wishlists`),
--    Verified Product Reviews (`reviews`), Newsletter (`newsletter_subscribers`)
-- 2. Secure `submit_product_review(...)` RPC (verifies actual purchases)
-- 3. Public-safe store configuration RPC (`get_public_store_config()`)
-- 4. Server-authoritative Cart Pricing & Tax Preview (`preview_cart_pricing(...)`)
-- 5. Server-side Coupon Validation (`validate_coupon_code(...)`)
-- 6. Daily Availability & Holiday Check (`get_date_availability(...)`)
-- 7. Atomic Server-Validated Order Placement (`place_customer_order(...)`)
-- 8. Custom Cake Request, Order Tracking, Cancellation & Quotation Response RPCs
-- ============================================================================

-- 1. PERSISTENT AUTHENTICATED SHOPPING CART ITEMS
CREATE TABLE IF NOT EXISTS public.cart_items (
    id                          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id                     UUID NOT NULL REFERENCES public.user_profiles(id) ON DELETE CASCADE,
    product_id                  UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
    variant_id                  UUID REFERENCES public.product_variants(id) ON DELETE SET NULL,
    option_value_ids            UUID[] NOT NULL DEFAULT ARRAY[]::UUID[],
    selected_options_snapshot   JSONB NOT NULL DEFAULT '[]'::jsonb,
    personalized_message        TEXT,
    special_instructions        TEXT,
    quantity                    INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0),
    created_at                  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at                  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_cart_items_user ON public.cart_items(user_id);

DROP TRIGGER IF EXISTS trg_cart_items_updated_at ON public.cart_items;
CREATE TRIGGER trg_cart_items_updated_at
    BEFORE UPDATE ON public.cart_items
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 2. WISHLISTS
CREATE TABLE IF NOT EXISTS public.wishlists (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id     UUID NOT NULL REFERENCES public.user_profiles(id) ON DELETE CASCADE,
    product_id  UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_wishlist_user_product UNIQUE (user_id, product_id)
);

CREATE INDEX IF NOT EXISTS idx_wishlists_user ON public.wishlists(user_id);

-- 3. PRODUCT REVIEWS (ONE REVIEW PER USER PER PRODUCT; VERIFIED PURCHASE CHECKED SERVER-SIDE)
CREATE TABLE IF NOT EXISTS public.reviews (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id              UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
    user_id                 UUID NOT NULL REFERENCES public.user_profiles(id) ON DELETE CASCADE,
    reviewer_name           TEXT NOT NULL,
    rating                  INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
    title                   TEXT,
    comment                 TEXT NOT NULL,
    is_verified_purchase    BOOLEAN NOT NULL DEFAULT FALSE,
    is_approved             BOOLEAN NOT NULL DEFAULT TRUE,
    created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_review_user_product UNIQUE (product_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_reviews_product ON public.reviews(product_id, is_approved, created_at DESC);

DROP TRIGGER IF EXISTS trg_reviews_updated_at ON public.reviews;
CREATE TRIGGER trg_reviews_updated_at
    BEFORE UPDATE ON public.reviews
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 4. NEWSLETTER SUBSCRIBERS
CREATE TABLE IF NOT EXISTS public.newsletter_subscribers (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email           TEXT NOT NULL UNIQUE,
    consent_given   BOOLEAN NOT NULL DEFAULT TRUE CHECK (consent_given = TRUE),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. RLS POLICIES FOR CUSTOMER TABLES
ALTER TABLE public.cart_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wishlists ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.newsletter_subscribers ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "cart_items_own_all" ON public.cart_items;
CREATE POLICY "cart_items_own_all" ON public.cart_items
    FOR ALL USING (user_id = auth.uid() OR public.is_admin_user())
    WITH CHECK (user_id = auth.uid() OR public.is_admin_user());

DROP POLICY IF EXISTS "wishlists_own_all" ON public.wishlists;
CREATE POLICY "wishlists_own_all" ON public.wishlists
    FOR ALL USING (user_id = auth.uid() OR public.is_admin_user())
    WITH CHECK (user_id = auth.uid() OR public.is_admin_user());

DROP POLICY IF EXISTS "reviews_public_read_approved" ON public.reviews;
CREATE POLICY "reviews_public_read_approved" ON public.reviews
    FOR SELECT USING (is_approved = TRUE OR user_id = auth.uid() OR public.is_admin_user());

DROP POLICY IF EXISTS "reviews_own_update_delete" ON public.reviews;
CREATE POLICY "reviews_own_update_delete" ON public.reviews
    FOR DELETE USING (user_id = auth.uid() OR public.is_admin_user());

DROP POLICY IF EXISTS "reviews_admin_manage" ON public.reviews;
CREATE POLICY "reviews_admin_manage" ON public.reviews
    FOR ALL USING (public.is_admin_user()) WITH CHECK (public.is_admin_user());

DROP POLICY IF EXISTS "newsletter_public_insert" ON public.newsletter_subscribers;
CREATE POLICY "newsletter_public_insert" ON public.newsletter_subscribers
    FOR INSERT WITH CHECK (consent_given = TRUE AND LENGTH(TRIM(email)) > 3);

DROP POLICY IF EXISTS "newsletter_admin_select" ON public.newsletter_subscribers;
CREATE POLICY "newsletter_admin_select" ON public.newsletter_subscribers
    FOR SELECT USING (public.is_admin_user());

-- Customer own profile create/update policies
DROP POLICY IF EXISTS "customers_insert_own" ON public.customers;
CREATE POLICY "customers_insert_own" ON public.customers
    FOR INSERT WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "customers_update_own" ON public.customers;
CREATE POLICY "customers_update_own" ON public.customers
    FOR UPDATE USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- 6. VERIFIED REVIEW SUBMISSION RPC (SERVER-SIDE PURCHASE CHECK)
CREATE OR REPLACE FUNCTION public.submit_product_review(
    p_product_id UUID,
    p_rating INTEGER,
    p_title TEXT,
    p_comment TEXT
)
RETURNS public.reviews
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
    v_uid UUID := auth.uid();
    v_name TEXT;
    v_verified BOOLEAN := FALSE;
    v_review public.reviews;
BEGIN
    IF v_uid IS NULL THEN
        RAISE EXCEPTION 'Please sign in to submit a review.';
    END IF;

    IF p_rating < 1 OR p_rating > 5 THEN
        RAISE EXCEPTION 'Rating must be between 1 and 5.';
    END IF;

    IF TRIM(COALESCE(p_comment, '')) = '' THEN
        RAISE EXCEPTION 'Please write a short review comment.';
    END IF;

    SELECT COALESCE(NULLIF(TRIM(full_name), ''), SPLIT_PART(email, '@', 1), 'Customer')
    INTO v_name
    FROM public.user_profiles
    WHERE id = v_uid;

    SELECT EXISTS (
        SELECT 1
        FROM public.orders o
        JOIN public.customers c ON c.id = o.customer_id
        JOIN public.order_items oi ON oi.order_id = o.id
        WHERE c.user_id = v_uid
          AND oi.product_id = p_product_id
          AND o.order_status NOT IN ('cancelled', 'rejected')
    ) INTO v_verified;

    INSERT INTO public.reviews (
        product_id, user_id, reviewer_name, rating, title, comment, is_verified_purchase, is_approved
    ) VALUES (
        p_product_id, v_uid, v_name, p_rating, NULLIF(TRIM(COALESCE(p_title, '')), ''),
        TRIM(p_comment), v_verified, TRUE
    )
    ON CONFLICT (product_id, user_id) DO UPDATE
        SET rating = EXCLUDED.rating,
            title = EXCLUDED.title,
            comment = EXCLUDED.comment,
            is_verified_purchase = EXCLUDED.is_verified_purchase,
            updated_at = NOW()
    RETURNING * INTO v_review;

    RETURN v_review;
END;
$$;

GRANT EXECUTE ON FUNCTION public.submit_product_review(UUID, INTEGER, TEXT, TEXT) TO authenticated;

-- 7. PUBLIC STORE CONFIGURATION RPC (NON-SENSITIVE SETTINGS ONLY)
CREATE OR REPLACE FUNCTION public.get_public_store_config()
RETURNS JSONB
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT jsonb_build_object(
        'currency', bs.default_currency,
        'timezone', bs.timezone,
        'business_hours', bs.business_hours,
        'public_contact_email', bs.public_contact_email,
        'public_contact_phone', bs.public_contact_phone,
        'whatsapp_contact_url', bs.whatsapp_contact_url,
        'default_lead_time_hours', bs.default_lead_time_hours,
        'advance_booking_days', bs.advance_booking_days,
        'daily_baking_capacity_limit', bs.daily_baking_capacity_limit,
        'min_order_value', bs.min_order_value,
        'enable_cod', bs.enable_cod,
        'enable_pay_on_pickup', bs.enable_pay_on_pickup,
        'gst_enabled', bs.gst_enabled,
        'seo_title', bs.seo_title,
        'seo_description', bs.seo_description
    )
    FROM public.business_settings bs
    WHERE bs.singleton_key = 'default'
    LIMIT 1;
$$;

GRANT EXECUTE ON FUNCTION public.get_public_store_config() TO anon, authenticated;

-- 8. SERVER-SIDE COUPON VALIDATION RPC
CREATE OR REPLACE FUNCTION public.validate_coupon_code(
    p_code TEXT,
    p_subtotal NUMERIC
)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_coupon public.coupons;
    v_discount NUMERIC(12,2) := 0;
BEGIN
    SELECT * INTO v_coupon
    FROM public.coupons
    WHERE UPPER(code) = UPPER(TRIM(p_code))
      AND is_active = TRUE
    LIMIT 1;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Invalid or inactive coupon code.';
    END IF;

    IF v_coupon.valid_from IS NOT NULL AND NOW() < v_coupon.valid_from THEN
        RAISE EXCEPTION 'This coupon is not yet active.';
    END IF;

    IF v_coupon.valid_until IS NOT NULL AND NOW() > v_coupon.valid_until THEN
        RAISE EXCEPTION 'This coupon has expired.';
    END IF;

    IF v_coupon.usage_limit IS NOT NULL AND v_coupon.used_count >= v_coupon.usage_limit THEN
        RAISE EXCEPTION 'This coupon has reached its usage limit.';
    END IF;

    IF COALESCE(p_subtotal, 0) < v_coupon.min_order_amount THEN
        RAISE EXCEPTION 'Minimum order value of INR % is required for this coupon.', v_coupon.min_order_amount;
    END IF;

    IF v_coupon.discount_type = 'percentage' THEN
        v_discount := ROUND((p_subtotal * v_coupon.discount_value) / 100.0, 2);
    ELSE
        v_discount := v_coupon.discount_value;
    END IF;

    IF v_coupon.max_discount_amount IS NOT NULL AND v_discount > v_coupon.max_discount_amount THEN
        v_discount := v_coupon.max_discount_amount;
    END IF;

    IF v_discount > p_subtotal THEN
        v_discount := p_subtotal;
    END IF;

    RETURN jsonb_build_object(
        'valid', TRUE,
        'code', v_coupon.code,
        'description', v_coupon.description,
        'discount_type', v_coupon.discount_type,
        'discount_value', v_coupon.discount_value,
        'discount_amount', v_discount
    );
END;
$$;

GRANT EXECUTE ON FUNCTION public.validate_coupon_code(TEXT, NUMERIC) TO anon, authenticated;

-- 9. SERVER-AUTHORITATIVE CART PRICING, DISCOUNT & TAX PREVIEW RPC
CREATE OR REPLACE FUNCTION public.preview_cart_pricing(p_payload JSONB)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_settings public.business_settings;
    v_item JSONB;
    v_prod public.products;
    v_variant public.product_variants;
    v_rule public.product_price_rules;
    v_tax public.tax_configurations;
    v_area public.delivery_areas;
    v_opt_val_id UUID;
    v_opt_val RECORD;
    v_qty INTEGER;
    v_unit_price NUMERIC(12,2);
    v_effective_unit_price NUMERIC(12,2);
    v_extra_charge NUMERIC(12,2);
    v_line_subtotal NUMERIC(12,2);
    v_subtotal NUMERIC(12,2) := 0;
    v_custom_total NUMERIC(12,2) := 0;
    v_rule_discount NUMERIC(12,2) := 0;
    v_coupon_discount NUMERIC(12,2) := 0;
    v_delivery_fee NUMERIC(12,2) := 0;
    v_tax_total NUMERIC(12,2) := 0;
    v_grand_total NUMERIC(12,2) := 0;
    v_fulfilment TEXT := COALESCE(p_payload->>'fulfilment_type', 'delivery');
    v_coupon_code TEXT := NULLIF(TRIM(COALESCE(p_payload->>'coupon_code', '')), '');
    v_coupon_res JSONB;
    v_coupon_error TEXT := NULL;
    v_tax_info JSONB := jsonb_build_object('gst_active', FALSE, 'cgst_rate', 0, 'sgst_rate', 0, 'igst_rate', 0, 'is_tax_inclusive', FALSE);
    v_items_out JSONB := '[]'::jsonb;
    v_max_lead_hours INTEGER := 0;
BEGIN
    SELECT * INTO v_settings FROM public.business_settings WHERE singleton_key = 'default' LIMIT 1;

    -- Find highest-priority approved & active tax config ONLY if GST is enabled
    IF COALESCE(v_settings.gst_enabled, FALSE) = TRUE THEN
        SELECT * INTO v_tax
        FROM public.tax_configurations
        WHERE is_active = TRUE
          AND owner_approved = TRUE
          AND (effective_from IS NULL OR CURRENT_DATE >= effective_from)
          AND (effective_until IS NULL OR CURRENT_DATE <= effective_until)
        ORDER BY created_at DESC
        LIMIT 1;
        IF FOUND THEN
            v_tax_info := jsonb_build_object(
                'gst_active', TRUE,
                'tax_name', v_tax.tax_name,
                'cgst_rate', v_tax.cgst_rate,
                'sgst_rate', v_tax.sgst_rate,
                'igst_rate', v_tax.igst_rate,
                'is_tax_inclusive', v_tax.is_tax_inclusive
            );
        END IF;
    END IF;

    FOR v_item IN SELECT * FROM jsonb_array_elements(COALESCE(p_payload->'items', '[]'::jsonb)) LOOP
        v_qty := GREATEST(COALESCE((v_item->>'quantity')::integer, 1), 1);

        SELECT * INTO v_prod
        FROM public.products
        WHERE id = (v_item->>'product_id')::uuid;

        IF NOT FOUND OR v_prod.status <> 'active' OR v_prod.is_available = FALSE THEN
            v_items_out := v_items_out || jsonb_build_array(jsonb_build_object(
                'product_id', v_item->>'product_id',
                'available', FALSE,
                'reason', 'This item is currently unavailable.'
            ));
            CONTINUE;
        END IF;

        v_max_lead_hours := GREATEST(v_max_lead_hours, COALESCE(v_prod.preparation_lead_time_hours, 0));
        v_unit_price := v_prod.selling_price;
        v_extra_charge := 0;

        IF NULLIF(v_item->>'variant_id', '') IS NOT NULL THEN
            SELECT * INTO v_variant
            FROM public.product_variants
            WHERE id = (v_item->>'variant_id')::uuid AND product_id = v_prod.id;
            IF FOUND AND v_variant.is_available THEN
                IF v_variant.selling_price IS NOT NULL THEN
                    v_unit_price := v_variant.selling_price;
                END IF;
                v_extra_charge := v_extra_charge + COALESCE(v_variant.additional_charge, 0);
            END IF;
        END IF;

        IF jsonb_typeof(v_item->'option_value_ids') = 'array' THEN
            FOR v_opt_val_id IN SELECT value::text::uuid FROM jsonb_array_elements_text(v_item->'option_value_ids') LOOP
                SELECT pov.additional_charge INTO v_opt_val
                FROM public.product_option_values pov
                WHERE pov.id = v_opt_val_id AND pov.is_active = TRUE;
                IF FOUND THEN
                    v_extra_charge := v_extra_charge + COALESCE(v_opt_val.additional_charge, 0);
                END IF;
            END LOOP;
        END IF;

        -- Evaluate active product/category promotional pricing rules
        v_effective_unit_price := v_unit_price;
        SELECT * INTO v_rule
        FROM public.product_price_rules
        WHERE is_active = TRUE
          AND (valid_from IS NULL OR NOW() >= valid_from)
          AND (valid_until IS NULL OR NOW() <= valid_until)
          AND (product_id = v_prod.id OR category_id = v_prod.category_id)
        ORDER BY priority DESC, created_at DESC
        LIMIT 1;
        IF FOUND THEN
            IF v_rule.promo_selling_price IS NOT NULL THEN
                v_effective_unit_price := LEAST(v_unit_price, v_rule.promo_selling_price);
            ELSIF v_rule.discount_type = 'percentage' THEN
                v_effective_unit_price := GREATEST(v_unit_price - ROUND((v_unit_price * v_rule.discount_value) / 100.0, 2), 0);
            ELSE
                v_effective_unit_price := GREATEST(v_unit_price - v_rule.discount_value, 0);
            END IF;
        END IF;

        v_rule_discount := v_rule_discount + ((v_unit_price - v_effective_unit_price) * v_qty);
        v_line_subtotal := (v_effective_unit_price + v_extra_charge) * v_qty;
        v_subtotal := v_subtotal + (v_effective_unit_price * v_qty);
        v_custom_total := v_custom_total + (v_extra_charge * v_qty);

        v_items_out := v_items_out || jsonb_build_array(jsonb_build_object(
            'product_id', v_prod.id,
            'variant_id', v_item->>'variant_id',
            'available', TRUE,
            'unit_price', v_effective_unit_price,
            'original_unit_price', v_unit_price,
            'customization_charge', v_extra_charge,
            'line_total', v_line_subtotal
        ));
    END LOOP;

    IF v_fulfilment = 'delivery' AND NULLIF(p_payload->>'delivery_area_id', '') IS NOT NULL THEN
        SELECT * INTO v_area FROM public.delivery_areas
        WHERE id = (p_payload->>'delivery_area_id')::uuid AND is_active = TRUE;
        IF FOUND THEN
            IF v_area.free_delivery_threshold IS NOT NULL AND (v_subtotal + v_custom_total) >= v_area.free_delivery_threshold THEN
                v_delivery_fee := 0;
            ELSE
                v_delivery_fee := v_area.delivery_fee;
            END IF;
        END IF;
    END IF;

    IF v_coupon_code IS NOT NULL AND (v_subtotal + v_custom_total) > 0 THEN
        BEGIN
            v_coupon_res := public.validate_coupon_code(v_coupon_code, v_subtotal + v_custom_total);
            v_coupon_discount := COALESCE((v_coupon_res->>'discount_amount')::numeric, 0);
        EXCEPTION WHEN OTHERS THEN
            v_coupon_error := SQLERRM;
            v_coupon_discount := 0;
        END;
    END IF;

    IF (v_tax_info->>'gst_active')::boolean = TRUE THEN
        DECLARE
            v_rate NUMERIC := COALESCE((v_tax_info->>'cgst_rate')::numeric, 0) + COALESCE((v_tax_info->>'sgst_rate')::numeric, 0);
            v_taxable NUMERIC := GREATEST((v_subtotal + v_custom_total) - v_coupon_discount, 0);
        BEGIN
            IF (v_tax_info->>'is_tax_inclusive')::boolean = TRUE THEN
                v_tax_total := ROUND(v_taxable - (v_taxable / (1 + (v_rate / 100.0))), 2);
                v_grand_total := GREATEST(v_taxable + v_delivery_fee, 0);
            ELSE
                v_tax_total := ROUND((v_taxable * v_rate) / 100.0, 2);
                v_grand_total := GREATEST(v_taxable + v_delivery_fee + v_tax_total, 0);
            END IF;
        END;
    ELSE
        v_grand_total := GREATEST((v_subtotal + v_custom_total + v_delivery_fee) - v_coupon_discount, 0);
    END IF;

    RETURN jsonb_build_object(
        'items', v_items_out,
        'subtotal_amount', v_subtotal,
        'customization_total', v_custom_total,
        'rule_discount', v_rule_discount,
        'coupon_discount', v_coupon_discount,
        'coupon_error', v_coupon_error,
        'delivery_fee', v_delivery_fee,
        'tax_total', v_tax_total,
        'tax_info', v_tax_info,
        'grand_total', v_grand_total,
        'max_lead_time_hours', GREATEST(v_max_lead_hours, COALESCE(v_settings.default_lead_time_hours, 0))
    );
END;
$$;

GRANT EXECUTE ON FUNCTION public.preview_cart_pricing(JSONB) TO anon, authenticated;

-- 10. PUBLIC DAILY AVAILABILITY CHECK RPC
CREATE OR REPLACE FUNCTION public.get_date_availability(p_date DATE)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_holiday public.holidays_and_unavailable_dates;
    v_cap public.daily_baking_capacity;
    v_default_cap INTEGER;
    v_max_orders INTEGER;
    v_booked INTEGER := 0;
BEGIN
    SELECT * INTO v_holiday
    FROM public.holidays_and_unavailable_dates
    WHERE unavailable_date = p_date;

    SELECT daily_baking_capacity_limit INTO v_default_cap
    FROM public.business_settings
    WHERE singleton_key = 'default';

    SELECT * INTO v_cap
    FROM public.daily_baking_capacity
    WHERE capacity_date = p_date;

    v_max_orders := COALESCE(v_cap.max_orders, v_default_cap);
    v_booked := COALESCE(v_cap.booked_orders, 0);

    RETURN jsonb_build_object(
        'date', p_date,
        'is_holiday', FOUND AND (v_holiday.block_delivery OR v_holiday.block_pickup),
        'block_delivery', COALESCE(v_holiday.block_delivery, FALSE),
        'block_pickup', COALESCE(v_holiday.block_pickup, FALSE),
        'holiday_reason', v_holiday.reason,
        'max_orders', v_max_orders,
        'booked_orders', v_booked,
        'capacity_full', (v_max_orders IS NOT NULL AND v_booked >= v_max_orders)
    );
END;
$$;

GRANT EXECUTE ON FUNCTION public.get_date_availability(DATE) TO anon, authenticated;

-- 11. ATOMIC SERVER-VALIDATED ORDER CREATION RPC (REGISTERED OR GUEST)
CREATE OR REPLACE FUNCTION public.place_customer_order(p_payload JSONB)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
    v_uid UUID := auth.uid();
    v_customer_id UUID;
    v_settings public.business_settings;
    v_fulfilment public.fulfilment_type_enum;
    v_scheduled_date DATE;
    v_time_slot_id UUID;
    v_slot_label TEXT;
    v_area public.delivery_areas;
    v_holiday public.holidays_and_unavailable_dates;
    v_cap_limit INTEGER;
    v_cap_row public.daily_baking_capacity;
    v_item JSONB;
    v_prod public.products;
    v_variant public.product_variants;
    v_rule public.product_price_rules;
    v_tax public.tax_configurations;
    v_inv public.product_inventory;
    v_opt_val_id UUID;
    v_opt_val RECORD;
    v_qty INTEGER;
    v_unit_price NUMERIC(12,2);
    v_effective_unit_price NUMERIC(12,2);
    v_extra_charge NUMERIC(12,2);
    v_line_total NUMERIC(12,2);
    v_subtotal NUMERIC(12,2) := 0;
    v_custom_total NUMERIC(12,2) := 0;
    v_delivery_fee NUMERIC(12,2) := 0;
    v_discount_total NUMERIC(12,2) := 0;
    v_tax_total NUMERIC(12,2) := 0;
    v_tax_snapshot JSONB := '{}'::jsonb;
    v_grand_total NUMERIC(12,2) := 0;
    v_coupon_code TEXT;
    v_coupon_res JSONB;
    v_payment_choice TEXT;
    v_order_id UUID;
    v_order_number TEXT;
    v_max_lead_hours INTEGER := 0;
    v_min_date DATE;
    v_selected_options JSONB;
    v_customer_name TEXT;
    v_customer_phone TEXT;
    v_customer_email TEXT;
BEGIN
    SELECT * INTO v_settings FROM public.business_settings WHERE singleton_key = 'default' LIMIT 1;

    v_customer_name := TRIM(COALESCE(p_payload->>'customer_name', ''));
    v_customer_phone := TRIM(COALESCE(p_payload->>'customer_phone', ''));
    v_customer_email := NULLIF(TRIM(COALESCE(p_payload->>'customer_email', '')), '');

    IF v_customer_name = '' OR v_customer_phone = '' THEN
        RAISE EXCEPTION 'Customer name and phone number are required.';
    END IF;

    IF jsonb_array_length(COALESCE(p_payload->'items', '[]'::jsonb)) = 0 THEN
        RAISE EXCEPTION 'Your shopping cart is empty.';
    END IF;

    v_fulfilment := COALESCE(p_payload->>'fulfilment_type', 'delivery')::public.fulfilment_type_enum;
    v_scheduled_date := (p_payload->>'scheduled_date')::date;
    IF v_scheduled_date IS NULL THEN
        RAISE EXCEPTION 'Please select a delivery or pickup date.';
    END IF;

    IF v_scheduled_date < (NOW() AT TIME ZONE COALESCE(v_settings.timezone, 'Asia/Kolkata'))::date THEN
        RAISE EXCEPTION 'Scheduled date cannot be in the past.';
    END IF;

    IF v_scheduled_date > ((NOW() AT TIME ZONE COALESCE(v_settings.timezone, 'Asia/Kolkata'))::date + COALESCE(v_settings.advance_booking_days, 30)) THEN
        RAISE EXCEPTION 'Selected date is beyond the allowed advance booking window.';
    END IF;

    SELECT * INTO v_holiday FROM public.holidays_and_unavailable_dates WHERE unavailable_date = v_scheduled_date;
    IF FOUND THEN
        IF (v_fulfilment = 'delivery' AND v_holiday.block_delivery) OR (v_fulfilment = 'pickup' AND v_holiday.block_pickup) THEN
            RAISE EXCEPTION 'Selected date (%) is unavailable: %', v_scheduled_date, v_holiday.reason;
        END IF;
    END IF;

    IF NULLIF(p_payload->>'time_slot_id', '') IS NOT NULL THEN
        v_time_slot_id := (p_payload->>'time_slot_id')::uuid;
        SELECT label INTO v_slot_label FROM public.time_slots
        WHERE id = v_time_slot_id AND is_active = TRUE
          AND (fulfilment_type = 'both' OR fulfilment_type = v_fulfilment::text);
        IF NOT FOUND THEN
            RAISE EXCEPTION 'Selected time slot is unavailable for %.', v_fulfilment;
        END IF;
    END IF;

    INSERT INTO public.daily_baking_capacity (capacity_date, max_orders, booked_orders)
    VALUES (v_scheduled_date, v_settings.daily_baking_capacity_limit, 0)
    ON CONFLICT (capacity_date) DO NOTHING;

    SELECT * INTO v_cap_row FROM public.daily_baking_capacity WHERE capacity_date = v_scheduled_date FOR UPDATE;
    v_cap_limit := COALESCE(v_cap_row.max_orders, v_settings.daily_baking_capacity_limit);
    IF v_cap_limit IS NOT NULL AND v_cap_row.booked_orders >= v_cap_limit THEN
        RAISE EXCEPTION 'Daily baking capacity is full for %. Please select another date.', v_scheduled_date;
    END IF;

    IF v_uid IS NOT NULL THEN
        SELECT id INTO v_customer_id FROM public.customers WHERE user_id = v_uid LIMIT 1;
        IF v_customer_id IS NULL THEN
            INSERT INTO public.customers (user_id, full_name, email, phone)
            VALUES (v_uid, v_customer_name, v_customer_email, v_customer_phone)
            RETURNING id INTO v_customer_id;
        END IF;
    ELSE
        INSERT INTO public.customers (user_id, full_name, email, phone)
        VALUES (NULL, v_customer_name, v_customer_email, v_customer_phone)
        RETURNING id INTO v_customer_id;
    END IF;

    v_payment_choice := COALESCE(p_payload->>'payment_method', 'online_pending');
    IF v_payment_choice = 'cod' AND NOT COALESCE(v_settings.enable_cod, FALSE) THEN
        RAISE EXCEPTION 'Cash on Delivery is currently disabled.';
    END IF;
    IF v_payment_choice = 'pay_on_pickup' AND NOT COALESCE(v_settings.enable_pay_on_pickup, FALSE) THEN
        RAISE EXCEPTION 'Payment on Pickup is currently disabled.';
    END IF;

    v_order_number := 'BB-' || TO_CHAR(NOW(), 'YYMMDD') || '-' || UPPER(SUBSTRING(REPLACE(gen_random_uuid()::text, '-', ''), 1, 5));

    INSERT INTO public.orders (
        order_number, customer_id, customer_name, customer_email, customer_phone,
        fulfilment_type, delivery_area_id, pickup_location_id, delivery_address_snapshot,
        scheduled_date, time_slot_id, time_slot_snapshot,
        is_gift, recipient_name, recipient_phone, gift_message, delivery_instructions,
        currency, order_status, payment_status, fulfilment_status
    ) VALUES (
        v_order_number, v_customer_id, v_customer_name, v_customer_email, v_customer_phone,
        v_fulfilment,
        NULLIF(p_payload->>'delivery_area_id', '')::uuid,
        NULLIF(p_payload->>'pickup_location_id', '')::uuid,
        COALESCE(p_payload->'delivery_address', '{}'::jsonb),
        v_scheduled_date,
        v_time_slot_id,
        v_slot_label,
        COALESCE((p_payload->>'is_gift')::boolean, FALSE),
        NULLIF(TRIM(COALESCE(p_payload->>'recipient_name', '')), ''),
        NULLIF(TRIM(COALESCE(p_payload->>'recipient_phone', '')), ''),
        NULLIF(TRIM(COALESCE(p_payload->>'gift_message', '')), ''),
        NULLIF(TRIM(COALESCE(p_payload->>'delivery_instructions', '')), ''),
        COALESCE(v_settings.default_currency, 'INR'),
        'pending',
        CASE WHEN v_payment_choice IN ('cod', 'pay_on_pickup') THEN 'unpaid'::public.payment_status_enum ELSE 'pending'::public.payment_status_enum END,
        'scheduled'
    )
    RETURNING id INTO v_order_id;

    FOR v_item IN SELECT * FROM jsonb_array_elements(p_payload->'items') LOOP
        v_qty := COALESCE((v_item->>'quantity')::integer, 1);
        IF v_qty <= 0 THEN
            RAISE EXCEPTION 'Item quantity must be positive.';
        END IF;

        SELECT * INTO v_prod
        FROM public.products
        WHERE id = (v_item->>'product_id')::uuid
          AND status = 'active'
          AND is_available = TRUE;
        IF NOT FOUND THEN
            RAISE EXCEPTION 'One or more selected products are no longer available.';
        END IF;
        IF v_prod.product_type = 'quotation_required' THEN
            RAISE EXCEPTION 'Product "%" requires a custom quotation and cannot be checked out directly.', v_prod.name;
        END IF;

        IF v_prod.preparation_lead_time_hours > v_max_lead_hours THEN
            v_max_lead_hours := v_prod.preparation_lead_time_hours;
        END IF;

        v_unit_price := v_prod.selling_price;
        v_extra_charge := 0;
        v_selected_options := COALESCE(v_item->'selected_options', '[]'::jsonb);

        IF NULLIF(v_item->>'variant_id', '') IS NOT NULL THEN
            SELECT * INTO v_variant
            FROM public.product_variants
            WHERE id = (v_item->>'variant_id')::uuid
              AND product_id = v_prod.id
              AND is_available = TRUE;
            IF NOT FOUND THEN
                RAISE EXCEPTION 'Selected product variant for "%" is unavailable.', v_prod.name;
            END IF;
            IF v_variant.selling_price IS NOT NULL THEN
                v_unit_price := v_variant.selling_price;
            END IF;
            v_extra_charge := v_extra_charge + COALESCE(v_variant.additional_charge, 0);
        END IF;

        IF jsonb_typeof(v_item->'option_value_ids') = 'array' THEN
            FOR v_opt_val_id IN
                SELECT value::text::uuid FROM jsonb_array_elements_text(v_item->'option_value_ids')
            LOOP
                SELECT pov.label, pov.additional_charge, pov.requires_quote, po.name AS option_name
                INTO v_opt_val
                FROM public.product_option_values pov
                JOIN public.product_options po ON po.id = pov.option_id
                WHERE pov.id = v_opt_val_id AND pov.is_active = TRUE;

                IF NOT FOUND THEN
                    RAISE EXCEPTION 'Selected customization option is no longer available.';
                END IF;
                IF v_opt_val.requires_quote THEN
                    RAISE EXCEPTION 'Option "%" requires a custom cake quotation.', v_opt_val.label;
                END IF;
                v_extra_charge := v_extra_charge + COALESCE(v_opt_val.additional_charge, 0);
            END LOOP;
        END IF;

        v_effective_unit_price := v_unit_price;
        SELECT * INTO v_rule
        FROM public.product_price_rules
        WHERE is_active = TRUE
          AND (valid_from IS NULL OR NOW() >= valid_from)
          AND (valid_until IS NULL OR NOW() <= valid_until)
          AND (product_id = v_prod.id OR category_id = v_prod.category_id)
        ORDER BY priority DESC, created_at DESC
        LIMIT 1;
        IF FOUND THEN
            IF v_rule.promo_selling_price IS NOT NULL THEN
                v_effective_unit_price := LEAST(v_unit_price, v_rule.promo_selling_price);
            ELSIF v_rule.discount_type = 'percentage' THEN
                v_effective_unit_price := GREATEST(v_unit_price - ROUND((v_unit_price * v_rule.discount_value) / 100.0, 2), 0);
            ELSE
                v_effective_unit_price := GREATEST(v_unit_price - v_rule.discount_value, 0);
            END IF;
        END IF;

        IF v_prod.track_stock THEN
            SELECT * INTO v_inv
            FROM public.product_inventory
            WHERE product_id = v_prod.id AND variant_id IS NULL
            FOR UPDATE;

            IF NOT FOUND OR (v_inv.quantity_on_hand - v_inv.reserved_quantity) < v_qty THEN
                RAISE EXCEPTION 'Insufficient stock for "%".', v_prod.name;
            END IF;

            UPDATE public.product_inventory
            SET quantity_on_hand = quantity_on_hand - v_qty,
                last_adjusted_at = NOW()
            WHERE id = v_inv.id;

            INSERT INTO public.stock_movements (
                inventory_id, product_id, movement_type, quantity_change,
                quantity_before, quantity_after, reason, reference_type, reference_id
            ) VALUES (
                v_inv.id, v_prod.id, 'order_deduction', -v_qty,
                v_inv.quantity_on_hand, v_inv.quantity_on_hand - v_qty,
                format('Order %s placed', v_order_number), 'orders', v_order_id
            );
        END IF;

        v_line_total := (v_effective_unit_price + v_extra_charge) * v_qty;
        v_subtotal := v_subtotal + (v_effective_unit_price * v_qty);
        v_custom_total := v_custom_total + (v_extra_charge * v_qty);

        INSERT INTO public.order_items (
            order_id, product_id, variant_id, product_name_snapshot, sku_snapshot,
            product_type_snapshot, selected_options_snapshot, personalized_message,
            special_instructions, quantity, unit_price, customization_charge, discount_allocated, line_total
        ) VALUES (
            v_order_id, v_prod.id, NULLIF(v_item->>'variant_id', '')::uuid, v_prod.name, v_prod.sku,
            v_prod.product_type, v_selected_options,
            NULLIF(TRIM(COALESCE(p_payload->>'personalized_message', v_item->>'personalized_message', '')), ''),
            NULLIF(TRIM(COALESCE(v_item->>'special_instructions', '')), ''),
            v_qty, v_effective_unit_price, v_extra_charge, ((v_unit_price - v_effective_unit_price) * v_qty), v_line_total
        );
    END LOOP;

    v_min_date := ((NOW() + (GREATEST(v_max_lead_hours, COALESCE(v_settings.default_lead_time_hours, 0)) * INTERVAL '1 hour')) AT TIME ZONE COALESCE(v_settings.timezone, 'Asia/Kolkata'))::date;
    IF v_scheduled_date < v_min_date THEN
        RAISE EXCEPTION 'Earliest available date for items in your cart is % due to preparation lead time.', v_min_date;
    END IF;

    IF v_fulfilment = 'delivery' THEN
        IF NULLIF(p_payload->>'delivery_area_id', '') IS NULL THEN
            RAISE EXCEPTION 'Please select a delivery area.';
        END IF;
        SELECT * INTO v_area FROM public.delivery_areas WHERE id = (p_payload->>'delivery_area_id')::uuid AND is_active = TRUE;
        IF NOT FOUND THEN
            RAISE EXCEPTION 'Selected delivery area is not serviceable.';
        END IF;
        IF (v_subtotal + v_custom_total) < GREATEST(v_area.min_order_value, COALESCE(v_settings.min_order_value, 0)) THEN
            RAISE EXCEPTION 'Minimum order value for % is INR %.', v_area.locality_name, GREATEST(v_area.min_order_value, COALESCE(v_settings.min_order_value, 0));
        END IF;
        IF v_area.free_delivery_threshold IS NOT NULL AND (v_subtotal + v_custom_total) >= v_area.free_delivery_threshold THEN
            v_delivery_fee := 0;
        ELSE
            v_delivery_fee := v_area.delivery_fee;
        END IF;
    ELSE
        IF (v_subtotal + v_custom_total) < COALESCE(v_settings.min_order_value, 0) THEN
            RAISE EXCEPTION 'Minimum order value is INR %.', v_settings.min_order_value;
        END IF;
    END IF;

    v_coupon_code := NULLIF(TRIM(COALESCE(p_payload->>'coupon_code', '')), '');
    IF v_coupon_code IS NOT NULL THEN
        v_coupon_res := public.validate_coupon_code(v_coupon_code, v_subtotal + v_custom_total);
        v_discount_total := COALESCE((v_coupon_res->>'discount_amount')::numeric, 0);
        UPDATE public.coupons SET used_count = used_count + 1 WHERE UPPER(code) = UPPER(v_coupon_code);
    END IF;

    -- Apply GST ONLY if explicitly enabled and owner-approved
    IF COALESCE(v_settings.gst_enabled, FALSE) = TRUE THEN
        SELECT * INTO v_tax
        FROM public.tax_configurations
        WHERE is_active = TRUE
          AND owner_approved = TRUE
          AND (effective_from IS NULL OR CURRENT_DATE >= effective_from)
          AND (effective_until IS NULL OR CURRENT_DATE <= effective_until)
        ORDER BY created_at DESC
        LIMIT 1;
        IF FOUND THEN
            DECLARE
                v_rate NUMERIC := v_tax.cgst_rate + v_tax.sgst_rate;
                v_taxable NUMERIC := GREATEST((v_subtotal + v_custom_total) - v_discount_total, 0);
            BEGIN
                IF v_tax.is_tax_inclusive THEN
                    v_tax_total := ROUND(v_taxable - (v_taxable / (1 + (v_rate / 100.0))), 2);
                    v_grand_total := GREATEST(v_taxable + v_delivery_fee, 0);
                ELSE
                    v_tax_total := ROUND((v_taxable * v_rate) / 100.0, 2);
                    v_grand_total := GREATEST(v_taxable + v_delivery_fee + v_tax_total, 0);
                END IF;
                v_tax_snapshot := jsonb_build_object(
                    'tax_name', v_tax.tax_name,
                    'cgst_rate', v_tax.cgst_rate,
                    'sgst_rate', v_tax.sgst_rate,
                    'igst_rate', v_tax.igst_rate,
                    'is_tax_inclusive', v_tax.is_tax_inclusive,
                    'tax_amount', v_tax_total
                );
            END;
        ELSE
            v_grand_total := GREATEST((v_subtotal + v_custom_total + v_delivery_fee) - v_discount_total, 0);
        END IF;
    ELSE
        v_grand_total := GREATEST((v_subtotal + v_custom_total + v_delivery_fee) - v_discount_total, 0);
    END IF;

    UPDATE public.orders
    SET subtotal_amount = v_subtotal,
        customization_total = v_custom_total,
        delivery_fee = v_delivery_fee,
        discount_total = v_discount_total,
        tax_total = v_tax_total,
        tax_snapshot = v_tax_snapshot,
        grand_total = v_grand_total,
        coupon_code_snapshot = CASE WHEN v_discount_total > 0 THEN UPPER(v_coupon_code) ELSE NULL END
    WHERE id = v_order_id;

    UPDATE public.daily_baking_capacity
    SET booked_orders = booked_orders + 1
    WHERE capacity_date = v_scheduled_date;

    -- Clear authenticated user's persisted cart upon successful order
    IF v_uid IS NOT NULL THEN
        DELETE FROM public.cart_items WHERE user_id = v_uid;
    END IF;

    INSERT INTO public.order_status_history (order_id, status_domain, from_status, to_status, changed_by, note)
    VALUES (v_order_id, 'order', NULL, 'pending', v_uid, format('Order placed via storefront (%s)', v_payment_choice));

    INSERT INTO public.admin_notifications (event_type, title, message, severity, entity_type, entity_id)
    VALUES (
        'new_order',
        format('New Order %s', v_order_number),
        format('%s placed a %s order for INR %s.', v_customer_name, v_fulfilment, v_grand_total),
        'info',
        'orders',
        v_order_id
    );

    RETURN jsonb_build_object(
        'order_id', v_order_id,
        'order_number', v_order_number,
        'subtotal_amount', v_subtotal,
        'customization_total', v_custom_total,
        'delivery_fee', v_delivery_fee,
        'discount_total', v_discount_total,
        'tax_total', v_tax_total,
        'grand_total', v_grand_total,
        'order_status', 'pending',
        'payment_status', CASE WHEN v_payment_choice IN ('cod', 'pay_on_pickup') THEN 'unpaid' ELSE 'pending' END
    );
END;
$$;

GRANT EXECUTE ON FUNCTION public.place_customer_order(JSONB) TO anon, authenticated;

-- 12. CUSTOM CAKE ENQUIRY SUBMISSION RPC
CREATE OR REPLACE FUNCTION public.submit_custom_cake_request(p_payload JSONB)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
    v_uid UUID := auth.uid();
    v_customer_id UUID;
    v_req_number TEXT;
    v_req_id UUID;
    v_name TEXT := TRIM(COALESCE(p_payload->>'customer_name', ''));
    v_phone TEXT := TRIM(COALESCE(p_payload->>'customer_phone', ''));
    v_email TEXT := NULLIF(TRIM(COALESCE(p_payload->>'customer_email', '')), '');
BEGIN
    IF v_name = '' OR v_phone = '' THEN
        RAISE EXCEPTION 'Name and phone number are required.';
    END IF;

    IF v_uid IS NOT NULL THEN
        SELECT id INTO v_customer_id FROM public.customers WHERE user_id = v_uid LIMIT 1;
        IF v_customer_id IS NULL THEN
            INSERT INTO public.customers (user_id, full_name, email, phone)
            VALUES (v_uid, v_name, v_email, v_phone)
            RETURNING id INTO v_customer_id;
        END IF;
    END IF;

    v_req_number := 'CCQ-' || TO_CHAR(NOW(), 'YYMMDD') || '-' || UPPER(SUBSTRING(REPLACE(gen_random_uuid()::text, '-', ''), 1, 5));

    INSERT INTO public.custom_cake_requests (
        request_number, customer_id, customer_name, customer_email, customer_phone,
        occasion, preferred_date, fulfilment_type, servings_or_weight,
        flavor_preference, filling_preference, frosting_preference, color_theme,
        design_notes, personalized_message, special_instructions, reference_image_paths
    ) VALUES (
        v_req_number, v_customer_id, v_name, v_email, v_phone,
        NULLIF(TRIM(COALESCE(p_payload->>'occasion', '')), ''),
        NULLIF(p_payload->>'preferred_date', '')::date,
        COALESCE(p_payload->>'fulfilment_type', 'pickup')::public.fulfilment_type_enum,
        NULLIF(TRIM(COALESCE(p_payload->>'servings_or_weight', '')), ''),
        NULLIF(TRIM(COALESCE(p_payload->>'flavor_preference', '')), ''),
        NULLIF(TRIM(COALESCE(p_payload->>'filling_preference', '')), ''),
        NULLIF(TRIM(COALESCE(p_payload->>'frosting_preference', '')), ''),
        NULLIF(TRIM(COALESCE(p_payload->>'color_theme', '')), ''),
        NULLIF(TRIM(COALESCE(p_payload->>'design_notes', '')), ''),
        NULLIF(TRIM(COALESCE(p_payload->>'personalized_message', '')), ''),
        NULLIF(TRIM(COALESCE(p_payload->>'special_instructions', '')), ''),
        COALESCE(ARRAY(SELECT jsonb_array_elements_text(p_payload->'reference_image_paths')), ARRAY[]::TEXT[])
    )
    RETURNING id INTO v_req_id;

    INSERT INTO public.admin_notifications (event_type, title, message, severity, entity_type, entity_id)
    VALUES (
        'custom_cake_request',
        format('Custom Cake Request %s', v_req_number),
        format('%s submitted a custom cake enquiry.', v_name),
        'info',
        'custom_cake_requests',
        v_req_id
    );

    RETURN jsonb_build_object('id', v_req_id, 'request_number', v_req_number, 'status', 'submitted');
END;
$$;

GRANT EXECUTE ON FUNCTION public.submit_custom_cake_request(JSONB) TO anon, authenticated;

-- 13. CUSTOMER ORDER TRACKING RPC (BY ORDER NUMBER + PHONE)
CREATE OR REPLACE FUNCTION public.track_order_by_number_and_phone(
    p_order_number TEXT,
    p_phone TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_order public.orders;
    v_items JSONB;
    v_history JSONB;
BEGIN
    SELECT * INTO v_order
    FROM public.orders
    WHERE UPPER(order_number) = UPPER(TRIM(p_order_number))
      AND REGEXP_REPLACE(customer_phone, '\D', '', 'g') = REGEXP_REPLACE(TRIM(p_phone), '\D', '', 'g')
    LIMIT 1;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'No order found matching that Order Number and Phone Number.';
    END IF;

    SELECT COALESCE(jsonb_agg(row_to_json(i)), '[]'::jsonb) INTO v_items
    FROM (
        SELECT product_name_snapshot, quantity, unit_price, customization_charge, line_total, personalized_message
        FROM public.order_items WHERE order_id = v_order.id
    ) i;

    SELECT COALESCE(jsonb_agg(row_to_json(h) ORDER BY h.created_at DESC), '[]'::jsonb) INTO v_history
    FROM (
        SELECT status_domain, from_status, to_status, note, created_at
        FROM public.order_status_history WHERE order_id = v_order.id
    ) h;

    RETURN jsonb_build_object(
        'id', v_order.id,
        'order_number', v_order.order_number,
        'customer_name', v_order.customer_name,
        'fulfilment_type', v_order.fulfilment_type,
        'scheduled_date', v_order.scheduled_date,
        'time_slot_snapshot', v_order.time_slot_snapshot,
        'subtotal_amount', v_order.subtotal_amount,
        'customization_total', v_order.customization_total,
        'delivery_fee', v_order.delivery_fee,
        'discount_total', v_order.discount_total,
        'tax_total', v_order.tax_total,
        'grand_total', v_order.grand_total,
        'order_status', v_order.order_status,
        'payment_status', v_order.payment_status,
        'fulfilment_status', v_order.fulfilment_status,
        'created_at', v_order.created_at,
        'items', v_items,
        'history', v_history
    );
END;
$$;

GRANT EXECUTE ON FUNCTION public.track_order_by_number_and_phone(TEXT, TEXT) TO anon, authenticated;

-- 14. CUSTOMER CANCELLATION REQUEST RPC
CREATE OR REPLACE FUNCTION public.request_order_cancellation(
    p_order_number TEXT,
    p_phone TEXT,
    p_reason TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
    v_order public.orders;
    v_req_id UUID;
BEGIN
    IF TRIM(COALESCE(p_reason, '')) = '' THEN
        RAISE EXCEPTION 'Cancellation reason is required.';
    END IF;

    SELECT * INTO v_order
    FROM public.orders
    WHERE UPPER(order_number) = UPPER(TRIM(p_order_number))
      AND REGEXP_REPLACE(customer_phone, '\D', '', 'g') = REGEXP_REPLACE(TRIM(p_phone), '\D', '', 'g')
    LIMIT 1;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Order not found for those details.';
    END IF;

    IF v_order.order_status IN ('completed', 'cancelled', 'rejected') THEN
        RAISE EXCEPTION 'This order can no longer be cancelled.';
    END IF;

    INSERT INTO public.order_cancellation_requests (order_id, requested_by, reason, status)
    VALUES (v_order.id, auth.uid(), TRIM(p_reason), 'pending')
    RETURNING id INTO v_req_id;

    INSERT INTO public.admin_notifications (event_type, title, message, severity, entity_type, entity_id)
    VALUES (
        'system_event',
        format('Cancellation Request: %s', v_order.order_number),
        format('%s requested cancellation: %s', v_order.customer_name, TRIM(p_reason)),
        'warning',
        'orders',
        v_order.id
    );

    RETURN jsonb_build_object('id', v_req_id, 'status', 'pending');
END;
$$;

GRANT EXECUTE ON FUNCTION public.request_order_cancellation(TEXT, TEXT, TEXT) TO anon, authenticated;

-- 15. CUSTOMER QUOTATION APPROVAL / DECLINE RPC
CREATE OR REPLACE FUNCTION public.respond_to_quotation(
    p_quotation_id UUID,
    p_decision TEXT
)
RETURNS public.quotations
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
    v_uid UUID := auth.uid();
    v_quote public.quotations;
    v_status public.quotation_status_enum;
BEGIN
    IF v_uid IS NULL THEN
        RAISE EXCEPTION 'Authentication required to respond to a quotation.';
    END IF;

    IF p_decision NOT IN ('approved', 'declined') THEN
        RAISE EXCEPTION 'Invalid quotation decision.';
    END IF;

    SELECT q.* INTO v_quote
    FROM public.quotations q
    JOIN public.customers c ON c.id = q.customer_id
    WHERE q.id = p_quotation_id AND c.user_id = v_uid
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Quotation not found for your account.';
    END IF;

    IF v_quote.valid_until IS NOT NULL AND NOW() > v_quote.valid_until AND p_decision = 'approved' THEN
        RAISE EXCEPTION 'This quotation has expired.';
    END IF;

    v_status := p_decision::public.quotation_status_enum;

    UPDATE public.quotations
    SET status = v_status,
        responded_at = NOW()
    WHERE id = p_quotation_id
    RETURNING * INTO v_quote;

    INSERT INTO public.admin_notifications (event_type, title, message, severity, entity_type, entity_id)
    VALUES (
        'quotation_update',
        format('Quotation %s %s', v_quote.quotation_number, p_decision),
        format('Customer %s quotation %s.', p_decision, v_quote.quotation_number),
        'info',
        'quotations',
        v_quote.id
    );

    RETURN v_quote;
END;
$$;

GRANT EXECUTE ON FUNCTION public.respond_to_quotation(UUID, TEXT) TO authenticated;
