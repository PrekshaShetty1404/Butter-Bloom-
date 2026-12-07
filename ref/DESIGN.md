# DESIGN.md

# Artisan Patisserie & Bakery --- E-commerce Design System

**Document purpose:** Primary visual and UI/UX blueprint for an artisan
bakery e-commerce website.\
**Reference:** User-provided screenshot, 736 × 1302 px.\
**Product category:** Handmade cakes, custom cakes, macarons, cupcakes
and patisserie.\
**Design direction:** Romantic Minimalism + Modern Patisserie + Premium
Editorial E-commerce.\
**Status:** Design specification; not a record of an existing
implementation.

------------------------------------------------------------------------

## 0. Evidence and interpretation rules

This document separates what can be seen in the supplied reference from
values and behaviors proposed for the new store.

-   **Visible:** Directly observable in the screenshot.
-   **Estimated:** Approximate value inferred from the screenshot. It is
    not an exact measurement or original design token.
-   **Proposed:** A recommended design decision for the new e-commerce
    website.
-   **Not verifiable:** A behavior or implementation detail that cannot
    be established from a static screenshot.

The screenshot is a tall, narrow composition. It shows the page's visual
sequence and a compact rendering, but does not prove the original
desktop layout, responsive breakpoints, actual font files, hover states,
animations, checkout flow, accessibility behavior, or technical stack.
Treat all such items below as recommendations.

------------------------------------------------------------------------

# 1. Design philosophy and visual direction

## 1.1 Brand experience

Create an online patisserie that feels like entering a boutique cake
studio: delicate, warm, handcrafted, beautiful and trustworthy. The
website should make the desserts the heroes. Decoration, typography and
motion should support product discovery rather than compete with product
photography.

The desired emotional response:

-   **Delight:** desserts look tempting and celebratory.
-   **Craftsmanship:** handmade quality is communicated through close-up
    photography and thoughtful descriptions.
-   **Warmth:** soft pinks, creams and natural bakery tones create a
    welcoming atmosphere.
-   **Premium quality:** restrained layouts, careful spacing and elegant
    typography make the brand feel considered.
-   **Confidence:** ordering details, pickup/delivery information,
    customization choices and pricing are easy to understand.

## 1.2 Design principles

1.  Product-first visual hierarchy: large, appetizing photography leads
    each section.
2.  Soft, restrained colour: blush and ivory are the main surfaces;
    deeper tones are reserved for text and accents.
3.  Editorial typography: expressive script or display lettering for
    selected headings, paired with a highly readable sans-serif for
    functional text.
4.  Calm composition: generous whitespace, aligned content and limited
    decorative elements.
5.  Clear commerce actions: every product and promotional section should
    have an obvious next step.
6.  Consistent components: product cards, buttons, labels and spacing
    should behave consistently across the site.
7.  Mobile-first usability: make browsing, choosing variants and
    ordering comfortable on small screens.
8.  Accessible elegance: maintain readable contrast and usable controls
    even when the palette is soft.

## 1.3 What to preserve from the reference

**Visible in the screenshot:** - A narrow pink announcement strip at the
top. - A light warm navigation area with a centered script-style
"Patisserie" wordmark. - A large blush-toned hero with cakes arranged on
stands. - Centered, dark script hero heading and a pink rounded
call-to-action. - A light ivory "Signature" section with three dessert
category cards. - A full-width pink promotional section with a featured
cake, "Holiday Collection" heading, discount panel and CTA. - A light
footer with circular social icons and short link groups. - Soft pink,
cream, beige, brown and near-black tones. - Product photography with a
softly lit, studio/editorial appearance.

**Adapt for a complete store:** - Add product search, account, wishlist
and cart access. - Add category browsing, filters, product detail pages,
cart and checkout. - Include clear custom cake enquiry/order options. -
Add delivery/pickup details, allergens and product information. - Add
trust content, reviews, policies and contact information. - Ensure all
text and controls are legible and usable at desktop and mobile sizes.

## 1.4 What not to copy

Do not reproduce the reference wordmark, exact copy, cake photography,
brand assets or exact page composition pixel-for-pixel. Use the same
broad visual language but create original brand identity, content,
product images, component details and page proportions.

------------------------------------------------------------------------

# 2. Complete colour palette

The colours below are **estimated from the screenshot and proposed
refinements**. They are not verified source design tokens. The reference
image contains compression, lighting and photographic colour variation,
so sampled colours should be treated as approximate.

## 2.1 Core brand colours

  -----------------------------------------------------------------------
  Token                   HEX                     Role
  ----------------------- ----------------------- -----------------------
  `brand-blush`           `#D6A2A2`               Primary brand accent;
                                                  announcement strip and
                                                  key highlights

  `brand-rose`            `#C98287`               Primary CTA and active
                                                  states

  `brand-deep-rose`       `#A85F68`               Hover/pressed state and
                                                  emphasis

  `brand-ivory`           `#F3EEE8`               Main page and section
                                                  background

  `brand-warm-white`      `#FAF7F3`               Cards, navigation and
                                                  clean surfaces

  `brand-taupe`           `#B99A88`               Secondary accent and
                                                  warm details

  `brand-cocoa`           `#65483F`               Warm secondary text and
                                                  decorative details

  `brand-ink`             `#292321`               Main headings and body
                                                  text

  `brand-muted`           `#786E69`               Secondary text

  `brand-border`          `#E6DCD5`               Dividers, card borders
                                                  and input outlines
  -----------------------------------------------------------------------

## 2.2 Extended palette

  Token          HEX         Intended use
  -------------- ----------- -------------------------------------
  `pink-soft`    `#E8C8C9`   Subtle pink panels
  `pink-pale`    `#F5E4E3`   Soft background tint
  `cream`        `#F7F0E7`   Warm neutral background
  `sand`         `#DCC9B8`   Secondary promotional surfaces
  `gold-muted`   `#B99A65`   Small premium accent; use sparingly
  `sage-muted`   `#AEB7A0`   Optional seasonal/natural accent
  `success`      `#47745B`   Success messages
  `warning`      `#9A641F`   Warning messages
  `error`        `#A33D42`   Validation and error states

## 2.3 Colour usage rules

-   Use ivory or warm white for most content backgrounds.
-   Use blush for large promotional surfaces and selected brand moments,
    not every section.
-   Use rose for the primary CTA; do not use several competing button
    colours.
-   Use ink for important text. Do not use pale pink for paragraph text.
-   Use cocoa or muted taupe for secondary information only when
    contrast remains sufficient.
-   Use gold as a restrained detail, never as the main text colour on a
    light background.
-   Use white or warm white behind product images when the image itself
    has a coloured background.
-   Avoid strong gradients, neon colours and excessive saturated pink.

## 2.4 Proposed gradients

Gradients are **proposed**, not directly verifiable from the screenshot.

-   Hero tint:
    `linear-gradient(110deg, #E8C8C9 0%, #D6A2A2 52%, #E7D4CF 100%)`
-   Soft promotional tint:
    `linear-gradient(110deg, #D6A2A2 0%, #E8C8C9 100%)`
-   Warm neutral tint:
    `linear-gradient(180deg, #FAF7F3 0%, #F3EEE8 100%)`

Use gradients as subtle atmosphere behind content. Product imagery
should remain the visual focus.

------------------------------------------------------------------------

# 3. Typography system

The screenshot visibly uses expressive script lettering for the logo and
major headings, with compact, simpler lettering for navigation and
supporting copy. Exact font families cannot be identified from the
screenshot.

## 3.1 Recommended font pairing

**Primary display/script font --- choose one:** - `Dancing Script` ---
friendly, expressive and readable at larger sizes. - `Allura` ---
refined and delicate. - `Cormorant Garamond` Italic --- editorial and
elegant, without looking like handwriting.

**Functional sans-serif font --- choose one:** - `DM Sans` --- modern
and clear. - `Lato` --- warm and familiar. - `Manrope` --- clean and
contemporary.

**Recommended starting combination:** `Cormorant Garamond` for large
editorial headings and `DM Sans` for navigation, body text, labels and
controls. If a more handwritten patisserie character is desired, use
`Dancing Script` selectively for the logo and one or two display
moments.

Do not use script fonts for paragraphs, product specifications, form
labels, prices or navigation.

## 3.2 Type scale

The sizes below are **proposed desktop starting values**, not
measurements from the reference.

  -------------------------------------------------------------------------
  Role                    Desktop size          Mobile size Weight / style
  --------------- -------------------- -------------------- ---------------
  Hero heading               56--68 px            38--46 px Display
                                                            serif/script,
                                                            regular

  Section heading            42--48 px            32--38 px Display
                                                            serif/script,
                                                            regular

  Page title                 40--48 px            30--36 px Display serif
                                                            or serif

  Product title              18--22 px            17--20 px Sans/serif,
                                                            medium

  Promotional                38--46 px            30--36 px Display
  title                                                     serif/script

  Body text                  15--17 px            15--16 px Sans, regular

  Navigation                 13--15 px            14--16 px Sans, medium

  Button label               13--15 px            14--16 px Sans, semibold

  Caption /                  12--13 px            12--13 px Sans, regular
  metadata                                                  

  Eyebrow / badge            10--12 px            10--12 px Sans, semibold,
                                                            optional letter
                                                            spacing
  -------------------------------------------------------------------------

## 3.3 Typography rules

-   Use sentence case for most headings; reserve all caps for short
    labels only.
-   Keep line lengths comfortable: approximately 45--75 characters for
    longer text.
-   Use a clear hierarchy between heading, description, price and
    metadata.
-   Use line-height around 1.1--1.2 for display headings and 1.45--1.7
    for body text.
-   Use letter spacing sparingly. Navigation may use slight tracking;
    body copy should remain natural.
-   Avoid overly thin text on blush or photographic backgrounds.
-   Ensure script headings remain readable at mobile sizes.

------------------------------------------------------------------------

# 4. Spacing and layout system

All dimensions in this section are **proposed implementation tokens**,
not exact screenshot measurements.

## 4.1 Spacing scale

Use a consistent 4 px base rhythm.

  Token          Value
  ------------ -------
  `space-1`       4 px
  `space-2`       8 px
  `space-3`      12 px
  `space-4`      16 px
  `space-5`      20 px
  `space-6`      24 px
  `space-8`      32 px
  `space-10`     40 px
  `space-12`     48 px
  `space-16`     64 px
  `space-20`     80 px
  `space-24`     96 px

## 4.2 Container and grid

Proposed layout: - Main content max-width: 1200--1280 px. - Wide
hero/promotional sections may use full viewport width. - Standard
desktop content gutters: 40--64 px. - Tablet gutters: 24--32 px. -
Mobile gutters: 16--20 px. - Product grid gap: 20--28 px desktop; 12--16
px mobile. - Section vertical padding: 64--96 px desktop; 40--56 px
mobile.

Use a 12-column desktop grid where useful. Product grids should use
consistent columns and card widths. Avoid arbitrary alignment changes
between sections.

## 4.3 Alignment

-   Header content aligns to the main page container.
-   Logo is visually central in the reference; on desktop, retain a
    centered logo if navigation remains balanced.
-   Hero content should be centered or deliberately balanced against
    product imagery.
-   Section headings should align consistently with their content.
-   Product images should share a consistent visual frame, even when the
    actual dessert shapes differ.
-   CTA alignment should follow the section's content hierarchy.

------------------------------------------------------------------------

# 5. Page structure and section layouts

The reference shows a landing page with four main visual areas:
announcement/header, hero, signature categories, promotion and footer.
The following expands this into a complete commerce experience.

## 5.1 Homepage

Recommended order:

1.  Announcement bar
2.  Main header/navigation
3.  Hero section
4.  Signature categories
5.  Best sellers / popular treats
6.  Seasonal or limited collection promotion
7.  Brand story / handmade promise
8.  Customer reviews or testimonials
9.  Custom cake ordering feature
10. Newsletter signup
11. Footer

### Hero section

**Visible reference cues:** blush-toned backdrop; cake stands arranged
on both sides; central script headline; small supporting copy; rounded
pink CTA.

**Proposed structure:** - Desktop: wide split composition or centered
text over a carefully art-directed dessert still-life. - Keep headline
concise, such as "A little sweetness, made by hand." - Supporting copy
should explain the offer or brand promise in one or two lines. - Primary
CTA: "Shop the collection" or "Explore cakes". - Optional secondary CTA:
"Order a custom cake". - Use a high-quality original hero image with
clear negative space for text. - Keep text outside busy image regions
where possible; if text overlays photography, add a subtle
solid/gradient panel to protect contrast.

### Signature category section

**Visible reference cues:** ivory background; centered script heading;
three image-led cards; short category names and supporting copy; subtle
side arrows.

**Proposed categories:** - Custom Cakes - Macarons - Cupcakes - Optional
additional categories: Celebration Cakes, Mini Desserts, Seasonal
Treats.

Use three columns on desktop where there are three featured categories.
Use two columns on tablet and one or two columns on mobile depending on
image width. Category cards should link to the corresponding collection.

### Featured products / best sellers

Add a dedicated shoppable product grid so visitors can buy without
navigating through only promotional sections.

Each card should show: - Product image - Product name - Short
descriptor, where useful - Price or "Starting from" price - Rating only
if genuine review data exists - Availability/pre-order label when
relevant - Quick add or "View details" action

### Seasonal promotion

**Visible reference cues:** full-width pink panel; large cake image on
one side; "Holiday Collection" style heading; prominent discount block;
contrasting CTA.

**Proposed structure:** - Image and copy in a balanced two-column layout
on desktop. - Stack image above copy on narrow mobile screens. - Use
promotional wording only when the offer is real and current. - Show
offer conditions and expiry details where applicable. - Use one clear
CTA, such as "Explore the seasonal collection". - Do not make the
discount panel look like a button unless it is interactive.

### Brand story / handmade promise

Add a warm, concise story section explaining ingredients, craftsmanship,
made-to-order process, freshness and local service. Use real brand
details only. A photo of the kitchen, baker or cake finishing process
can build trust.

### Custom cake ordering

Because custom cakes are an important likely use case for this category,
give them a clear dedicated entry point. Explain: - Occasion and
serving-size options - Flavour and filling choices - Design
inspiration/reference upload, if supported - Lead time and order
cut-off - Delivery or pickup availability - How final pricing is
confirmed

If custom orders require a conversation or quote, label the action
"Request a custom cake" rather than implying instant checkout.

### Reviews and trust

Show genuine customer reviews, verified purchase labels where available,
and clear policies. Do not invent testimonials, ratings, awards or
customer counts.

### Newsletter

Use a simple invitation with one email field and clear consent language.
Avoid making it visually louder than the product sections.

## 5.2 Collection / category page

-   Breadcrumb navigation.
-   Collection title and concise introduction.
-   Optional category image/banner.
-   Product count where available.
-   Sort control.
-   Filters for category-specific attributes (flavour, size, dietary
    preference, price, availability).
-   Product grid.
-   Clear empty state when no products match filters.

## 5.3 Product detail page

-   Product image gallery with consistent image ratios.
-   Product name, price and concise description.
-   Product options such as size, flavour, filling, colour or serving
    count, as applicable.
-   Availability and preparation lead time.
-   Quantity selector where appropriate.
-   Add to cart / preorder / request customisation action.
-   Delivery or pickup details.
-   Ingredients and allergen information.
-   Storage and serving guidance.
-   Reviews, if available.
-   Related products.

For made-to-order products, show the earliest possible fulfilment date
only when the business can calculate it reliably.

## 5.4 Cart and checkout

The checkout experience should be calm, clear and low-friction: - Item
thumbnail, name, selected options and quantity. - Item price and
subtotal. - Delivery/pickup method and cost. - Taxes/fees where
applicable. - Discount code field if supported. - Customer contact and
delivery details. - Order date/time or fulfilment slot where
supported. - Payment options supported by the business. - Final order
summary before confirmation.

Clearly distinguish pickup from delivery. Do not hide delivery charges
or important order constraints.

## 5.5 Supporting pages

Plan for: - About the bakery - Contact - FAQs - Delivery and pickup
policy - Returns/cancellations policy - Privacy policy - Terms -
Allergen and dietary information - Custom cake enquiry - Order
confirmation / order status

------------------------------------------------------------------------

# 6. Navigation and header design

## 6.1 Announcement bar

**Visible:** slim pink strip at the top with tiny
promotional/information text.

**Proposed behavior:** - Height: approximately 28--36 px desktop, 32--40
px mobile. - Background: `brand-blush`. - Text: short, high-contrast and
readable. - Example: "Freshly baked for your celebrations · Pre-order
today". - Link to delivery information or a current promotion if
relevant. - Avoid fast-moving marquee text; if a ticker is used, provide
pause support and do not make essential information move.

## 6.2 Main header

**Visible:** light neutral navigation area, centered wordmark, compact
menu labels and small icons.

**Proposed desktop layout:** - Left: primary navigation (Home,
Shop/Menu, Custom Cakes). - Center: brand wordmark. - Right: Search,
Account, Wishlist (optional), Cart. - Use a warm-white background. -
Header height target: 72--88 px. - Keep icon sizes and label alignment
consistent. - Use a subtle bottom border rather than a heavy shadow.

**Navigation labels:** Home, Shop, Cakes, Macarons, About, Contact.
Adjust based on the actual catalogue.

## 6.3 Header behavior

-   Header may become sticky after the user scrolls past the hero; this
    is a proposed enhancement, not visible in the reference.
-   If sticky, reduce its height slightly and retain clear cart access.
-   Search should be accessible from keyboard and mobile.
-   Cart should show an item count only when the cart contains items.
-   Use an accessible menu button on mobile with a clear open/close
    state.
-   Avoid placing too many links in the primary navigation.

## 6.4 Mobile navigation

-   Compact header with menu icon, centered logo and cart icon.
-   Open a drawer or full-screen panel for navigation.
-   Use large tap targets and clear labels.
-   Keep cart access visible.
-   Search can appear in the drawer or as a dedicated expandable field.
-   Close the menu after navigation and support Escape/back behavior.

------------------------------------------------------------------------

# 7. Product cards and product display system

## 7.1 Card structure

Recommended order: 1. Product image. 2. Optional status badge (New,
Bestseller, Seasonal, Pre-order). 3. Product name. 4. Short flavour/size
descriptor. 5. Price / starting price. 6. Optional quick action.

## 7.2 Image treatment

-   Use consistent image frames and crop rules within each collection.
-   Recommended product image ratio: 4:5 portrait or 1:1 square. Select
    one as the default and use it consistently.
-   Use object-fit: cover for editorial imagery; use contain only when
    the whole product must remain visible.
-   Use soft, natural lighting and uncluttered backgrounds.
-   Keep product colours accurate; do not apply heavy filters.
-   Do not use a generic stock image where an actual product photo is
    available.

## 7.3 Card visual style

-   Background: warm white or ivory.
-   Border: optional 1 px `brand-border`.
-   Corner radius: 8--14 px (proposed).
-   Shadow: none at rest or extremely subtle.
-   Image corners may match the card radius.
-   Text should be left-aligned for scanning.
-   Ensure price is easy to find.
-   Keep card heights consistent within a row.

## 7.4 Card interactions

Proposed: - Hover: image changes to a second product angle only if a
real second image exists. - Slight image scale (maximum around
1.02--1.04) on hover. - Reveal a quick action on desktop only if it does
not obscure the image. - On touch devices, keep actions visible; do not
rely on hover. - Provide visible focus styling for keyboard users.

------------------------------------------------------------------------

# 8. Buttons, badges, icons and UI components

## 8.1 Buttons

### Primary button

-   Fill: `brand-rose`.
-   Text: warm white / white with sufficient contrast.
-   Radius: pill-shaped or 999 px to echo the reference.
-   Height: 44--50 px desktop; 46--52 px mobile.
-   Horizontal padding: 22--30 px.
-   Font: DM Sans or chosen functional font, 14--15 px, semibold.
-   Label examples: "Shop now", "Order today", "Add to cart".

### Secondary button

-   Fill: transparent or warm white.
-   Border: 1 px `brand-rose` or `brand-border`.
-   Text: `brand-deep-rose` or `brand-ink`.
-   Same height and radius as primary.

### Text link

-   No filled background.
-   Underline on hover/focus or use a clear visual affordance.
-   Use for secondary navigation and "View all".

### Button states

-   Default, hover, focus-visible, active, disabled and loading states
    must be designed.
-   Hover may darken the rose slightly and lift by 1--2 px.
-   Transitions should be short and subtle.
-   Disabled controls must remain readable and clearly unavailable.

## 8.2 Badges

Use compact, rounded badges for: - Bestseller - New - Seasonal -
Pre-order - Sold out - Limited availability

Suggested styles: - Soft blush fill with deep rose text. - Muted taupe
fill with dark cocoa text. - Neutral border for non-promotional
metadata.

Do not use discount badges unless the price calculation is genuine and
clear.

## 8.3 Icons

-   Use one consistent line-icon family.
-   Recommended style: simple outline icons with rounded or neutral
    strokes.
-   Common icons: search, user/account, heart/wishlist, shopping
    bag/cart, menu, close, chevron, location, calendar, Instagram and
    other real social channels.
-   Target icon size: 18--22 px for controls.
-   Provide accessible labels for icon-only buttons.
-   Avoid mixing filled, outlined, hand-drawn and 3D icon styles.

## 8.4 Inputs and selectors

-   Minimum control height: 44 px.
-   Labels must remain visible; do not rely on placeholder text alone.
-   Use clear focus and error states.
-   Product option selectors should show the selected state visibly.
-   Quantity controls must have accessible increment/decrement labels.
-   Date/time selection should explain availability and cut-off rules.

------------------------------------------------------------------------

# 9. Backgrounds, gradients, shadows, glass effects and depth

## 9.1 Background system

-   Main background: `brand-ivory`.
-   Card and navigation background: `brand-warm-white`.
-   Hero and seasonal campaign backgrounds: blush/pink tones.
-   Use white space to separate content rather than placing every
    section inside a card.
-   Alternate warm neutral and blush sections sparingly to create
    rhythm.

## 9.2 Shadows

The reference appears soft and studio-lit; it does not clearly establish
UI drop shadows. Use shadows only where they improve separation.

Proposed subtle elevation: - Card hover:
`0 8px 24px rgba(63, 42, 38, 0.08)`. - Dropdown/drawer:
`0 12px 36px rgba(63, 42, 38, 0.14)`. - Avoid dark, hard or exaggerated
shadows.

## 9.3 Glassmorphism and blur

No clear glassmorphism is visible in the reference. Do not introduce it
as a core style. If a floating panel needs separation, prefer a solid
warm-white surface with a border. Blur may be used sparingly behind a
modal overlay, but text must remain readable.

## 9.4 Borders and corner radius

Proposed: - Small controls: 6--8 px. - Product cards: 8--14 px. -
Promotional panels: 12--18 px. - Primary CTA: pill radius. - Dividers: 1
px `brand-border`.

Keep the system consistent; avoid combining many unrelated corner radii.

------------------------------------------------------------------------

# 10. Animation and interaction specifications

The screenshot is static. No animation or hover behavior can be
verified. The following are **proposed interactions** to support a
refined shopping experience.

## 10.1 Motion principles

-   Motion should feel gentle, polished and purposeful.
-   Use motion to clarify state changes, not as decoration everywhere.
-   Keep essential content visible without waiting for animation.
-   Respect reduced-motion preferences.
-   Avoid parallax or scroll effects that make product browsing
    difficult.

## 10.2 Recommended motion

  ------------------------------------------------------------------------
  Interaction           Proposed behavior               Suggested duration
  --------------------- --------------------- ----------------------------
  Button hover          Slight darkening and                   150--200 ms
                        1--2 px lift          

  Product image hover   Subtle scale or                        200--300 ms
                        alternate image       

  Card hover            Slight elevation                       180--240 ms

  Section reveal        Gentle fade + 12--20                   350--550 ms
                        px rise               

  Mobile drawer         Slide in from side                     220--300 ms

  Dropdown              Fade/slide a few                       150--220 ms
                        pixels                

  Add-to-cart feedback  Cart count update and                  180--300 ms
                        concise confirmation  

  Image gallery         Smooth crossfade or                    200--300 ms
                        slide                 
  ------------------------------------------------------------------------

These are starting estimates, not measured reference values.

## 10.3 Interaction details

-   Primary CTAs respond immediately and provide clear feedback.
-   Add-to-cart should confirm the selected product/options and update
    the cart count.
-   Product gallery supports thumbnail selection and keyboard access.
-   Carousels support arrows, swipe and accessible controls; do not
    auto-advance by default.
-   Filters visibly indicate active selections and provide a clear reset
    action.
-   Forms show inline validation and preserve user-entered values when
    possible.
-   Loading states should prevent duplicate submissions.
-   Modal/drawer interactions should trap focus appropriately and return
    focus when closed.

------------------------------------------------------------------------

# 11. Responsive design rules and breakpoints

The screenshot's 736 px width does not establish the original breakpoint
system. The following breakpoints are **proposed** and should be
adjusted after testing real content.

  Device class      Proposed width
  ----------------- -------------------
  Small mobile      320--374 px
  Standard mobile   375--767 px
  Tablet            768--1023 px
  Desktop           1024--1439 px
  Wide desktop      1440 px and above

## 11.1 Responsive behavior

### Desktop

-   Full navigation with centered logo if balanced.
-   Hero uses a wide composition with ample image space.
-   Three or four product columns depending on card width.
-   Signature category section can show three cards in a row.
-   Seasonal banner uses a side-by-side image and text layout.

### Tablet

-   Reduce horizontal gutters and heading sizes.
-   Use two or three product columns depending on available width.
-   Keep the hero text and image balanced; stack if needed.
-   Navigation may collapse when links no longer fit comfortably.

### Mobile

-   Use compact header and menu drawer.
-   Stack hero content and image when a side-by-side layout becomes
    cramped.
-   Keep the primary CTA visible without covering the product image.
-   Use two product columns only if product images and text remain
    readable; otherwise use one.
-   Stack seasonal promotion content vertically.
-   Keep body text at approximately 15--16 px or larger.
-   Avoid horizontal page overflow.
-   Use full-width or comfortably wide CTAs.
-   Provide generous touch targets.

------------------------------------------------------------------------

# 12. Mobile-specific UI/UX behavior

Mobile shopping should be designed as a first-class experience, not
simply a compressed desktop page.

-   Keep logo, menu and cart immediately accessible.
-   Make search easy to discover.
-   Use a clear drawer for categories and informational pages.
-   Keep filters in a bottom sheet or full-screen panel with Apply and
    Reset actions.
-   Product cards should not hide essential actions behind hover.
-   Product detail images should support swipe and clear thumbnail
    selection.
-   Keep product options and order actions near the product price and
    description.
-   Consider a sticky bottom Add to Cart bar on long product pages,
    provided it does not obscure content or accessibility controls.
-   Use native-feeling input controls where possible.
-   Make phone, email, map and social links actionable.
-   Keep checkout fields short and grouped logically.
-   Do not use tiny text for delivery conditions, allergens or order
    cut-off information.

------------------------------------------------------------------------

# 13. Image and asset guidelines

Photography is the most important visual asset category for this design.

## 13.1 Photography direction

-   Premium bakery editorial photography.
-   Soft natural or diffused studio lighting.
-   Warm ivory, blush, pale stone or neutral backgrounds.
-   Accurate dessert colours and appetizing textures.
-   Visible details such as frosting, piping, fruit, layers, crumbs and
    handmade finishes.
-   A mix of hero still-life compositions, full product images and
    close-up details.
-   Consistent lighting and colour grading across the catalogue.

## 13.2 Image types required

-   Hero campaign image.
-   Category images for cakes, macarons and cupcakes.
-   Product listing thumbnails.
-   Multiple product detail angles.
-   Seasonal promotion image.
-   Brand/story photography.
-   Optional baker/workshop imagery.
-   Customer-provided celebration images only with permission.

## 13.3 Asset quality and performance

-   Use original brand/product images wherever possible.
-   Export responsive image sizes appropriate to their display size.
-   Prefer modern formats such as WebP or AVIF where supported, with
    suitable fallbacks.
-   Avoid blurry, stretched or heavily compressed images.
-   Use descriptive alt text for meaningful product images.
-   Decorative images should not create redundant screen-reader output.
-   Set image dimensions/aspect ratios to reduce layout shift.
-   Lazy-load below-the-fold images; do not unnecessarily lazy-load the
    main hero image.
-   Ensure image focal points remain visible at mobile crop sizes.

## 13.4 Product image consistency

Each product should have a consistent set of views where possible: 1.
Main three-quarter view. 2. Front or side view. 3. Close-up
texture/detail. 4. Scale/serving context, if useful. 5. Packaging or
presentation image, if relevant.

Do not use the same image for unrelated products. Do not add decorative
text directly into product images unless it is a genuine campaign asset.

------------------------------------------------------------------------

# 14. Component design specifications

The component system should be reusable and visually consistent.
Component names below are conceptual design labels, not implementation
code.

  -----------------------------------------------------------------------
  Component                           Required visual/behavior
                                      specification
  ----------------------------------- -----------------------------------
  AnnouncementBar                     Slim blush strip, concise
                                      offer/information, readable link

  SiteHeader                          Warm-white surface, wordmark,
                                      navigation, search/account/cart

  MobileMenuDrawer                    Clear hierarchy, large touch
                                      targets, close control

  HeroBanner                          Large dessert photography, display
                                      headline, supporting copy, primary
                                      CTA

  SectionHeading                      Display font, consistent spacing,
                                      optional short subtitle

  CategoryCard                        Large image, category title, short
                                      description, clear link

  ProductCard                         Image, product name, price,
                                      optional badge, accessible action

  ProductGrid                         Consistent columns, gaps, loading
                                      and empty states

  ProductGallery                      Main image, thumbnails, zoom where
                                      useful, keyboard support

  ProductOptions                      Clear labels, selected state,
                                      availability feedback

  PriceDisplay                        Clear currency, starting price and
                                      discount logic where applicable

  PrimaryButton                       Rose fill, readable label,
                                      consistent pill radius and states

  SecondaryButton                     Neutral/outlined treatment

  Badge                               Compact label for genuine product
                                      status

  FilterPanel                         Category-specific filters, selected
                                      state, reset/apply actions

  SortControl                         Clear sort label and current
                                      selection

  PromoBanner                         Blush campaign surface, image,
                                      offer copy, CTA

  CustomCakeCTA                       Explains bespoke ordering and
                                      enquiry process

  ReviewCard                          Genuine review, attribution and
                                      date where appropriate

  NewsletterForm                      Visible label, email input, consent
                                      and success/error feedback

  CartDrawer/Page                     Items, options, quantity, subtotal,
                                      delivery notes and checkout CTA

  CheckoutForm                        Grouped fields, validation,
                                      delivery/pickup selection and
                                      summary

  Footer                              Contact, navigation, policies,
                                      social links and business details

  Toast/Feedback                      Brief accessible confirmation/error
                                      feedback
  -----------------------------------------------------------------------

## 14.1 Product category-specific requirements

For cakes and patisserie, product data and UI should support: - Product
size or serving count. - Flavour and filling. - Frosting/design options
where applicable. - Personalisation message, if offered. -
Dietary/allergen information. - Preparation lead time. - Availability by
date. - Pickup/delivery constraints. - Custom-order enquiry where price
depends on design.

Do not imply a cake can be delivered immediately if it requires advance
preparation.

------------------------------------------------------------------------

# 15. Accessibility and usability guidelines

Accessibility is part of premium quality.

## 15.1 Contrast and readability

-   Aim for WCAG 2.2 AA contrast: 4.5:1 for normal text and 3:1 for
    large text and essential UI graphics.
-   Do not use blush, beige or gold as low-contrast body text on ivory.
-   Check every button, badge, placeholder, disabled state and hover
    state.
-   Use visible keyboard focus indicators.

## 15.2 Keyboard and screen-reader support

-   All navigation and controls must be keyboard accessible.
-   Use semantic headings in a logical order.
-   Provide accessible names for icon-only controls.
-   Ensure menus, drawers, dialogs and carousels can be operated without
    a mouse.
-   Return focus to the trigger when a modal or drawer closes.
-   Announce cart updates and form feedback to assistive technology.
-   Do not communicate product status by colour alone.

## 15.3 Motion and interaction

-   Respect `prefers-reduced-motion`.
-   Avoid flashing, rapid movement and forced autoplay.
-   Provide pause/stop controls for any automatically moving content.
-   Ensure touch targets are approximately 44 × 44 px or larger where
    practical.
-   Do not make hover the only way to reveal content.

## 15.4 Bakery-specific content clarity

-   Provide ingredients and allergen information in a clear, accessible
    location.
-   Explain whether products are made to order.
-   State lead times and fulfilment options before checkout.
-   Clearly identify vegetarian, vegan, eggless, gluten-free or other
    claims only when verified by the business.
-   Avoid unsupported health or dietary claims.

------------------------------------------------------------------------

# 16. Frontend implementation recommendations

This section gives design-oriented implementation guidance without
prescribing website code.

## 16.1 Design token discipline

-   Maintain a single source of truth for colours, typography, spacing,
    radii, shadows and breakpoints.
-   Use semantic tokens such as primary text, muted text, surface,
    border and CTA rather than scattering raw colour values.
-   Keep component variants limited and consistent.
-   Document any deliberate exception to the system.

## 16.2 Responsive architecture

-   Build layouts around flexible containers and grids rather than fixed
    screenshot dimensions.
-   Use responsive image sources and controlled aspect ratios.
-   Test long product names, large prices, translated text and missing
    images.
-   Ensure header and navigation adapt before they become crowded.
-   Avoid fixed heights for content sections when text can wrap.

## 16.3 Performance

-   Optimize image sizes and formats.
-   Load only the font weights actually used.
-   Avoid excessive animation libraries or large decorative assets.
-   Prevent layout shifts with reserved image dimensions.
-   Keep third-party scripts limited.
-   Ensure the first visible content, especially the hero and
    navigation, loads quickly.

## 16.4 Commerce usability

-   Keep cart state and selected product options clear.
-   Do not remove a user's entered customization details unexpectedly.
-   Make order lead time and fulfilment rules visible.
-   Confirm successful cart actions and form submissions.
-   Design empty, loading, error, sold-out and unavailable-date states.
-   Keep checkout focused and avoid unrelated promotional distractions.

## 16.5 Browser and device testing

Validate the design in current Chrome, Edge, Firefox and Safari where
supported, and test: - Small Android phones. - Larger Android phones. -
iPhones. - Tablets in portrait and landscape. - Laptop screens. - Large
desktop screens. - Keyboard-only navigation. - Screen-reader basics. -
Reduced-motion settings.

------------------------------------------------------------------------

# 17. Design quality checklist

## Visual identity

-   [ ] The website feels like one coherent artisan patisserie brand.
-   [ ] Blush, ivory and warm neutrals are used consistently.
-   [ ] Display and functional typography have distinct roles.
-   [ ] Product photography is the visual focus.
-   [ ] Decorative details do not overwhelm content.

## Layout

-   [ ] Header, hero, categories, products, promotion and footer have
    clear hierarchy.
-   [ ] Content aligns to a consistent container/grid.
-   [ ] Section spacing is consistent.
-   [ ] Product cards have consistent image frames.
-   [ ] Desktop and mobile compositions are intentionally designed.

## E-commerce usability

-   [ ] Visitors can find products and categories quickly.
-   [ ] Product prices and options are clear.
-   [ ] Custom cake ordering is easy to understand.
-   [ ] Delivery, pickup and preparation lead times are visible.
-   [ ] Cart and checkout show a clear price breakdown.
-   [ ] Empty, sold-out and error states are designed.

## Interaction

-   [ ] Buttons have hover, focus, active and disabled states.
-   [ ] Navigation works with keyboard and touch.
-   [ ] Product gallery works on mobile.
-   [ ] Cart updates provide clear feedback.
-   [ ] Animations are subtle and respect reduced motion.

## Accessibility

-   [ ] Text and controls meet contrast requirements.
-   [ ] Images have appropriate alternative text.
-   [ ] Inputs have visible labels.
-   [ ] Focus states are easy to see.
-   [ ] Essential information is not conveyed by colour alone.
-   [ ] Allergen and fulfilment information is easy to locate.

## Performance and quality

-   [ ] Images are optimized.
-   [ ] Fonts are limited to necessary families and weights.
-   [ ] Layout shifts are minimized.
-   [ ] No horizontal overflow at common viewport widths.
-   [ ] The design has been checked on real devices.

------------------------------------------------------------------------

# 18. Implementation priorities

Use these priorities when translating this design document into a
finished website. This is a design implementation order, not a
development prompt.

## Priority 1 --- Brand foundation

1.  Confirm the bakery brand name and logo.
2.  Confirm the product catalogue and order model.
3.  Finalize the colour palette and typography.
4.  Prepare a consistent set of real product photographs.
5.  Confirm delivery, pickup, lead-time and custom-order rules.

## Priority 2 --- Core shopping experience

1.  Header and navigation.
2.  Homepage hero and category discovery.
3.  Product cards and collection pages.
4.  Product detail page and product options.
5.  Cart and checkout.
6.  Custom cake ordering/enquiry flow.

## Priority 3 --- Trust and content

1.  Brand story and handmade promise.
2.  Ingredients and allergen information.
3.  Delivery/pickup policies and FAQs.
4.  Genuine reviews and customer feedback.
5.  Contact information and footer.

## Priority 4 --- Visual polish

1.  Responsive refinements.
2.  Hover and focus states.
3.  Subtle motion and feedback.
4.  Image optimization and loading states.
5.  Accessibility and cross-device review.

## 18.1 Final design acceptance criteria

The design is ready to serve as the primary implementation reference
when:

-   The brand identity is original and not a direct copy of the
    screenshot.
-   The overall look retains the reference's soft, romantic, premium
    patisserie character.
-   All key commerce pages follow the same visual system.
-   Desktop, tablet and mobile layouts are specified.
-   Product imagery and content requirements are known.
-   Product options, custom orders, fulfilment and allergen information
    are accounted for.
-   Accessibility, interaction states and responsive behavior are
    documented.
-   The colour and typography choices have been checked against real
    content.

------------------------------------------------------------------------

## Appendix A --- Reference screenshot analysis summary

  -----------------------------------------------------------------------
  Area                    Directly visible in     Design interpretation /
                          reference               recommendation
  ----------------------- ----------------------- -----------------------
  Overall aesthetic       Soft pink, ivory, warm  Romantic, boutique,
                          neutrals, dessert       premium patisserie
                          photography             

  Announcement            Thin pink strip with    Keep concise and
                          small text              readable

  Header                  Light background,       Add clear search,
                          centered script         account and cart
                          wordmark, compact       affordances
                          links/icons             

  Hero                    Cakes on stands,        Preserve image-led
                          central script          composition and clear
                          headline, pink CTA      primary action

  Category section        "Signature" heading and Use shoppable category
                          three image cards       cards

  Promotion               Pink campaign band,     Use seasonal offer with
                          cake image, discount    clear terms
                          panel, CTA              

  Footer                  Social icons and small  Expand with contact,
                          text groups             policies, hours and
                                                  business details

  Typography              Script/display headings Pair expressive display
                          and compact functional  type with readable
                          text                    sans-serif

  Shadows/effects         No clear interface      Use restrained
                          shadow system can be    elevation only when
                          confirmed               needed

  Animation               Not observable in a     Add subtle, purposeful
                          static screenshot       transitions

  Responsive behavior     Only one narrow         Define and test
                          screenshot is supplied  responsive behavior
                                                  independently

  Commerce flow           Product categories and  Build explicit product,
                          order CTA are suggested cart, checkout and
                          visually                custom-order journeys
  -----------------------------------------------------------------------

## Appendix B --- Open brand decisions

The following decisions are intentionally left open because they cannot
be determined from the screenshot:

-   Final brand name and logo artwork.
-   Exact product range and prices.
-   Currency and tax display.
-   Service area and delivery/pickup model.
-   Whether all products are ready-to-order or made-to-order.
-   Custom cake quote and payment process.
-   Real product photography and image rights.
-   Actual reviews, certifications and dietary claims.
-   Social channels and contact details.
-   Final font licensing and asset licensing.

**End of DESIGN.md**
