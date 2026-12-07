-- ============================================================================
-- 01. FILE HEADER AND EXECUTION INSTRUCTIONS
-- ============================================================================
-- Project      : Butter & Bloom — Premium Artisan Bakery & Patisserie
-- Purpose      : Canonical consolidated Supabase PostgreSQL database setup
-- Phase        : Phase 1 — Complete Admin Panel and Database Setup
-- Target       : Supabase PostgreSQL (SQL Editor manual execution)
--
-- EXECUTION INSTRUCTIONS:
-- 1. Open your Supabase project -> SQL Editor -> New query.
-- 2. Paste the ENTIRE contents of this file (Sections 01 to 43).
-- 3. Execute the script and confirm there are no errors.
-- 4. Review the verification query outputs at the bottom (Section 43).
-- 5. Create your first Admin user in Supabase Dashboard -> Authentication -> Users.
-- 6. Promote that user to Super Administrator by running in SQL Editor:
--      SELECT public.bootstrap_super_admin('your-admin-email@domain.com');
-- 7. Never expose your Supabase service_role key in frontend code.
-- ============================================================================


-- ============================================================================
-- 02. REQUIRED EXTENSION CHECKS
-- ============================================================================
CREATE EXTENSION IF NOT EXISTS pgcrypto;


-- ============================================================================
-- 03. COMMON UTILITY FUNCTIONS
-- ============================================================================
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.normalize_code_text(p_text TEXT)
RETURNS TEXT
LANGUAGE sql
IMMUTABLE
AS $$
    SELECT UPPER(TRIM(p_text));
$$;


-- ============================================================================
-- 04. ENUMS AND LOOKUP DEFINITIONS
-- ============================================================================
DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'app_role') THEN
        CREATE TYPE public.app_role AS ENUM (
            'super_admin',
            'admin',
            'manager',
            'order_handler',
            'delivery_staff',
            'customer'
        );
    END IF;
END $$;

DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'product_type_enum') THEN
        CREATE TYPE public.product_type_enum AS ENUM (
            'ready_made',
            'made_to_order',
            'customizable',
            'quotation_required'
        );
    END IF;
END $$;

DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'product_status_enum') THEN
        CREATE TYPE public.product_status_enum AS ENUM (
            'draft',
            'active',
            'inactive',
            'archived'
        );
    END IF;
END $$;

DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'option_input_type_enum') THEN
        CREATE TYPE public.option_input_type_enum AS ENUM (
            'single_select',
            'multi_select',
            'text_input',
            'color_swatch'
        );
    END IF;
END $$;

DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'supplier_type_enum') THEN
        CREATE TYPE public.supplier_type_enum AS ENUM (
            'baking_ingredients',
            'packaging',
            'decoration_materials',
            'other_supplies'
        );
    END IF;
END $$;

DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'stock_movement_type_enum') THEN
        CREATE TYPE public.stock_movement_type_enum AS ENUM (
            'initial_set',
            'restock',
            'adjustment_in',
            'adjustment_out',
            'order_deduction',
            'order_restore',
            'damage_waste'
        );
    END IF;
END $$;

DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'discount_type_enum') THEN
        CREATE TYPE public.discount_type_enum AS ENUM (
            'fixed',
            'percentage'
        );
    END IF;
END $$;

DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'tax_applicability_enum') THEN
        CREATE TYPE public.tax_applicability_enum AS ENUM (
            'all_products',
            'specific_categories',
            'specific_products',
            'delivery_charges'
        );
    END IF;
END $$;

DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'order_status_enum') THEN
        CREATE TYPE public.order_status_enum AS ENUM (
            'pending',
            'accepted',
            'rejected',
            'processing',
            'ready_for_pickup',
            'out_for_delivery',
            'completed',
            'cancelled'
        );
    END IF;
END $$;

DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'payment_status_enum') THEN
        CREATE TYPE public.payment_status_enum AS ENUM (
            'unpaid',
            'pending',
            'paid',
            'partially_paid',
            'failed',
            'refund_pending',
            'partially_refunded',
            'refunded'
        );
    END IF;
END $$;

DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'fulfilment_status_enum') THEN
        CREATE TYPE public.fulfilment_status_enum AS ENUM (
            'unscheduled',
            'scheduled',
            'preparing',
            'packed',
            'ready_for_pickup',
            'dispatched',
            'delivered',
            'picked_up',
            'delivery_failed'
        );
    END IF;
END $$;

DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'fulfilment_type_enum') THEN
        CREATE TYPE public.fulfilment_type_enum AS ENUM (
            'delivery',
            'pickup'
        );
    END IF;
END $$;

DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'quotation_status_enum') THEN
        CREATE TYPE public.quotation_status_enum AS ENUM (
            'submitted',
            'under_review',
            'quoted',
            'approved',
            'declined',
            'expired',
            'converted_to_order'
        );
    END IF;
END $$;

DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'cancellation_status_enum') THEN
        CREATE TYPE public.cancellation_status_enum AS ENUM (
            'pending',
            'approved',
            'rejected'
        );
    END IF;
END $$;

DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'content_section_type_enum') THEN
        CREATE TYPE public.content_section_type_enum AS ENUM (
            'hero_banner',
            'promotional_section',
            'about_us',
            'brand_story',
            'contact_details',
            'faq',
            'policy',
            'gallery_item',
            'featured_collection',
            'seasonal_content'
        );
    END IF;
END $$;


-- ============================================================================
-- 05. USER PROFILES
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.user_profiles (
    id              UUID PRIMARY KEY,
    email           TEXT NOT NULL UNIQUE,
    full_name       TEXT NOT NULL DEFAULT '',
    phone           TEXT,
    avatar_url      TEXT,
    is_active       BOOLEAN NOT NULL DEFAULT TRUE,
    is_staff        BOOLEAN NOT NULL DEFAULT FALSE,
    notes           TEXT,
    last_login_at   TIMESTAMPTZ,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_user_profiles_auth_user
        FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE
);


-- ============================================================================
-- 06. ROLES AND PERMISSIONS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.roles (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    role_key        public.app_role NOT NULL UNIQUE,
    display_name    TEXT NOT NULL,
    description     TEXT,
    is_system_role  BOOLEAN NOT NULL DEFAULT TRUE,
    is_active       BOOLEAN NOT NULL DEFAULT TRUE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.permissions (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    permission_key  TEXT NOT NULL UNIQUE,
    module_name     TEXT NOT NULL,
    description     TEXT NOT NULL,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.role_permissions (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    role_id         UUID NOT NULL REFERENCES public.roles(id) ON DELETE CASCADE,
    permission_id   UUID NOT NULL REFERENCES public.permissions(id) ON DELETE CASCADE,
    is_allowed      BOOLEAN NOT NULL DEFAULT FALSE,
    updated_by      UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL,
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_role_permission UNIQUE (role_id, permission_id)
);

CREATE TABLE IF NOT EXISTS public.user_roles (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID NOT NULL REFERENCES public.user_profiles(id) ON DELETE CASCADE,
    role_id         UUID NOT NULL REFERENCES public.roles(id) ON DELETE CASCADE,
    is_active       BOOLEAN NOT NULL DEFAULT TRUE,
    assigned_by     UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_user_role UNIQUE (user_id, role_id)
);


-- ============================================================================
-- 07. BRAND SETTINGS (SINGLE-BRAND STORE)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.brand_settings (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    singleton_key           TEXT NOT NULL UNIQUE DEFAULT 'butter_and_bloom' CHECK (singleton_key = 'butter_and_bloom'),
    brand_name              TEXT NOT NULL DEFAULT 'Butter & Bloom',
    tagline                 TEXT NOT NULL DEFAULT 'Bakery • Patisserie • Desserts',
    brand_description       TEXT,
    logo_url                TEXT,
    logo_storage_path       TEXT,
    brand_email             TEXT,
    brand_phone             TEXT,
    whatsapp_number         TEXT,
    address_text            TEXT,
    social_links            JSONB NOT NULL DEFAULT '{}'::jsonb,
    presentation_settings   JSONB NOT NULL DEFAULT '{}'::jsonb,
    updated_by              UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL,
    created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at              TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- ============================================================================
-- 08. CATEGORIES AND COLLECTIONS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.categories (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    parent_id       UUID REFERENCES public.categories(id) ON DELETE RESTRICT,
    name            TEXT NOT NULL,
    slug            TEXT NOT NULL UNIQUE,
    description     TEXT,
    image_url       TEXT,
    image_path      TEXT,
    display_order   INTEGER NOT NULL DEFAULT 0,
    is_active       BOOLEAN NOT NULL DEFAULT TRUE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_category_no_self_parent CHECK (parent_id IS NULL OR parent_id <> id)
);

CREATE TABLE IF NOT EXISTS public.collections (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name            TEXT NOT NULL,
    slug            TEXT NOT NULL UNIQUE,
    description     TEXT,
    image_url       TEXT,
    is_featured     BOOLEAN NOT NULL DEFAULT FALSE,
    is_active       BOOLEAN NOT NULL DEFAULT TRUE,
    display_order   INTEGER NOT NULL DEFAULT 0,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- ============================================================================
-- 09. PRODUCTS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.products (
    id                          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sku                         TEXT UNIQUE,
    name                        TEXT NOT NULL,
    slug                        TEXT NOT NULL UNIQUE,
    short_description           TEXT,
    description                 TEXT,
    category_id                 UUID NOT NULL REFERENCES public.categories(id) ON DELETE RESTRICT,
    subcategory_id              UUID REFERENCES public.categories(id) ON DELETE SET NULL,
    product_type                public.product_type_enum NOT NULL DEFAULT 'made_to_order',
    status                      public.product_status_enum NOT NULL DEFAULT 'draft',
    selling_price               NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (selling_price >= 0),
    mrp_price                   NUMERIC(12,2) CHECK (mrp_price IS NULL OR mrp_price >= 0),
    is_available                BOOLEAN NOT NULL DEFAULT TRUE,
    track_stock                 BOOLEAN NOT NULL DEFAULT FALSE,
    low_stock_threshold         INTEGER CHECK (low_stock_threshold IS NULL OR low_stock_threshold >= 0),
    preparation_lead_time_hours INTEGER NOT NULL DEFAULT 24 CHECK (preparation_lead_time_hours >= 0),
    ingredients                 TEXT,
    allergens                   TEXT,
    dietary_tags                TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
    occasion_tags               TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
    is_featured                 BOOLEAN NOT NULL DEFAULT FALSE,
    is_bestseller               BOOLEAN NOT NULL DEFAULT FALSE,
    is_seasonal                 BOOLEAN NOT NULL DEFAULT FALSE,
    archived_at                 TIMESTAMPTZ,
    created_by                  UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL,
    updated_by                  UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL,
    created_at                  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at                  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_products_mrp_vs_selling CHECK (mrp_price IS NULL OR mrp_price >= selling_price)
);

CREATE TABLE IF NOT EXISTS public.product_collections (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id      UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
    collection_id   UUID NOT NULL REFERENCES public.collections(id) ON DELETE CASCADE,
    display_order   INTEGER NOT NULL DEFAULT 0,
    CONSTRAINT uq_product_collection UNIQUE (product_id, collection_id)
);


-- ============================================================================
-- 10. PRODUCT IMAGES
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.product_images (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id      UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
    storage_path    TEXT NOT NULL,
    image_url       TEXT NOT NULL,
    alt_text        TEXT NOT NULL DEFAULT '',
    is_primary      BOOLEAN NOT NULL DEFAULT FALSE,
    display_order   INTEGER NOT NULL DEFAULT 0,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- ============================================================================
-- 11. PRODUCT OPTIONS AND VALUES (BAKERY CUSTOMIZATION)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.product_options (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name            TEXT NOT NULL,
    code            TEXT NOT NULL UNIQUE,
    option_category TEXT NOT NULL CHECK (option_category IN (
                        'cake_size', 'cake_weight', 'flavor', 'filling',
                        'frosting', 'color', 'design_type', 'packaging', 'other'
                    )),
    input_type      public.option_input_type_enum NOT NULL DEFAULT 'single_select',
    description     TEXT,
    is_active       BOOLEAN NOT NULL DEFAULT TRUE,
    display_order   INTEGER NOT NULL DEFAULT 0,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.product_option_values (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    option_id           UUID NOT NULL REFERENCES public.product_options(id) ON DELETE CASCADE,
    label               TEXT NOT NULL,
    value_code          TEXT NOT NULL,
    swatch_hex          TEXT,
    additional_charge   NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (additional_charge >= 0),
    is_active           BOOLEAN NOT NULL DEFAULT TRUE,
    requires_quote      BOOLEAN NOT NULL DEFAULT FALSE,
    display_order       INTEGER NOT NULL DEFAULT 0,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_option_value_code UNIQUE (option_id, value_code)
);

CREATE TABLE IF NOT EXISTS public.product_option_assignments (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id      UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
    option_id       UUID NOT NULL REFERENCES public.product_options(id) ON DELETE CASCADE,
    is_required     BOOLEAN NOT NULL DEFAULT FALSE,
    display_order   INTEGER NOT NULL DEFAULT 0,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_product_option_assignment UNIQUE (product_id, option_id)
);

CREATE TABLE IF NOT EXISTS public.product_assigned_option_values (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    assignment_id           UUID NOT NULL REFERENCES public.product_option_assignments(id) ON DELETE CASCADE,
    option_value_id         UUID NOT NULL REFERENCES public.product_option_values(id) ON DELETE CASCADE,
    override_charge         NUMERIC(12,2) CHECK (override_charge IS NULL OR override_charge >= 0),
    is_available            BOOLEAN NOT NULL DEFAULT TRUE,
    requires_quote          BOOLEAN NOT NULL DEFAULT FALSE,
    CONSTRAINT uq_assignment_option_value UNIQUE (assignment_id, option_value_id)
);


-- ============================================================================
-- 12. PRODUCT VARIANTS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.product_variants (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id          UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
    sku                 TEXT UNIQUE,
    variant_label       TEXT NOT NULL,
    option_value_ids    UUID[] NOT NULL DEFAULT ARRAY[]::UUID[],
    attributes_json     JSONB NOT NULL DEFAULT '{}'::jsonb,
    selling_price       NUMERIC(12,2) CHECK (selling_price IS NULL OR selling_price >= 0),
    additional_charge   NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (additional_charge >= 0),
    track_stock         BOOLEAN NOT NULL DEFAULT FALSE,
    stock_quantity      INTEGER NOT NULL DEFAULT 0 CHECK (stock_quantity >= 0),
    is_available        BOOLEAN NOT NULL DEFAULT TRUE,
    is_default          BOOLEAN NOT NULL DEFAULT FALSE,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- ============================================================================
-- 13. SUPPLIERS (BASIC DIRECTORY ONLY — NO PROCUREMENT/AP)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.suppliers (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    supplier_name       TEXT NOT NULL,
    contact_person      TEXT,
    phone               TEXT,
    email               TEXT,
    address             TEXT,
    supplier_type       public.supplier_type_enum NOT NULL DEFAULT 'baking_ingredients',
    materials_supplied  TEXT,
    notes               TEXT,
    is_active           BOOLEAN NOT NULL DEFAULT TRUE,
    created_by          UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- ============================================================================
-- 14. PRODUCT INVENTORY
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.product_inventory (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id              UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
    variant_id              UUID REFERENCES public.product_variants(id) ON DELETE CASCADE,
    quantity_on_hand        INTEGER NOT NULL DEFAULT 0 CHECK (quantity_on_hand >= 0),
    reserved_quantity       INTEGER NOT NULL DEFAULT 0 CHECK (reserved_quantity >= 0),
    low_stock_threshold     INTEGER CHECK (low_stock_threshold IS NULL OR low_stock_threshold >= 0),
    is_tracking_enabled     BOOLEAN NOT NULL DEFAULT FALSE,
    last_adjusted_at        TIMESTAMPTZ,
    created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_reserved_le_on_hand CHECK (reserved_quantity <= quantity_on_hand)
);


-- ============================================================================
-- 15. STOCK MOVEMENTS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.stock_movements (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    inventory_id        UUID NOT NULL REFERENCES public.product_inventory(id) ON DELETE CASCADE,
    product_id          UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
    variant_id          UUID REFERENCES public.product_variants(id) ON DELETE CASCADE,
    movement_type       public.stock_movement_type_enum NOT NULL,
    quantity_change     INTEGER NOT NULL,
    quantity_before     INTEGER NOT NULL CHECK (quantity_before >= 0),
    quantity_after      INTEGER NOT NULL CHECK (quantity_after >= 0),
    reason              TEXT NOT NULL,
    reference_type      TEXT,
    reference_id        UUID,
    created_by          UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- ============================================================================
-- 16. PRODUCT PRICES AND PRICING RULES
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.product_price_rules (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    rule_name           TEXT NOT NULL,
    product_id          UUID REFERENCES public.products(id) ON DELETE CASCADE,
    category_id         UUID REFERENCES public.categories(id) ON DELETE CASCADE,
    rule_scope          TEXT NOT NULL CHECK (rule_scope IN ('product_promo', 'category_promo', 'customization_fee')),
    discount_type       public.discount_type_enum NOT NULL DEFAULT 'percentage',
    discount_value      NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (discount_value >= 0),
    promo_selling_price NUMERIC(12,2) CHECK (promo_selling_price IS NULL OR promo_selling_price >= 0),
    valid_from          TIMESTAMPTZ,
    valid_until         TIMESTAMPTZ,
    priority            INTEGER NOT NULL DEFAULT 0,
    is_active           BOOLEAN NOT NULL DEFAULT TRUE,
    created_by          UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_price_rule_dates CHECK (valid_until IS NULL OR valid_from IS NULL OR valid_until >= valid_from)
);


-- ============================================================================
-- 17. TAX CATEGORIES AND TAX CONFIGURATION (INACTIVE UNTIL OWNER APPROVES)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.tax_categories (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name            TEXT NOT NULL,
    code            TEXT NOT NULL UNIQUE,
    hsn_sac_code    TEXT,
    description     TEXT,
    is_active       BOOLEAN NOT NULL DEFAULT FALSE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.tax_configurations (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tax_category_id     UUID NOT NULL REFERENCES public.tax_categories(id) ON DELETE CASCADE,
    tax_name            TEXT NOT NULL,
    cgst_rate           NUMERIC(5,2) NOT NULL DEFAULT 0 CHECK (cgst_rate >= 0 AND cgst_rate <= 100),
    sgst_rate           NUMERIC(5,2) NOT NULL DEFAULT 0 CHECK (sgst_rate >= 0 AND sgst_rate <= 100),
    igst_rate           NUMERIC(5,2) NOT NULL DEFAULT 0 CHECK (igst_rate >= 0 AND igst_rate <= 100),
    is_tax_inclusive    BOOLEAN NOT NULL DEFAULT FALSE,
    applicability       public.tax_applicability_enum NOT NULL DEFAULT 'all_products',
    effective_from      DATE,
    effective_until     DATE,
    is_active           BOOLEAN NOT NULL DEFAULT FALSE,
    owner_approved      BOOLEAN NOT NULL DEFAULT FALSE,
    notes               TEXT,
    created_by          UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_tax_dates CHECK (effective_until IS NULL OR effective_from IS NULL OR effective_until >= effective_from)
);


-- ============================================================================
-- 18. COUPONS AND PROMOTIONS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.coupons (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code                TEXT NOT NULL UNIQUE,
    description         TEXT,
    discount_type       public.discount_type_enum NOT NULL DEFAULT 'percentage',
    discount_value      NUMERIC(12,2) NOT NULL CHECK (discount_value >= 0),
    min_order_amount    NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (min_order_amount >= 0),
    max_discount_amount NUMERIC(12,2) CHECK (max_discount_amount IS NULL OR max_discount_amount >= 0),
    usage_limit         INTEGER CHECK (usage_limit IS NULL OR usage_limit > 0),
    per_customer_limit  INTEGER CHECK (per_customer_limit IS NULL OR per_customer_limit > 0),
    used_count          INTEGER NOT NULL DEFAULT 0 CHECK (used_count >= 0),
    valid_from          TIMESTAMPTZ,
    valid_until         TIMESTAMPTZ,
    is_active           BOOLEAN NOT NULL DEFAULT TRUE,
    created_by          UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_coupon_dates CHECK (valid_until IS NULL OR valid_from IS NULL OR valid_until >= valid_from),
    CONSTRAINT chk_coupon_pct CHECK (discount_type <> 'percentage' OR discount_value <= 100)
);

CREATE TABLE IF NOT EXISTS public.promotions (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title               TEXT NOT NULL,
    slug                TEXT NOT NULL UNIQUE,
    promotion_type      TEXT NOT NULL CHECK (promotion_type IN ('seasonal_offer', 'festive_promotion', 'featured_collection', 'homepage_offer')),
    badge_text          TEXT,
    description         TEXT,
    banner_image_url    TEXT,
    cta_label           TEXT,
    cta_destination     TEXT,
    coupon_id           UUID REFERENCES public.coupons(id) ON DELETE SET NULL,
    starts_at           TIMESTAMPTZ,
    ends_at             TIMESTAMPTZ,
    display_order       INTEGER NOT NULL DEFAULT 0,
    is_active           BOOLEAN NOT NULL DEFAULT FALSE,
    created_by          UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- ============================================================================
-- 19. CUSTOMER PROFILES AND ADDRESSES
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.customers (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID UNIQUE REFERENCES public.user_profiles(id) ON DELETE SET NULL,
    full_name       TEXT NOT NULL,
    email           TEXT,
    phone           TEXT,
    account_status  TEXT NOT NULL DEFAULT 'active' CHECK (account_status IN ('active', 'inactive', 'blocked')),
    notes           TEXT,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.customer_addresses (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id     UUID NOT NULL REFERENCES public.customers(id) ON DELETE CASCADE,
    label           TEXT NOT NULL DEFAULT 'Home',
    recipient_name  TEXT NOT NULL,
    recipient_phone TEXT NOT NULL,
    address_line_1  TEXT NOT NULL,
    address_line_2  TEXT,
    landmark        TEXT,
    locality        TEXT,
    city            TEXT NOT NULL DEFAULT 'Udupi',
    state           TEXT NOT NULL DEFAULT 'Karnataka',
    pincode         TEXT,
    is_default      BOOLEAN NOT NULL DEFAULT FALSE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- ============================================================================
-- 26. DELIVERY AREAS, TIME SLOTS, HOLIDAYS & CAPACITY (PRE-ORDERS FOR FK)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.delivery_areas (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    region_name             TEXT NOT NULL DEFAULT 'Udupi',
    city                    TEXT NOT NULL DEFAULT 'Udupi',
    locality_name           TEXT NOT NULL,
    pincode                 TEXT,
    delivery_fee            NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (delivery_fee >= 0),
    free_delivery_threshold NUMERIC(12,2) CHECK (free_delivery_threshold IS NULL OR free_delivery_threshold >= 0),
    min_order_value         NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (min_order_value >= 0),
    is_active               BOOLEAN NOT NULL DEFAULT TRUE,
    display_order           INTEGER NOT NULL DEFAULT 0,
    created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at              TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.time_slots (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    label           TEXT NOT NULL,
    start_time      TIME NOT NULL,
    end_time        TIME NOT NULL,
    fulfilment_type TEXT NOT NULL DEFAULT 'both' CHECK (fulfilment_type IN ('delivery', 'pickup', 'both')),
    max_orders      INTEGER CHECK (max_orders IS NULL OR max_orders > 0),
    is_active       BOOLEAN NOT NULL DEFAULT TRUE,
    display_order   INTEGER NOT NULL DEFAULT 0,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_time_slot_order CHECK (end_time > start_time)
);


-- ============================================================================
-- 27. PICKUP LOCATIONS, HOLIDAYS AND DAILY BAKING CAPACITY
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.pickup_locations (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    location_name   TEXT NOT NULL,
    address_line_1  TEXT NOT NULL,
    address_line_2  TEXT,
    city            TEXT NOT NULL DEFAULT 'Udupi',
    state           TEXT NOT NULL DEFAULT 'Karnataka',
    pincode         TEXT,
    phone           TEXT,
    opening_hours   JSONB NOT NULL DEFAULT '{}'::jsonb,
    instructions    TEXT,
    is_default      BOOLEAN NOT NULL DEFAULT FALSE,
    is_active       BOOLEAN NOT NULL DEFAULT TRUE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.holidays_and_unavailable_dates (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    unavailable_date DATE NOT NULL UNIQUE,
    reason          TEXT NOT NULL,
    block_delivery  BOOLEAN NOT NULL DEFAULT TRUE,
    block_pickup    BOOLEAN NOT NULL DEFAULT TRUE,
    created_by      UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.daily_baking_capacity (
    capacity_date   DATE PRIMARY KEY,
    max_orders      INTEGER CHECK (max_orders IS NULL OR max_orders >= 0),
    booked_orders   INTEGER NOT NULL DEFAULT 0 CHECK (booked_orders >= 0),
    notes           TEXT,
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- ============================================================================
-- 20. ORDERS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.orders (
    id                          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_number                TEXT NOT NULL UNIQUE,
    customer_id                 UUID REFERENCES public.customers(id) ON DELETE SET NULL,
    customer_name               TEXT NOT NULL,
    customer_email              TEXT,
    customer_phone              TEXT NOT NULL,
    fulfilment_type             public.fulfilment_type_enum NOT NULL DEFAULT 'delivery',
    delivery_area_id            UUID REFERENCES public.delivery_areas(id) ON DELETE SET NULL,
    pickup_location_id          UUID REFERENCES public.pickup_locations(id) ON DELETE SET NULL,
    delivery_address_snapshot   JSONB NOT NULL DEFAULT '{}'::jsonb,
    scheduled_date              DATE,
    time_slot_id                UUID REFERENCES public.time_slots(id) ON DELETE SET NULL,
    time_slot_snapshot          TEXT,
    is_gift                     BOOLEAN NOT NULL DEFAULT FALSE,
    recipient_name              TEXT,
    recipient_phone             TEXT,
    gift_message                TEXT,
    delivery_instructions       TEXT,
    currency                    VARCHAR(3) NOT NULL DEFAULT 'INR',
    subtotal_amount             NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (subtotal_amount >= 0),
    customization_total         NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (customization_total >= 0),
    delivery_fee                NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (delivery_fee >= 0),
    discount_total              NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (discount_total >= 0),
    tax_total                   NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (tax_total >= 0),
    grand_total                 NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (grand_total >= 0),
    amount_collected            NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (amount_collected >= 0),
    refunded_amount             NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (refunded_amount >= 0),
    coupon_code_snapshot        TEXT,
    tax_snapshot                JSONB NOT NULL DEFAULT '{}'::jsonb,
    order_status                public.order_status_enum NOT NULL DEFAULT 'pending',
    payment_status              public.payment_status_enum NOT NULL DEFAULT 'unpaid',
    fulfilment_status           public.fulfilment_status_enum NOT NULL DEFAULT 'unscheduled',
    assigned_staff_id           UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL,
    source_quotation_id         UUID,
    internal_notes              TEXT,
    cancellation_reason         TEXT,
    cancelled_at                TIMESTAMPTZ,
    created_at                  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at                  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- ============================================================================
-- 21. ORDER ITEMS (HISTORICAL SNAPSHOTS)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.order_items (
    id                          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id                    UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
    product_id                  UUID REFERENCES public.products(id) ON DELETE SET NULL,
    variant_id                  UUID REFERENCES public.product_variants(id) ON DELETE SET NULL,
    product_name_snapshot       TEXT NOT NULL,
    sku_snapshot                TEXT,
    product_type_snapshot       public.product_type_enum,
    selected_options_snapshot   JSONB NOT NULL DEFAULT '[]'::jsonb,
    personalized_message        TEXT,
    special_instructions        TEXT,
    quantity                    INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0),
    unit_price                  NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (unit_price >= 0),
    customization_charge        NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (customization_charge >= 0),
    discount_allocated          NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (discount_allocated >= 0),
    tax_breakdown_snapshot      JSONB NOT NULL DEFAULT '{}'::jsonb,
    tax_amount                  NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (tax_amount >= 0),
    line_total                  NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (line_total >= 0),
    created_at                  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- ============================================================================
-- 22. ORDER STATUS HISTORY & CANCELLATION REQUESTS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.order_status_history (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id        UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
    status_domain   TEXT NOT NULL CHECK (status_domain IN ('order', 'payment', 'fulfilment')),
    from_status     TEXT,
    to_status       TEXT NOT NULL,
    changed_by      UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL,
    note            TEXT,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.order_cancellation_requests (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id        UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
    requested_by    UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL,
    reason          TEXT NOT NULL,
    status          public.cancellation_status_enum NOT NULL DEFAULT 'pending',
    reviewed_by     UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL,
    admin_note      TEXT,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    resolved_at     TIMESTAMPTZ
);


-- ============================================================================
-- 23. CUSTOM CAKE REQUESTS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.custom_cake_requests (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    request_number          TEXT NOT NULL UNIQUE,
    customer_id             UUID REFERENCES public.customers(id) ON DELETE SET NULL,
    customer_name           TEXT NOT NULL,
    customer_email          TEXT,
    customer_phone          TEXT NOT NULL,
    occasion                TEXT,
    preferred_date          DATE,
    fulfilment_type         public.fulfilment_type_enum NOT NULL DEFAULT 'pickup',
    servings_or_weight      TEXT,
    flavor_preference       TEXT,
    filling_preference      TEXT,
    frosting_preference     TEXT,
    color_theme             TEXT,
    design_notes            TEXT,
    personalized_message    TEXT,
    special_instructions    TEXT,
    reference_image_paths   TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
    status                  public.quotation_status_enum NOT NULL DEFAULT 'submitted',
    reviewed_by             UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL,
    created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at              TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- ============================================================================
-- 24. QUOTATIONS AND QUOTATION ITEMS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.quotations (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    quotation_number        TEXT NOT NULL UNIQUE,
    custom_request_id       UUID REFERENCES public.custom_cake_requests(id) ON DELETE SET NULL,
    customer_id             UUID REFERENCES public.customers(id) ON DELETE SET NULL,
    title                   TEXT NOT NULL,
    description             TEXT,
    currency                VARCHAR(3) NOT NULL DEFAULT 'INR',
    subtotal_amount         NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (subtotal_amount >= 0),
    delivery_fee            NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (delivery_fee >= 0),
    tax_amount              NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (tax_amount >= 0),
    total_quoted_amount     NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (total_quoted_amount >= 0),
    deposit_required_amount NUMERIC(12,2) CHECK (deposit_required_amount IS NULL OR deposit_required_amount >= 0),
    valid_until             TIMESTAMPTZ,
    status                  public.quotation_status_enum NOT NULL DEFAULT 'quoted',
    converted_order_id      UUID REFERENCES public.orders(id) ON DELETE SET NULL,
    issued_by               UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL,
    issued_at               TIMESTAMPTZ,
    responded_at            TIMESTAMPTZ,
    created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at              TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.quotation_items (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    quotation_id        UUID NOT NULL REFERENCES public.quotations(id) ON DELETE CASCADE,
    item_description    TEXT NOT NULL,
    quantity            INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0),
    unit_price          NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (unit_price >= 0),
    line_total          NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (line_total >= 0)
);


-- ============================================================================
-- 25. PAYMENT AND REFUND RECORD STRUCTURES (NO GATEWAY ACTIVE IN PHASE 1)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.payment_records (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id            UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
    provider            TEXT NOT NULL DEFAULT 'pending_selection',
    provider_order_id   TEXT,
    provider_payment_id TEXT,
    provider_event_id   TEXT UNIQUE,
    payment_method      TEXT,
    amount              NUMERIC(12,2) NOT NULL CHECK (amount >= 0),
    currency            VARCHAR(3) NOT NULL DEFAULT 'INR',
    status              public.payment_status_enum NOT NULL DEFAULT 'pending',
    raw_metadata        JSONB NOT NULL DEFAULT '{}'::jsonb,
    paid_at             TIMESTAMPTZ,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.refund_records (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    payment_record_id   UUID NOT NULL REFERENCES public.payment_records(id) ON DELETE CASCADE,
    order_id            UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
    provider_refund_id  TEXT,
    amount              NUMERIC(12,2) NOT NULL CHECK (amount > 0),
    reason              TEXT NOT NULL,
    status              TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processed', 'failed')),
    processed_by        UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- ============================================================================
-- 26 & 27. NOTE: DELIVERY AREAS, TIME SLOTS, PICKUP LOCATIONS CREATED ABOVE
-- (Section 19/20 dependency order; verified in Section 33 & 43)
-- ============================================================================


-- ============================================================================
-- 28. HOMEPAGE BANNERS AND WEBSITE CONTENT
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.website_content (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    section_type        public.content_section_type_enum NOT NULL,
    content_key         TEXT NOT NULL UNIQUE,
    title               TEXT NOT NULL,
    subtitle            TEXT,
    description         TEXT,
    body_content        TEXT,
    image_url           TEXT,
    image_storage_path  TEXT,
    cta_label           TEXT,
    cta_destination     TEXT,
    metadata            JSONB NOT NULL DEFAULT '{}'::jsonb,
    display_order       INTEGER NOT NULL DEFAULT 0,
    is_active           BOOLEAN NOT NULL DEFAULT FALSE,
    publish_from        TIMESTAMPTZ,
    publish_until       TIMESTAMPTZ,
    updated_by          UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- ============================================================================
-- 29. BUSINESS SETTINGS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.business_settings (
    id                          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    singleton_key               TEXT NOT NULL UNIQUE DEFAULT 'default' CHECK (singleton_key = 'default'),
    business_region             TEXT NOT NULL DEFAULT 'IN',
    default_currency            VARCHAR(3) NOT NULL DEFAULT 'INR',
    currency_confirmed          BOOLEAN NOT NULL DEFAULT FALSE,
    timezone                    TEXT NOT NULL DEFAULT 'Asia/Kolkata',
    business_hours              JSONB NOT NULL DEFAULT '{}'::jsonb,
    public_contact_email        TEXT,
    public_contact_phone        TEXT,
    whatsapp_contact_url        TEXT,
    default_lead_time_hours     INTEGER NOT NULL DEFAULT 24 CHECK (default_lead_time_hours >= 0),
    advance_booking_days        INTEGER NOT NULL DEFAULT 30 CHECK (advance_booking_days >= 1),
    daily_baking_capacity_limit INTEGER CHECK (daily_baking_capacity_limit IS NULL OR daily_baking_capacity_limit > 0),
    daily_capacity_mode         TEXT NOT NULL DEFAULT 'order_count' CHECK (daily_capacity_mode IN ('order_count', 'item_quantity', 'workload_points')),
    min_order_value             NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (min_order_value >= 0),
    enable_cod                  BOOLEAN NOT NULL DEFAULT FALSE,
    enable_pay_on_pickup        BOOLEAN NOT NULL DEFAULT FALSE,
    gst_enabled                 BOOLEAN NOT NULL DEFAULT FALSE,
    gst_registration_status     TEXT NOT NULL DEFAULT 'undecided' CHECK (gst_registration_status IN ('undecided', 'unregistered', 'registered')),
    seo_title                   TEXT,
    seo_description             TEXT,
    seo_keywords                TEXT,
    social_links                JSONB NOT NULL DEFAULT '{}'::jsonb,
    updated_by                  UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL,
    created_at                  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at                  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- ============================================================================
-- 30. NOTIFICATION SETTINGS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.notification_settings (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_key               TEXT NOT NULL UNIQUE,
    event_label             TEXT NOT NULL,
    in_app_admin_enabled    BOOLEAN NOT NULL DEFAULT TRUE,
    email_enabled           BOOLEAN NOT NULL DEFAULT FALSE,
    whatsapp_enabled        BOOLEAN NOT NULL DEFAULT FALSE,
    template_subject        TEXT,
    template_body           TEXT,
    updated_by              UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL,
    created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at              TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- ============================================================================
-- 31. ADMIN NOTIFICATIONS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.admin_notifications (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_type      TEXT NOT NULL CHECK (event_type IN ('new_order', 'custom_cake_request', 'quotation_update', 'low_stock', 'system_event')),
    title           TEXT NOT NULL,
    message         TEXT NOT NULL,
    severity        TEXT NOT NULL DEFAULT 'info' CHECK (severity IN ('info', 'warning', 'error', 'success')),
    entity_type     TEXT,
    entity_id       UUID,
    is_read         BOOLEAN NOT NULL DEFAULT FALSE,
    read_by         UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL,
    read_at         TIMESTAMPTZ,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- ============================================================================
-- 32. ACTIVITY LOGS (APPEND-ONLY AUDIT TRAIL)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.activity_logs (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    actor_id        UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL,
    actor_email     TEXT,
    actor_role      TEXT,
    action          TEXT NOT NULL,
    entity_type     TEXT NOT NULL,
    entity_id       UUID,
    changes         JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- ============================================================================
-- 33. PRIMARY AND FOREIGN KEY CONSTRAINTS (CROSS-TABLE ADDITIONS)
-- ============================================================================
DO $$ BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'fk_orders_source_quotation'
    ) THEN
        ALTER TABLE public.orders
            ADD CONSTRAINT fk_orders_source_quotation
            FOREIGN KEY (source_quotation_id)
            REFERENCES public.quotations(id)
            ON DELETE SET NULL;
    END IF;
END $$;


-- ============================================================================
-- 34. INDEXES
-- ============================================================================
CREATE INDEX IF NOT EXISTS idx_categories_parent ON public.categories(parent_id);
CREATE INDEX IF NOT EXISTS idx_categories_active_order ON public.categories(is_active, display_order);

CREATE INDEX IF NOT EXISTS idx_products_category ON public.products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_subcategory ON public.products(subcategory_id);
CREATE INDEX IF NOT EXISTS idx_products_status ON public.products(status);
CREATE INDEX IF NOT EXISTS idx_products_type ON public.products(product_type);
CREATE INDEX IF NOT EXISTS idx_products_featured ON public.products(is_featured, is_bestseller, is_seasonal);

CREATE INDEX IF NOT EXISTS idx_product_images_product ON public.product_images(product_id, display_order);
CREATE INDEX IF NOT EXISTS idx_product_variants_product ON public.product_variants(product_id);

CREATE UNIQUE INDEX IF NOT EXISTS uq_inventory_product_only
    ON public.product_inventory(product_id) WHERE variant_id IS NULL;
CREATE UNIQUE INDEX IF NOT EXISTS uq_inventory_product_variant
    ON public.product_inventory(product_id, variant_id) WHERE variant_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_stock_movements_product_date ON public.stock_movements(product_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_orders_customer ON public.orders(customer_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON public.orders(order_status, payment_status, fulfilment_status);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON public.orders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_scheduled_date ON public.orders(scheduled_date);
CREATE INDEX IF NOT EXISTS idx_order_items_order ON public.order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_order_status_history_order ON public.order_status_history(order_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_custom_requests_status ON public.custom_cake_requests(status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_quotations_status ON public.quotations(status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_payment_records_order ON public.payment_records(order_id);

CREATE INDEX IF NOT EXISTS idx_user_roles_user ON public.user_roles(user_id, is_active);
CREATE INDEX IF NOT EXISTS idx_admin_notifications_unread ON public.admin_notifications(is_read, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_activity_logs_entity ON public.activity_logs(entity_type, entity_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_activity_logs_created ON public.activity_logs(created_at DESC);


-- ============================================================================
-- 35. UPDATE TIMESTAMP TRIGGERS
-- ============================================================================
DO $$
DECLARE
    tbl TEXT;
    tables_with_updated_at TEXT[] := ARRAY[
        'user_profiles', 'roles', 'brand_settings', 'categories', 'collections',
        'products', 'product_options', 'product_option_values', 'product_variants',
        'suppliers', 'product_inventory', 'product_price_rules', 'tax_categories',
        'tax_configurations', 'coupons', 'promotions', 'customers', 'customer_addresses',
        'delivery_areas', 'time_slots', 'pickup_locations', 'daily_baking_capacity',
        'orders', 'custom_cake_requests', 'quotations', 'payment_records',
        'website_content', 'business_settings', 'notification_settings'
    ];
BEGIN
    FOREACH tbl IN ARRAY tables_with_updated_at LOOP
        EXECUTE format('DROP TRIGGER IF EXISTS trg_%I_updated_at ON public.%I;', tbl, tbl);
        EXECUTE format(
            'CREATE TRIGGER trg_%I_updated_at BEFORE UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();',
            tbl, tbl
        );
    END LOOP;
END $$;


-- ============================================================================
-- 36. AUTHORIZATION HELPER FUNCTIONS (DEFINED BEFORE POLICIES & BUSINESS RPCS)
--     Note: Numbered cleanly as 36/38 dependencies require helpers before RLS.
-- ============================================================================
CREATE OR REPLACE FUNCTION public.is_super_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, auth
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.user_roles ur
        JOIN public.roles r ON r.id = ur.role_id
        JOIN public.user_profiles up ON up.id = ur.user_id
        WHERE ur.user_id = auth.uid()
          AND ur.is_active = TRUE
          AND up.is_active = TRUE
          AND r.is_active = TRUE
          AND r.role_key = 'super_admin'
    );
$$;

CREATE OR REPLACE FUNCTION public.is_admin_user()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, auth
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.user_roles ur
        JOIN public.roles r ON r.id = ur.role_id
        JOIN public.user_profiles up ON up.id = ur.user_id
        WHERE ur.user_id = auth.uid()
          AND ur.is_active = TRUE
          AND up.is_active = TRUE
          AND r.is_active = TRUE
          AND r.role_key IN ('super_admin', 'admin')
    );
$$;

CREATE OR REPLACE FUNCTION public.has_permission(p_permission_key TEXT)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, auth
AS $$
    SELECT CASE
        WHEN public.is_super_admin() OR public.is_admin_user() THEN TRUE
        ELSE EXISTS (
            SELECT 1
            FROM public.user_roles ur
            JOIN public.roles r ON r.id = ur.role_id
            JOIN public.user_profiles up ON up.id = ur.user_id
            JOIN public.role_permissions rp ON rp.role_id = r.id
            JOIN public.permissions p ON p.id = rp.permission_id
            WHERE ur.user_id = auth.uid()
              AND ur.is_active = TRUE
              AND up.is_active = TRUE
              AND r.is_active = TRUE
              AND rp.is_allowed = TRUE
              AND p.permission_key = p_permission_key
        )
    END;
$$;

REVOKE ALL ON FUNCTION public.is_super_admin() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.is_admin_user() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.has_permission(TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_super_admin() TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_admin_user() TO authenticated;
GRANT EXECUTE ON FUNCTION public.has_permission(TEXT) TO authenticated;


-- ============================================================================
-- 37. AUTHENTICATION PROFILE SYNCHRONIZATION & SECURE ADMIN BOOTSTRAP
-- ============================================================================
CREATE OR REPLACE FUNCTION public.handle_new_auth_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
    v_customer_role_id UUID;
BEGIN
    INSERT INTO public.user_profiles (id, email, full_name, is_active, is_staff)
    VALUES (
        NEW.id,
        COALESCE(NEW.email, ''),
        COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
        TRUE,
        FALSE
    )
    ON CONFLICT (id) DO UPDATE
        SET email = EXCLUDED.email,
            updated_at = NOW();

    -- Default every self-registered user strictly to 'customer'. Never admin.
    SELECT id INTO v_customer_role_id
    FROM public.roles
    WHERE role_key = 'customer'
    LIMIT 1;

    IF v_customer_role_id IS NOT NULL THEN
        INSERT INTO public.user_roles (user_id, role_id, is_active)
        VALUES (NEW.id, v_customer_role_id, TRUE)
        ON CONFLICT (user_id, role_id) DO NOTHING;
    END IF;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_new_auth_user();

-- Secure bootstrap procedure callable ONLY from Supabase SQL Editor (postgres / service_role)
CREATE OR REPLACE FUNCTION public.bootstrap_super_admin(target_email TEXT)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
    v_user_id UUID;
    v_role_id UUID;
BEGIN
    SELECT id INTO v_user_id
    FROM auth.users
    WHERE LOWER(email) = LOWER(TRIM(target_email))
    LIMIT 1;

    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'No auth.users record found for email: %', target_email;
    END IF;

    INSERT INTO public.user_profiles (id, email, full_name, is_active, is_staff)
    SELECT id, COALESCE(email, ''), COALESCE(raw_user_meta_data->>'full_name', 'Super Administrator'), TRUE, TRUE
    FROM auth.users
    WHERE id = v_user_id
    ON CONFLICT (id) DO UPDATE
        SET is_active = TRUE,
            is_staff = TRUE,
            updated_at = NOW();

    SELECT id INTO v_role_id
    FROM public.roles
    WHERE role_key = 'super_admin'
    LIMIT 1;

    IF v_role_id IS NULL THEN
        RAISE EXCEPTION 'super_admin role is missing from public.roles';
    END IF;

    INSERT INTO public.user_roles (user_id, role_id, is_active, assigned_by)
    VALUES (v_user_id, v_role_id, TRUE, v_user_id)
    ON CONFLICT (user_id, role_id) DO UPDATE
        SET is_active = TRUE,
            updated_at = NOW();

    -- Remove default 'customer' role so Super Admin is not labelled as a Customer
    DELETE FROM public.user_roles ur
    USING public.roles r
    WHERE ur.role_id = r.id
      AND ur.user_id = v_user_id
      AND r.role_key = 'customer';

    INSERT INTO public.activity_logs (actor_id, actor_email, actor_role, action, entity_type, entity_id, changes)
    VALUES (v_user_id, target_email, 'super_admin', 'BOOTSTRAP_SUPER_ADMIN', 'user_profiles', v_user_id, jsonb_build_object('email', target_email));

    RETURN format('Successfully assigned super_admin role to %s (%s)', target_email, v_user_id);
END;
$$;

REVOKE ALL ON FUNCTION public.bootstrap_super_admin(TEXT) FROM PUBLIC, anon, authenticated;


-- ============================================================================
-- 38. BUSINESS VALIDATION & ATOMIC OPERATION FUNCTIONS
-- ============================================================================
CREATE OR REPLACE FUNCTION public.record_activity_log(
    p_action TEXT,
    p_entity_type TEXT,
    p_entity_id UUID DEFAULT NULL,
    p_changes JSONB DEFAULT '{}'::jsonb
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
    v_log_id UUID;
    v_email TEXT;
    v_role TEXT;
BEGIN
    IF auth.uid() IS NULL OR NOT public.is_admin_user() THEN
        RAISE EXCEPTION 'Unauthorized: only active administrators may write activity logs';
    END IF;

    SELECT up.email INTO v_email FROM public.user_profiles up WHERE up.id = auth.uid();
    SELECT r.role_key::text INTO v_role
    FROM public.user_roles ur
    JOIN public.roles r ON r.id = ur.role_id
    WHERE ur.user_id = auth.uid() AND ur.is_active = TRUE
    ORDER BY CASE r.role_key WHEN 'super_admin' THEN 1 WHEN 'admin' THEN 2 ELSE 3 END
    LIMIT 1;

    INSERT INTO public.activity_logs (actor_id, actor_email, actor_role, action, entity_type, entity_id, changes)
    VALUES (auth.uid(), v_email, v_role, p_action, p_entity_type, p_entity_id, COALESCE(p_changes, '{}'::jsonb))
    RETURNING id INTO v_log_id;

    RETURN v_log_id;
END;
$$;

REVOKE ALL ON FUNCTION public.record_activity_log(TEXT, TEXT, UUID, JSONB) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.record_activity_log(TEXT, TEXT, UUID, JSONB) TO authenticated;

-- Atomic Stock Adjustment Function (prevents negative stock & logs movements)
CREATE OR REPLACE FUNCTION public.adjust_product_stock(
    p_product_id UUID,
    p_variant_id UUID,
    p_movement_type public.stock_movement_type_enum,
    p_quantity_change INTEGER,
    p_reason TEXT,
    p_is_tracking_enabled BOOLEAN DEFAULT NULL,
    p_low_stock_threshold INTEGER DEFAULT NULL
)
RETURNS public.product_inventory
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
    v_inv public.product_inventory;
    v_before INTEGER;
    v_after INTEGER;
BEGIN
    IF auth.uid() IS NULL OR NOT public.is_admin_user() THEN
        RAISE EXCEPTION 'Unauthorized: administrator role required';
    END IF;

    IF p_reason IS NULL OR LENGTH(TRIM(p_reason)) = 0 THEN
        RAISE EXCEPTION 'A stock adjustment reason is required';
    END IF;

    -- Ensure inventory record exists cleanly
    IF p_variant_id IS NULL THEN
        INSERT INTO public.product_inventory (product_id, variant_id, quantity_on_hand, is_tracking_enabled, low_stock_threshold)
        VALUES (p_product_id, NULL, 0, COALESCE(p_is_tracking_enabled, TRUE), p_low_stock_threshold)
        ON CONFLICT (product_id) WHERE variant_id IS NULL DO NOTHING;

        SELECT * INTO v_inv
        FROM public.product_inventory
        WHERE product_id = p_product_id AND variant_id IS NULL
        FOR UPDATE;
    ELSE
        INSERT INTO public.product_inventory (product_id, variant_id, quantity_on_hand, is_tracking_enabled, low_stock_threshold)
        VALUES (p_product_id, p_variant_id, 0, COALESCE(p_is_tracking_enabled, TRUE), p_low_stock_threshold)
        ON CONFLICT (product_id, variant_id) WHERE variant_id IS NOT NULL DO NOTHING;

        SELECT * INTO v_inv
        FROM public.product_inventory
        WHERE product_id = p_product_id AND variant_id = p_variant_id
        FOR UPDATE;
    END IF;

    v_before := v_inv.quantity_on_hand;
    IF p_movement_type = 'initial_set' THEN
        IF p_quantity_change < 0 THEN
            RAISE EXCEPTION 'Initial stock quantity cannot be negative';
        END IF;
        v_after := p_quantity_change;
    ELSE
        v_after := v_before + p_quantity_change;
    END IF;

    IF v_after < 0 THEN
        RAISE EXCEPTION 'Invalid stock adjustment: resulting quantity (%) cannot be negative', v_after;
    END IF;

    IF v_after < v_inv.reserved_quantity THEN
        RAISE EXCEPTION 'Invalid stock adjustment: quantity (%) cannot be below reserved quantity (%)', v_after, v_inv.reserved_quantity;
    END IF;

    UPDATE public.product_inventory
    SET quantity_on_hand = v_after,
        is_tracking_enabled = COALESCE(p_is_tracking_enabled, is_tracking_enabled),
        low_stock_threshold = COALESCE(p_low_stock_threshold, low_stock_threshold),
        last_adjusted_at = NOW()
    WHERE id = v_inv.id
    RETURNING * INTO v_inv;

    IF p_variant_id IS NOT NULL THEN
        UPDATE public.product_variants
        SET stock_quantity = v_after,
            track_stock = v_inv.is_tracking_enabled
        WHERE id = p_variant_id;
    END IF;

    INSERT INTO public.stock_movements (
        inventory_id, product_id, variant_id, movement_type,
        quantity_change, quantity_before, quantity_after, reason, created_by
    ) VALUES (
        v_inv.id, p_product_id, p_variant_id, p_movement_type,
        (v_after - v_before), v_before, v_after, TRIM(p_reason), auth.uid()
    );

    -- Emit low stock admin alert if threshold configured and crossed
    IF v_inv.is_tracking_enabled AND v_inv.low_stock_threshold IS NOT NULL AND v_after <= v_inv.low_stock_threshold THEN
        INSERT INTO public.admin_notifications (event_type, title, message, severity, entity_type, entity_id)
        SELECT
            'low_stock',
            format('Low stock alert: %s', p.name),
            format('Stock is now %s (threshold: %s).', v_after, v_inv.low_stock_threshold),
            'warning',
            'products',
            p.id
        FROM public.products p WHERE p.id = p_product_id;
    END IF;

    PERFORM public.record_activity_log(
        'STOCK_ADJUSTED',
        'product_inventory',
        v_inv.id,
        jsonb_build_object(
            'product_id', p_product_id,
            'variant_id', p_variant_id,
            'movement_type', p_movement_type,
            'before', v_before,
            'after', v_after,
            'reason', TRIM(p_reason)
        )
    );

    RETURN v_inv;
END;
$$;

REVOKE ALL ON FUNCTION public.adjust_product_stock(UUID, UUID, public.stock_movement_type_enum, INTEGER, TEXT, BOOLEAN, INTEGER) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.adjust_product_stock(UUID, UUID, public.stock_movement_type_enum, INTEGER, TEXT, BOOLEAN, INTEGER) TO authenticated;

-- Atomic Order Status Update with History & Activity Log
CREATE OR REPLACE FUNCTION public.update_order_status_secure(
    p_order_id UUID,
    p_status_domain TEXT,
    p_new_status TEXT,
    p_note TEXT DEFAULT NULL
)
RETURNS public.orders
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
    v_order public.orders;
    v_from TEXT;
BEGIN
    IF auth.uid() IS NULL OR NOT public.is_admin_user() THEN
        RAISE EXCEPTION 'Unauthorized: administrator role required';
    END IF;

    SELECT * INTO v_order FROM public.orders WHERE id = p_order_id FOR UPDATE;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Order not found';
    END IF;

    IF p_status_domain = 'order' THEN
        v_from := v_order.order_status::text;
        UPDATE public.orders
        SET order_status = p_new_status::public.order_status_enum,
            cancelled_at = CASE WHEN p_new_status = 'cancelled' THEN COALESCE(cancelled_at, NOW()) ELSE cancelled_at END
        WHERE id = p_order_id
        RETURNING * INTO v_order;
    ELSIF p_status_domain = 'payment' THEN
        v_from := v_order.payment_status::text;
        UPDATE public.orders
        SET payment_status = p_new_status::public.payment_status_enum
        WHERE id = p_order_id
        RETURNING * INTO v_order;
    ELSIF p_status_domain = 'fulfilment' THEN
        v_from := v_order.fulfilment_status::text;
        UPDATE public.orders
        SET fulfilment_status = p_new_status::public.fulfilment_status_enum
        WHERE id = p_order_id
        RETURNING * INTO v_order;
    ELSE
        RAISE EXCEPTION 'Invalid status domain: %', p_status_domain;
    END IF;

    INSERT INTO public.order_status_history (order_id, status_domain, from_status, to_status, changed_by, note)
    VALUES (p_order_id, p_status_domain, v_from, p_new_status, auth.uid(), p_note);

    PERFORM public.record_activity_log(
        'ORDER_STATUS_UPDATED',
        'orders',
        p_order_id,
        jsonb_build_object('domain', p_status_domain, 'from', v_from, 'to', p_new_status, 'note', p_note)
    );

    RETURN v_order;
END;
$$;

REVOKE ALL ON FUNCTION public.update_order_status_secure(UUID, TEXT, TEXT, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.update_order_status_secure(UUID, TEXT, TEXT, TEXT) TO authenticated;

-- Dashboard Aggregation RPC (Strict Revenue vs Order Value Separation)
CREATE OR REPLACE FUNCTION public.get_admin_dashboard_summary(
    p_start_date DATE DEFAULT NULL,
    p_end_date DATE DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
    v_result JSONB;
BEGIN
    IF auth.uid() IS NULL OR NOT public.is_admin_user() THEN
        RAISE EXCEPTION 'Unauthorized: administrator role required';
    END IF;

    WITH filtered_orders AS (
        SELECT *
        FROM public.orders
        WHERE (p_start_date IS NULL OR created_at::date >= p_start_date)
          AND (p_end_date IS NULL OR created_at::date <= p_end_date)
    ),
    order_stats AS (
        SELECT
            COUNT(*)::INT AS total_orders,
            COUNT(*) FILTER (WHERE order_status = 'pending')::INT AS pending_orders,
            COUNT(*) FILTER (WHERE order_status = 'completed')::INT AS completed_orders,
            COUNT(*) FILTER (WHERE order_status = 'cancelled')::INT AS cancelled_orders,
            COALESCE(SUM(grand_total) FILTER (WHERE order_status NOT IN ('cancelled', 'rejected')), 0) AS total_order_value,
            COALESCE(SUM(amount_collected) FILTER (WHERE payment_status IN ('paid', 'partially_paid', 'partially_refunded', 'refunded')), 0) AS amount_collected,
            COALESCE(SUM(GREATEST(grand_total - amount_collected, 0)) FILTER (WHERE order_status NOT IN ('cancelled', 'rejected') AND payment_status NOT IN ('paid', 'refunded')), 0) AS outstanding_amount,
            COALESCE(SUM(discount_total) FILTER (WHERE order_status NOT IN ('cancelled', 'rejected')), 0) AS total_discounts,
            COALESCE(SUM(tax_total) FILTER (WHERE order_status NOT IN ('cancelled', 'rejected')), 0) AS total_tax,
            COALESCE(SUM(refunded_amount), 0) AS total_refunded
        FROM filtered_orders
    ),
    product_stats AS (
        SELECT
            COUNT(*) FILTER (WHERE status <> 'archived')::INT AS total_products,
            COUNT(*) FILTER (WHERE status = 'active' AND is_available = TRUE)::INT AS active_products
        FROM public.products
    ),
    low_stock AS (
        SELECT COUNT(*)::INT AS low_stock_count
        FROM public.product_inventory pi
        JOIN public.products p ON p.id = pi.product_id
        WHERE p.status <> 'archived'
          AND pi.is_tracking_enabled = TRUE
          AND pi.low_stock_threshold IS NOT NULL
          AND pi.quantity_on_hand <= pi.low_stock_threshold
    )
    SELECT jsonb_build_object(
        'total_orders', os.total_orders,
        'pending_orders', os.pending_orders,
        'completed_orders', os.completed_orders,
        'cancelled_orders', os.cancelled_orders,
        'total_order_value', os.total_order_value,
        'amount_collected', os.amount_collected,
        'outstanding_amount', os.outstanding_amount,
        'total_discounts', os.total_discounts,
        'total_tax', os.total_tax,
        'total_refunded', os.total_refunded,
        'total_products', ps.total_products,
        'active_products', ps.active_products,
        'low_stock_count', ls.low_stock_count
    ) INTO v_result
    FROM order_stats os, product_stats ps, low_stock ls;

    RETURN v_result;
END;
$$;

REVOKE ALL ON FUNCTION public.get_admin_dashboard_summary(DATE, DATE) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_admin_dashboard_summary(DATE, DATE) TO authenticated;

-- Dashboard Sales Time-Series & Best-Selling Products RPC
CREATE OR REPLACE FUNCTION public.get_admin_dashboard_reports(
    p_start_date DATE DEFAULT NULL,
    p_end_date DATE DEFAULT NULL,
    p_granularity TEXT DEFAULT 'day'
)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
    v_trunc TEXT;
    v_sales JSONB;
    v_best_sellers JSONB;
BEGIN
    IF auth.uid() IS NULL OR NOT public.is_admin_user() THEN
        RAISE EXCEPTION 'Unauthorized: administrator role required';
    END IF;

    v_trunc := CASE
        WHEN p_granularity IN ('day', 'week', 'month') THEN p_granularity
        ELSE 'day'
    END;

    SELECT COALESCE(jsonb_agg(row_to_json(s) ORDER BY s.period_start), '[]'::jsonb)
    INTO v_sales
    FROM (
        SELECT
            DATE_TRUNC(v_trunc, created_at)::date AS period_start,
            COUNT(*)::INT AS order_count,
            COALESCE(SUM(grand_total) FILTER (WHERE order_status NOT IN ('cancelled', 'rejected')), 0) AS order_value,
            COALESCE(SUM(amount_collected) FILTER (WHERE payment_status IN ('paid', 'partially_paid', 'partially_refunded', 'refunded')), 0) AS amount_collected,
            COALESCE(SUM(discount_total) FILTER (WHERE order_status NOT IN ('cancelled', 'rejected')), 0) AS discounts,
            COALESCE(SUM(tax_total) FILTER (WHERE order_status NOT IN ('cancelled', 'rejected')), 0) AS tax_total,
            COALESCE(SUM(refunded_amount), 0) AS refunded_amount
        FROM public.orders
        WHERE (p_start_date IS NULL OR created_at::date >= p_start_date)
          AND (p_end_date IS NULL OR created_at::date <= p_end_date)
        GROUP BY DATE_TRUNC(v_trunc, created_at)::date
    ) s;

    SELECT COALESCE(jsonb_agg(row_to_json(b)), '[]'::jsonb)
    INTO v_best_sellers
    FROM (
        SELECT
            oi.product_id,
            oi.product_name_snapshot AS product_name,
            SUM(oi.quantity)::INT AS units_sold,
            COALESCE(SUM(oi.line_total), 0) AS gross_item_value
        FROM public.order_items oi
        JOIN public.orders o ON o.id = oi.order_id
        WHERE o.order_status NOT IN ('cancelled', 'rejected')
          AND (p_start_date IS NULL OR o.created_at::date >= p_start_date)
          AND (p_end_date IS NULL OR o.created_at::date <= p_end_date)
        GROUP BY oi.product_id, oi.product_name_snapshot
        ORDER BY SUM(oi.quantity) DESC, SUM(oi.line_total) DESC
        LIMIT 10
    ) b;

    RETURN jsonb_build_object(
        'granularity', v_trunc,
        'sales_series', v_sales,
        'best_selling_products', v_best_sellers
    );
END;
$$;

REVOKE ALL ON FUNCTION public.get_admin_dashboard_reports(DATE, DATE, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_admin_dashboard_reports(DATE, DATE, TEXT) TO authenticated;


-- ============================================================================
-- 39. ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.role_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brand_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_options ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_option_values ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_option_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_assigned_option_values ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.suppliers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stock_movements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_price_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tax_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tax_configurations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coupons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.promotions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customer_addresses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.delivery_areas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.time_slots ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pickup_locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.holidays_and_unavailable_dates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_baking_capacity ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_status_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_cancellation_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.custom_cake_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quotations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quotation_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.refund_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.website_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.business_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notification_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;

-- User Profiles: users read own profile; admins read/update profiles (never allowing self-elevation)
DROP POLICY IF EXISTS "user_profiles_select_self_or_admin" ON public.user_profiles;
CREATE POLICY "user_profiles_select_self_or_admin" ON public.user_profiles
    FOR SELECT USING (id = auth.uid() OR public.is_admin_user());

DROP POLICY IF EXISTS "user_profiles_update_self_safe" ON public.user_profiles;
CREATE POLICY "user_profiles_update_self_safe" ON public.user_profiles
    FOR UPDATE USING (id = auth.uid() OR public.is_admin_user())
    WITH CHECK (
        public.is_admin_user()
        OR (
            id = auth.uid()
            AND is_active = (SELECT up.is_active FROM public.user_profiles up WHERE up.id = auth.uid())
            AND is_staff = (SELECT up.is_staff FROM public.user_profiles up WHERE up.id = auth.uid())
        )
    );

-- Roles, Permissions, Role Permissions, User Roles
DROP POLICY IF EXISTS "roles_select_authenticated" ON public.roles;
CREATE POLICY "roles_select_authenticated" ON public.roles
    FOR SELECT USING (public.is_admin_user() OR role_key = 'customer');

DROP POLICY IF EXISTS "roles_admin_manage" ON public.roles;
CREATE POLICY "roles_admin_manage" ON public.roles
    FOR ALL USING (public.is_super_admin()) WITH CHECK (public.is_super_admin());

DROP POLICY IF EXISTS "permissions_select_admin" ON public.permissions;
CREATE POLICY "permissions_select_admin" ON public.permissions
    FOR SELECT USING (public.is_admin_user());

DROP POLICY IF EXISTS "permissions_manage_super_admin" ON public.permissions;
CREATE POLICY "permissions_manage_super_admin" ON public.permissions
    FOR ALL USING (public.is_super_admin()) WITH CHECK (public.is_super_admin());

DROP POLICY IF EXISTS "role_permissions_select_admin" ON public.role_permissions;
CREATE POLICY "role_permissions_select_admin" ON public.role_permissions
    FOR SELECT USING (public.is_admin_user());

DROP POLICY IF EXISTS "role_permissions_manage_super_admin" ON public.role_permissions;
CREATE POLICY "role_permissions_manage_super_admin" ON public.role_permissions
    FOR ALL USING (public.is_super_admin() OR public.is_admin_user())
    WITH CHECK (public.is_super_admin() OR public.is_admin_user());

DROP POLICY IF EXISTS "user_roles_select_self_or_admin" ON public.user_roles;
CREATE POLICY "user_roles_select_self_or_admin" ON public.user_roles
    FOR SELECT USING (user_id = auth.uid() OR public.is_admin_user());

DROP POLICY IF EXISTS "user_roles_manage_super_admin" ON public.user_roles;
CREATE POLICY "user_roles_manage_super_admin" ON public.user_roles
    FOR ALL
    USING (
        public.is_super_admin()
        OR (
            public.is_admin_user()
            AND EXISTS (
                SELECT 1 FROM public.roles r
                WHERE r.id = role_id AND r.role_key NOT IN ('super_admin', 'admin')
            )
        )
    )
    WITH CHECK (
        public.is_super_admin()
        OR (
            public.is_admin_user()
            AND EXISTS (
                SELECT 1 FROM public.roles r
                WHERE r.id = role_id AND r.role_key NOT IN ('super_admin', 'admin')
            )
        )
    );

-- Brand Settings: public read presentation; admin update only (no multi-brand inserts)
DROP POLICY IF EXISTS "brand_settings_public_select" ON public.brand_settings;
CREATE POLICY "brand_settings_public_select" ON public.brand_settings
    FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS "brand_settings_admin_update" ON public.brand_settings;
CREATE POLICY "brand_settings_admin_update" ON public.brand_settings
    FOR UPDATE USING (public.is_admin_user()) WITH CHECK (public.is_admin_user());

-- Publicly Readable Catalogue Tables (Active records for public, all records for admin)
DROP POLICY IF EXISTS "categories_select_active_or_admin" ON public.categories;
CREATE POLICY "categories_select_active_or_admin" ON public.categories
    FOR SELECT USING (is_active = TRUE OR public.is_admin_user());
DROP POLICY IF EXISTS "categories_admin_all" ON public.categories;
CREATE POLICY "categories_admin_all" ON public.categories
    FOR ALL USING (public.is_admin_user()) WITH CHECK (public.is_admin_user());

DROP POLICY IF EXISTS "collections_select_active_or_admin" ON public.collections;
CREATE POLICY "collections_select_active_or_admin" ON public.collections
    FOR SELECT USING (is_active = TRUE OR public.is_admin_user());
DROP POLICY IF EXISTS "collections_admin_all" ON public.collections;
CREATE POLICY "collections_admin_all" ON public.collections
    FOR ALL USING (public.is_admin_user()) WITH CHECK (public.is_admin_user());

DROP POLICY IF EXISTS "products_select_active_or_admin" ON public.products;
CREATE POLICY "products_select_active_or_admin" ON public.products
    FOR SELECT USING (status = 'active' OR public.is_admin_user());
DROP POLICY IF EXISTS "products_admin_all" ON public.products;
CREATE POLICY "products_admin_all" ON public.products
    FOR ALL USING (public.is_admin_user()) WITH CHECK (public.is_admin_user());

DROP POLICY IF EXISTS "product_collections_select_public_or_admin" ON public.product_collections;
CREATE POLICY "product_collections_select_public_or_admin" ON public.product_collections
    FOR SELECT USING (
        public.is_admin_user()
        OR EXISTS (SELECT 1 FROM public.products p WHERE p.id = product_id AND p.status = 'active')
    );
DROP POLICY IF EXISTS "product_collections_admin_all" ON public.product_collections;
CREATE POLICY "product_collections_admin_all" ON public.product_collections
    FOR ALL USING (public.is_admin_user()) WITH CHECK (public.is_admin_user());

DROP POLICY IF EXISTS "product_images_select_public_or_admin" ON public.product_images;
CREATE POLICY "product_images_select_public_or_admin" ON public.product_images
    FOR SELECT USING (
        public.is_admin_user()
        OR EXISTS (SELECT 1 FROM public.products p WHERE p.id = product_id AND p.status = 'active')
    );
DROP POLICY IF EXISTS "product_images_admin_all" ON public.product_images;
CREATE POLICY "product_images_admin_all" ON public.product_images
    FOR ALL USING (public.is_admin_user()) WITH CHECK (public.is_admin_user());

DROP POLICY IF EXISTS "product_options_select_active_or_admin" ON public.product_options;
CREATE POLICY "product_options_select_active_or_admin" ON public.product_options
    FOR SELECT USING (is_active = TRUE OR public.is_admin_user());
DROP POLICY IF EXISTS "product_options_admin_all" ON public.product_options;
CREATE POLICY "product_options_admin_all" ON public.product_options
    FOR ALL USING (public.is_admin_user()) WITH CHECK (public.is_admin_user());

DROP POLICY IF EXISTS "product_option_values_select_active_or_admin" ON public.product_option_values;
CREATE POLICY "product_option_values_select_active_or_admin" ON public.product_option_values
    FOR SELECT USING (is_active = TRUE OR public.is_admin_user());
DROP POLICY IF EXISTS "product_option_values_admin_all" ON public.product_option_values;
CREATE POLICY "product_option_values_admin_all" ON public.product_option_values
    FOR ALL USING (public.is_admin_user()) WITH CHECK (public.is_admin_user());

DROP POLICY IF EXISTS "product_option_assignments_select" ON public.product_option_assignments;
CREATE POLICY "product_option_assignments_select" ON public.product_option_assignments
    FOR SELECT USING (
        public.is_admin_user()
        OR EXISTS (SELECT 1 FROM public.products p WHERE p.id = product_id AND p.status = 'active')
    );
DROP POLICY IF EXISTS "product_option_assignments_admin_all" ON public.product_option_assignments;
CREATE POLICY "product_option_assignments_admin_all" ON public.product_option_assignments
    FOR ALL USING (public.is_admin_user()) WITH CHECK (public.is_admin_user());

DROP POLICY IF EXISTS "product_assigned_option_values_select" ON public.product_assigned_option_values;
CREATE POLICY "product_assigned_option_values_select" ON public.product_assigned_option_values
    FOR SELECT USING (is_available = TRUE OR public.is_admin_user());
DROP POLICY IF EXISTS "product_assigned_option_values_admin_all" ON public.product_assigned_option_values;
CREATE POLICY "product_assigned_option_values_admin_all" ON public.product_assigned_option_values
    FOR ALL USING (public.is_admin_user()) WITH CHECK (public.is_admin_user());

DROP POLICY IF EXISTS "product_variants_select" ON public.product_variants;
CREATE POLICY "product_variants_select" ON public.product_variants
    FOR SELECT USING (
        public.is_admin_user()
        OR (is_available = TRUE AND EXISTS (SELECT 1 FROM public.products p WHERE p.id = product_id AND p.status = 'active'))
    );
DROP POLICY IF EXISTS "product_variants_admin_all" ON public.product_variants;
CREATE POLICY "product_variants_admin_all" ON public.product_variants
    FOR ALL USING (public.is_admin_user()) WITH CHECK (public.is_admin_user());

-- Admin-Only Business Tables (Strict Deny-by-Default)
DROP POLICY IF EXISTS "suppliers_admin_all" ON public.suppliers;
CREATE POLICY "suppliers_admin_all" ON public.suppliers
    FOR ALL USING (public.is_admin_user()) WITH CHECK (public.is_admin_user());

DROP POLICY IF EXISTS "product_inventory_admin_all" ON public.product_inventory;
CREATE POLICY "product_inventory_admin_all" ON public.product_inventory
    FOR ALL USING (public.is_admin_user()) WITH CHECK (public.is_admin_user());

DROP POLICY IF EXISTS "stock_movements_admin_select" ON public.stock_movements;
CREATE POLICY "stock_movements_admin_select" ON public.stock_movements
    FOR SELECT USING (public.is_admin_user());

DROP POLICY IF EXISTS "product_price_rules_admin_all" ON public.product_price_rules;
CREATE POLICY "product_price_rules_admin_all" ON public.product_price_rules
    FOR ALL USING (public.is_admin_user()) WITH CHECK (public.is_admin_user());

DROP POLICY IF EXISTS "tax_categories_admin_all" ON public.tax_categories;
CREATE POLICY "tax_categories_admin_all" ON public.tax_categories
    FOR ALL USING (public.is_admin_user()) WITH CHECK (public.is_admin_user());

DROP POLICY IF EXISTS "tax_configurations_admin_all" ON public.tax_configurations;
CREATE POLICY "tax_configurations_admin_all" ON public.tax_configurations
    FOR ALL USING (public.is_admin_user()) WITH CHECK (public.is_admin_user());

DROP POLICY IF EXISTS "coupons_admin_all" ON public.coupons;
CREATE POLICY "coupons_admin_all" ON public.coupons
    FOR ALL USING (public.is_admin_user()) WITH CHECK (public.is_admin_user());

DROP POLICY IF EXISTS "promotions_select_active_or_admin" ON public.promotions;
CREATE POLICY "promotions_select_active_or_admin" ON public.promotions
    FOR SELECT USING (is_active = TRUE OR public.is_admin_user());
DROP POLICY IF EXISTS "promotions_admin_all" ON public.promotions;
CREATE POLICY "promotions_admin_all" ON public.promotions
    FOR ALL USING (public.is_admin_user()) WITH CHECK (public.is_admin_user());

-- Customers & Addresses (Owner or Admin)
DROP POLICY IF EXISTS "customers_select_own_or_admin" ON public.customers;
CREATE POLICY "customers_select_own_or_admin" ON public.customers
    FOR SELECT USING (user_id = auth.uid() OR public.is_admin_user());
DROP POLICY IF EXISTS "customers_admin_manage" ON public.customers;
CREATE POLICY "customers_admin_manage" ON public.customers
    FOR ALL USING (public.is_admin_user()) WITH CHECK (public.is_admin_user());

DROP POLICY IF EXISTS "customer_addresses_own_or_admin" ON public.customer_addresses;
CREATE POLICY "customer_addresses_own_or_admin" ON public.customer_addresses
    FOR ALL USING (
        public.is_admin_user()
        OR EXISTS (SELECT 1 FROM public.customers c WHERE c.id = customer_id AND c.user_id = auth.uid())
    )
    WITH CHECK (
        public.is_admin_user()
        OR EXISTS (SELECT 1 FROM public.customers c WHERE c.id = customer_id AND c.user_id = auth.uid())
    );

-- Fulfilment Configuration
DROP POLICY IF EXISTS "delivery_areas_select_active_or_admin" ON public.delivery_areas;
CREATE POLICY "delivery_areas_select_active_or_admin" ON public.delivery_areas
    FOR SELECT USING (is_active = TRUE OR public.is_admin_user());
DROP POLICY IF EXISTS "delivery_areas_admin_all" ON public.delivery_areas;
CREATE POLICY "delivery_areas_admin_all" ON public.delivery_areas
    FOR ALL USING (public.is_admin_user()) WITH CHECK (public.is_admin_user());

DROP POLICY IF EXISTS "time_slots_select_active_or_admin" ON public.time_slots;
CREATE POLICY "time_slots_select_active_or_admin" ON public.time_slots
    FOR SELECT USING (is_active = TRUE OR public.is_admin_user());
DROP POLICY IF EXISTS "time_slots_admin_all" ON public.time_slots;
CREATE POLICY "time_slots_admin_all" ON public.time_slots
    FOR ALL USING (public.is_admin_user()) WITH CHECK (public.is_admin_user());

DROP POLICY IF EXISTS "pickup_locations_select_active_or_admin" ON public.pickup_locations;
CREATE POLICY "pickup_locations_select_active_or_admin" ON public.pickup_locations
    FOR SELECT USING (is_active = TRUE OR public.is_admin_user());
DROP POLICY IF EXISTS "pickup_locations_admin_all" ON public.pickup_locations;
CREATE POLICY "pickup_locations_admin_all" ON public.pickup_locations
    FOR ALL USING (public.is_admin_user()) WITH CHECK (public.is_admin_user());

DROP POLICY IF EXISTS "holidays_select_public_or_admin" ON public.holidays_and_unavailable_dates;
CREATE POLICY "holidays_select_public_or_admin" ON public.holidays_and_unavailable_dates
    FOR SELECT USING (TRUE);
DROP POLICY IF EXISTS "holidays_admin_all" ON public.holidays_and_unavailable_dates;
CREATE POLICY "holidays_admin_all" ON public.holidays_and_unavailable_dates
    FOR ALL USING (public.is_admin_user()) WITH CHECK (public.is_admin_user());

DROP POLICY IF EXISTS "daily_capacity_admin_all" ON public.daily_baking_capacity;
CREATE POLICY "daily_capacity_admin_all" ON public.daily_baking_capacity
    FOR ALL USING (public.is_admin_user()) WITH CHECK (public.is_admin_user());

-- Orders, Items, History, Cancellations (Admin or Owning Customer Read)
DROP POLICY IF EXISTS "orders_select_own_or_admin" ON public.orders;
CREATE POLICY "orders_select_own_or_admin" ON public.orders
    FOR SELECT USING (
        public.is_admin_user()
        OR EXISTS (SELECT 1 FROM public.customers c WHERE c.id = customer_id AND c.user_id = auth.uid())
    );
DROP POLICY IF EXISTS "orders_admin_manage" ON public.orders;
CREATE POLICY "orders_admin_manage" ON public.orders
    FOR ALL USING (public.is_admin_user()) WITH CHECK (public.is_admin_user());

DROP POLICY IF EXISTS "order_items_select_own_or_admin" ON public.order_items;
CREATE POLICY "order_items_select_own_or_admin" ON public.order_items
    FOR SELECT USING (
        public.is_admin_user()
        OR EXISTS (
            SELECT 1 FROM public.orders o
            JOIN public.customers c ON c.id = o.customer_id
            WHERE o.id = order_id AND c.user_id = auth.uid()
        )
    );
DROP POLICY IF EXISTS "order_items_admin_manage" ON public.order_items;
CREATE POLICY "order_items_admin_manage" ON public.order_items
    FOR ALL USING (public.is_admin_user()) WITH CHECK (public.is_admin_user());

DROP POLICY IF EXISTS "order_status_history_select" ON public.order_status_history;
CREATE POLICY "order_status_history_select" ON public.order_status_history
    FOR SELECT USING (
        public.is_admin_user()
        OR EXISTS (
            SELECT 1 FROM public.orders o
            JOIN public.customers c ON c.id = o.customer_id
            WHERE o.id = order_id AND c.user_id = auth.uid()
        )
    );
DROP POLICY IF EXISTS "order_status_history_admin_insert" ON public.order_status_history;
CREATE POLICY "order_status_history_admin_insert" ON public.order_status_history
    FOR INSERT WITH CHECK (public.is_admin_user());

DROP POLICY IF EXISTS "order_cancellations_admin_all" ON public.order_cancellation_requests;
CREATE POLICY "order_cancellations_admin_all" ON public.order_cancellation_requests
    FOR ALL USING (public.is_admin_user()) WITH CHECK (public.is_admin_user());

-- Custom Cake Requests & Quotations
DROP POLICY IF EXISTS "custom_requests_own_or_admin" ON public.custom_cake_requests;
CREATE POLICY "custom_requests_own_or_admin" ON public.custom_cake_requests
    FOR SELECT USING (
        public.is_admin_user()
        OR EXISTS (SELECT 1 FROM public.customers c WHERE c.id = customer_id AND c.user_id = auth.uid())
    );
DROP POLICY IF EXISTS "custom_requests_admin_manage" ON public.custom_cake_requests;
CREATE POLICY "custom_requests_admin_manage" ON public.custom_cake_requests
    FOR ALL USING (public.is_admin_user()) WITH CHECK (public.is_admin_user());

DROP POLICY IF EXISTS "quotations_own_or_admin" ON public.quotations;
CREATE POLICY "quotations_own_or_admin" ON public.quotations
    FOR SELECT USING (
        public.is_admin_user()
        OR EXISTS (SELECT 1 FROM public.customers c WHERE c.id = customer_id AND c.user_id = auth.uid())
    );
DROP POLICY IF EXISTS "quotations_admin_manage" ON public.quotations;
CREATE POLICY "quotations_admin_manage" ON public.quotations
    FOR ALL USING (public.is_admin_user()) WITH CHECK (public.is_admin_user());

DROP POLICY IF EXISTS "quotation_items_own_or_admin" ON public.quotation_items;
CREATE POLICY "quotation_items_own_or_admin" ON public.quotation_items
    FOR SELECT USING (
        public.is_admin_user()
        OR EXISTS (
            SELECT 1 FROM public.quotations q
            JOIN public.customers c ON c.id = q.customer_id
            WHERE q.id = quotation_id AND c.user_id = auth.uid()
        )
    );
DROP POLICY IF EXISTS "quotation_items_admin_manage" ON public.quotation_items;
CREATE POLICY "quotation_items_admin_manage" ON public.quotation_items
    FOR ALL USING (public.is_admin_user()) WITH CHECK (public.is_admin_user());

-- Payments & Refunds
DROP POLICY IF EXISTS "payment_records_admin_all" ON public.payment_records;
CREATE POLICY "payment_records_admin_all" ON public.payment_records
    FOR ALL USING (public.is_admin_user()) WITH CHECK (public.is_admin_user());

DROP POLICY IF EXISTS "refund_records_admin_all" ON public.refund_records;
CREATE POLICY "refund_records_admin_all" ON public.refund_records
    FOR ALL USING (public.is_admin_user()) WITH CHECK (public.is_admin_user());

-- Website Content, Business Settings, Notification Settings, Notifications, Activity Logs
DROP POLICY IF EXISTS "website_content_select_active_or_admin" ON public.website_content;
CREATE POLICY "website_content_select_active_or_admin" ON public.website_content
    FOR SELECT USING (is_active = TRUE OR public.is_admin_user());
DROP POLICY IF EXISTS "website_content_admin_all" ON public.website_content;
CREATE POLICY "website_content_admin_all" ON public.website_content
    FOR ALL USING (public.is_admin_user()) WITH CHECK (public.is_admin_user());

DROP POLICY IF EXISTS "business_settings_admin_all" ON public.business_settings;
CREATE POLICY "business_settings_admin_all" ON public.business_settings
    FOR ALL USING (public.is_admin_user()) WITH CHECK (public.is_admin_user());

DROP POLICY IF EXISTS "notification_settings_admin_all" ON public.notification_settings;
CREATE POLICY "notification_settings_admin_all" ON public.notification_settings
    FOR ALL USING (public.is_admin_user()) WITH CHECK (public.is_admin_user());

DROP POLICY IF EXISTS "admin_notifications_admin_all" ON public.admin_notifications;
CREATE POLICY "admin_notifications_admin_all" ON public.admin_notifications
    FOR ALL USING (public.is_admin_user()) WITH CHECK (public.is_admin_user());

-- Activity Logs: Append-only! Admins can SELECT; NO UPDATE or DELETE policies exist.
DROP POLICY IF EXISTS "activity_logs_admin_select" ON public.activity_logs;
CREATE POLICY "activity_logs_admin_select" ON public.activity_logs
    FOR SELECT USING (public.is_admin_user());


-- ============================================================================
-- 40. STORAGE BUCKETS
-- ============================================================================
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
    ('product-media', 'product-media', TRUE, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif']),
    ('brand-content', 'brand-content', TRUE, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/svg+xml']),
    ('custom-cake-references', 'custom-cake-references', FALSE, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp']),
    ('admin-private-docs', 'admin-private-docs', FALSE, 10485760, ARRAY['application/pdf', 'image/jpeg', 'image/png', 'image/webp'])
ON CONFLICT (id) DO NOTHING;


-- ============================================================================
-- 41. STORAGE ACCESS POLICIES
-- ============================================================================
-- Public read for product-media & brand-content; Admin-only write/delete
DROP POLICY IF EXISTS "product_media_public_read" ON storage.objects;
CREATE POLICY "product_media_public_read" ON storage.objects
    FOR SELECT USING (bucket_id = 'product-media');

DROP POLICY IF EXISTS "product_media_admin_write" ON storage.objects;
CREATE POLICY "product_media_admin_write" ON storage.objects
    FOR INSERT WITH CHECK (bucket_id = 'product-media' AND public.is_admin_user());

DROP POLICY IF EXISTS "product_media_admin_update" ON storage.objects;
CREATE POLICY "product_media_admin_update" ON storage.objects
    FOR UPDATE USING (bucket_id = 'product-media' AND public.is_admin_user());

DROP POLICY IF EXISTS "product_media_admin_delete" ON storage.objects;
CREATE POLICY "product_media_admin_delete" ON storage.objects
    FOR DELETE USING (bucket_id = 'product-media' AND public.is_admin_user());

DROP POLICY IF EXISTS "brand_content_public_read" ON storage.objects;
CREATE POLICY "brand_content_public_read" ON storage.objects
    FOR SELECT USING (bucket_id = 'brand-content');

DROP POLICY IF EXISTS "brand_content_admin_write" ON storage.objects;
CREATE POLICY "brand_content_admin_write" ON storage.objects
    FOR INSERT WITH CHECK (bucket_id = 'brand-content' AND public.is_admin_user());

DROP POLICY IF EXISTS "brand_content_admin_update" ON storage.objects;
CREATE POLICY "brand_content_admin_update" ON storage.objects
    FOR UPDATE USING (bucket_id = 'brand-content' AND public.is_admin_user());

DROP POLICY IF EXISTS "brand_content_admin_delete" ON storage.objects;
CREATE POLICY "brand_content_admin_delete" ON storage.objects
    FOR DELETE USING (bucket_id = 'brand-content' AND public.is_admin_user());

-- Private bucket: custom-cake-references (authenticated owner folder or admin only)
DROP POLICY IF EXISTS "custom_refs_read_owner_or_admin" ON storage.objects;
CREATE POLICY "custom_refs_read_owner_or_admin" ON storage.objects
    FOR SELECT USING (
        bucket_id = 'custom-cake-references'
        AND (
            public.is_admin_user()
            OR (auth.uid() IS NOT NULL AND (storage.foldername(name))[1] = auth.uid()::text)
        )
    );

DROP POLICY IF EXISTS "custom_refs_insert_owner_or_admin" ON storage.objects;
CREATE POLICY "custom_refs_insert_owner_or_admin" ON storage.objects
    FOR INSERT WITH CHECK (
        bucket_id = 'custom-cake-references'
        AND (
            public.is_admin_user()
            OR (auth.uid() IS NOT NULL AND (storage.foldername(name))[1] = auth.uid()::text)
        )
    );

DROP POLICY IF EXISTS "custom_refs_delete_owner_or_admin" ON storage.objects;
CREATE POLICY "custom_refs_delete_owner_or_admin" ON storage.objects
    FOR DELETE USING (
        bucket_id = 'custom-cake-references'
        AND (
            public.is_admin_user()
            OR (auth.uid() IS NOT NULL AND (storage.foldername(name))[1] = auth.uid()::text)
        )
    );

-- Private bucket: admin-private-docs (admin only)
DROP POLICY IF EXISTS "admin_private_docs_admin_all" ON storage.objects;
CREATE POLICY "admin_private_docs_admin_all" ON storage.objects
    FOR ALL USING (bucket_id = 'admin-private-docs' AND public.is_admin_user())
    WITH CHECK (bucket_id = 'admin-private-docs' AND public.is_admin_user());


-- ============================================================================
-- 42. ESSENTIAL INITIAL CONFIGURATION DATA (NO FAKE BUSINESS DATA)
-- ============================================================================
-- 42.1 System Roles
INSERT INTO public.roles (role_key, display_name, description, is_system_role)
VALUES
    ('super_admin', 'Super Administrator', 'Full unrestricted system and privilege management access', TRUE),
    ('admin', 'Administrator', 'Full store and operational administration access', TRUE),
    ('manager', 'Manager', 'Operational oversight role (permissions pending owner matrix confirmation)', TRUE),
    ('order_handler', 'Order Handler', 'Order processing role (permissions pending owner matrix confirmation)', TRUE),
    ('delivery_staff', 'Delivery Staff', 'Delivery fulfilment role (permissions pending owner matrix confirmation)', TRUE),
    ('customer', 'Customer', 'Standard retail customer account', TRUE)
ON CONFLICT (role_key) DO NOTHING;

-- 42.2 System Permission Definitions
INSERT INTO public.permissions (permission_key, module_name, description)
VALUES
    ('dashboard.view', 'Dashboard', 'View analytics dashboard summaries'),
    ('products.manage', 'Products', 'Create, edit, archive, and manage products and images'),
    ('categories.manage', 'Categories', 'Manage categories, subcategories, and collections'),
    ('variants.manage', 'Variants', 'Manage cake customization options, values, and variants'),
    ('brand.manage', 'Brand', 'Update Butter & Bloom brand presentation settings'),
    ('suppliers.manage', 'Suppliers', 'Manage basic supplier directory records'),
    ('inventory.manage', 'Inventory', 'Adjust product stock quantities and view movement logs'),
    ('pricing.manage', 'Pricing', 'Manage product pricing rules and promotional pricing'),
    ('taxes.manage', 'Taxes', 'Configure tax categories and GST rules once owner-approved'),
    ('coupons.manage', 'Coupons', 'Manage discount coupons and promotional campaigns'),
    ('orders.view', 'Orders', 'View customer orders and order details'),
    ('orders.manage', 'Orders', 'Update order statuses, internal notes, and assignments'),
    ('customers.view', 'Customers', 'View customer profiles and order history'),
    ('staff.manage', 'Staff', 'Manage staff profiles, roles, and permission assignments'),
    ('content.manage', 'Content', 'Manage homepage banners, stories, FAQs, policies, and gallery'),
    ('shipping.manage', 'Shipping', 'Configure delivery areas, pickup locations, slots, and holidays'),
    ('settings.manage', 'Settings', 'Update website, booking, currency, and timezone settings'),
    ('notifications.manage', 'Notifications', 'View admin alerts and update notification preferences'),
    ('activity_logs.view', 'Activity Logs', 'View immutable administrative activity logs')
ON CONFLICT (permission_key) DO NOTHING;

-- 42.3 Grant Super Admin & Admin all system permissions (Staff roles left ungranted until owner confirms matrix)
INSERT INTO public.role_permissions (role_id, permission_id, is_allowed)
SELECT r.id, p.id, TRUE
FROM public.roles r
CROSS JOIN public.permissions p
WHERE r.role_key IN ('super_admin', 'admin')
ON CONFLICT (role_id, permission_id) DO NOTHING;

-- 42.4 Single-Brand Default Record
INSERT INTO public.brand_settings (singleton_key, brand_name, tagline, presentation_settings)
VALUES (
    'butter_and_bloom',
    'Butter & Bloom',
    'Bakery • Patisserie • Desserts',
    jsonb_build_object(
        'primary_accent', '#D6A2A2',
        'primary_cta', '#C98287',
        'ivory_surface', '#F3EEE8',
        'initial_location', 'Udupi, Karnataka, India'
    )
)
ON CONFLICT (singleton_key) DO NOTHING;

-- 42.5 Approved Main Categories & Subcategories (from PROJECT_OVERVIEW.md Section 3.2)
INSERT INTO public.categories (parent_id, name, slug, display_order, is_active)
VALUES
    (NULL, 'Custom Cakes', 'custom-cakes', 1, TRUE),
    (NULL, 'Birthday Cakes', 'birthday-cakes', 2, TRUE),
    (NULL, 'Wedding & Celebration Cakes', 'wedding-celebration-cakes', 3, TRUE),
    (NULL, 'Cupcakes & Mini Cakes', 'cupcakes-mini-cakes', 4, TRUE),
    (NULL, 'Bakery Treats', 'bakery-treats', 5, TRUE),
    (NULL, 'Gift Boxes', 'gift-boxes', 6, TRUE)
ON CONFLICT (slug) DO NOTHING;

WITH parent_map AS (
    SELECT id, slug FROM public.categories WHERE parent_id IS NULL
)
INSERT INTO public.categories (parent_id, name, slug, display_order, is_active)
SELECT pm.id, v.name, v.slug, v.display_order, TRUE
FROM (VALUES
    ('custom-cakes', 'Personalized Cakes', 'personalized-cakes', 1),
    ('custom-cakes', 'Photo Cakes', 'photo-cakes', 2),
    ('custom-cakes', 'Theme Cakes', 'theme-cakes', 3),
    ('custom-cakes', 'Floral Cakes', 'floral-cakes', 4),
    ('birthday-cakes', 'Kids'' Birthday Cakes', 'kids-birthday-cakes', 1),
    ('birthday-cakes', 'Minimalist Birthday Cakes', 'minimalist-birthday-cakes', 2),
    ('birthday-cakes', 'Chocolate Birthday Cakes', 'chocolate-birthday-cakes', 3),
    ('wedding-celebration-cakes', 'Wedding Cakes', 'wedding-cakes', 1),
    ('wedding-celebration-cakes', 'Anniversary Cakes', 'anniversary-cakes', 2),
    ('wedding-celebration-cakes', 'Engagement Cakes', 'engagement-cakes', 3),
    ('wedding-celebration-cakes', 'Baby Shower Cakes', 'baby-shower-cakes', 4),
    ('cupcakes-mini-cakes', 'Classic Cupcakes', 'classic-cupcakes', 1),
    ('cupcakes-mini-cakes', 'Customized Cupcakes', 'customized-cupcakes', 2),
    ('cupcakes-mini-cakes', 'Bento Cakes', 'bento-cakes', 3),
    ('cupcakes-mini-cakes', 'Mini Celebration Cakes', 'mini-celebration-cakes', 4),
    ('bakery-treats', 'Brownies', 'brownies', 1),
    ('bakery-treats', 'Cookies', 'cookies', 2),
    ('bakery-treats', 'Macarons', 'macarons', 3),
    ('bakery-treats', 'Pastries', 'pastries', 4),
    ('gift-boxes', 'Dessert Gift Boxes', 'dessert-gift-boxes', 1),
    ('gift-boxes', 'Cupcake Boxes', 'cupcake-boxes', 2),
    ('gift-boxes', 'Custom Celebration Hampers', 'custom-celebration-hampers', 3)
) AS v(parent_slug, name, slug, display_order)
JOIN parent_map pm ON pm.slug = v.parent_slug
ON CONFLICT (slug) DO NOTHING;

-- 42.6 Business Settings Singleton Placeholder (Unconfirmed fields left NULL/safe)
INSERT INTO public.business_settings (
    singleton_key, business_region, default_currency, currency_confirmed,
    timezone, enable_cod, enable_pay_on_pickup, gst_enabled, gst_registration_status
)
VALUES (
    'default', 'IN', 'INR', FALSE,
    'Asia/Kolkata', FALSE, FALSE, FALSE, 'undecided'
)
ON CONFLICT (singleton_key) DO NOTHING;

-- 42.7 Default Notification Event Definitions (Email/WhatsApp disabled until providers configured)
INSERT INTO public.notification_settings (event_key, event_label, in_app_admin_enabled, email_enabled, whatsapp_enabled)
VALUES
    ('new_order_placed', 'New Order Alert', TRUE, FALSE, FALSE),
    ('new_custom_cake_request', 'New Custom Cake Request', TRUE, FALSE, FALSE),
    ('quotation_updated', 'Quotation Status Update', TRUE, FALSE, FALSE),
    ('low_stock_warning', 'Low Stock Warning', TRUE, FALSE, FALSE),
    ('order_cancellation_requested', 'Order Cancellation Request', TRUE, FALSE, FALSE)
ON CONFLICT (event_key) DO NOTHING;


-- ============================================================================
-- 43. VERIFICATION QUERIES
--     Run these after executing Sections 01–42 to confirm complete setup.
--     If any query returns 0 rows, review the corresponding section above.
-- ============================================================================

-- 43.1 Verify all expected application tables exist
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_type = 'BASE TABLE'
ORDER BY table_name;

-- 43.2 Verify Foreign Key constraints
SELECT conname AS constraint_name, conrelid::regclass AS table_name, confrelid::regclass AS referenced_table
FROM pg_constraint
WHERE contype = 'f'
  AND connamespace = 'public'::regnamespace
ORDER BY table_name, constraint_name;

-- 43.3 Verify Indexes
SELECT tablename, indexname
FROM pg_indexes
WHERE schemaname = 'public'
ORDER BY tablename, indexname;

-- 43.4 Verify RLS is enabled on all public tables (rowsecurity should be TRUE for all)
SELECT tablename, rowsecurity
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY tablename;

-- 43.5 Verify RLS policies
SELECT schemaname, tablename, policyname, cmd
FROM pg_policies
WHERE schemaname IN ('public', 'storage')
ORDER BY schemaname, tablename, policyname;

-- 43.6 Verify functions
SELECT routine_name, security_type
FROM information_schema.routines
WHERE routine_schema = 'public'
ORDER BY routine_name;

-- 43.7 Verify triggers
SELECT trigger_schema, event_object_table, trigger_name, action_timing, event_manipulation
FROM information_schema.triggers
WHERE trigger_schema IN ('public', 'auth')
ORDER BY event_object_table, trigger_name;

-- 43.8 Verify storage buckets
SELECT id, name, public, file_size_limit, allowed_mime_types
FROM storage.buckets
ORDER BY id;

-- 43.9 Verify seed configuration counts
SELECT 'roles' AS seed_table, COUNT(*) AS row_count FROM public.roles
UNION ALL SELECT 'permissions', COUNT(*) FROM public.permissions
UNION ALL SELECT 'role_permissions', COUNT(*) FROM public.role_permissions
UNION ALL SELECT 'brand_settings', COUNT(*) FROM public.brand_settings
UNION ALL SELECT 'categories_main', COUNT(*) FROM public.categories WHERE parent_id IS NULL
UNION ALL SELECT 'categories_sub', COUNT(*) FROM public.categories WHERE parent_id IS NOT NULL
UNION ALL SELECT 'business_settings', COUNT(*) FROM public.business_settings
UNION ALL SELECT 'notification_settings', COUNT(*) FROM public.notification_settings;
