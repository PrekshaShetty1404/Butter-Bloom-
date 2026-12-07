# PROJECT_OVERVIEW.md
# Butter & Bloom — E-commerce Website Project Overview

> **Status:** Initial requirements baseline  
> **Project type:** Single-brand bakery e-commerce website  
> **Initial location:** Udupi, Karnataka, India  
> **Source:** Owner's Step 3 questionnaire responses

## 1. Project Summary

Butter & Bloom is a proposed premium bakery e-commerce website offering handmade artisan cakes, customized birthday and wedding cakes, celebration cakes, cupcakes, brownies, cookies, macarons, pastries, and dessert gift boxes.

The website is intended to be a complete bakery commerce and ordering platform, not merely a product catalogue. Customers should be able to discover products, customize cakes, submit complex design requests for quotations, schedule delivery or pickup, make payments, and receive order updates.

The business will initially operate as a **single-brand, direct-to-customer store** serving Udupi, Karnataka. The platform should allow future expansion to additional delivery locations, products, staff, and order volumes.

Its key differentiators are:
- Premium product browsing and shopping.
- Custom cake configuration and reference-image uploads.
- Custom quotation and customer approval workflow.
- Advance order scheduling and daily baking-capacity controls.
- Local delivery and pickup scheduling.
- Admin and staff tools for bakery operations.

## 2. Brand and Business Identity

| Item | Requirement |
|---|---|
| Brand | Butter & Bloom |
| Store model | Single-brand store |
| Business category | Bakery and desserts |
| Business model | Direct-to-customer retail |
| Primary customers | Individual customers |
| Initial location | Udupi, Karnataka, India |
| Initial fulfilment | Local delivery and bakery pickup |
| Future market | Karnataka and other parts of India, subject to product suitability and delivery arrangements |
| Positioning | Premium, handmade, creative, personalized bakery products |
| Website approach | AI-assisted custom website |
| Budget | Not decided |

The brand experience should communicate warmth, craftsmanship, celebration, creativity, and premium quality. Product photography should be central to the visual presentation.

## 3. Products and Catalogue

### 3.1 Product offering

- Handmade artisan cakes.
- Customized birthday cakes.
- Wedding cakes and celebration cakes.
- Cupcakes and mini cakes.
- Brownies, cookies, macarons, and pastries.
- Dessert gift boxes and custom celebration hampers.
- Other freshly baked desserts as the catalogue develops.

Cakes may be customized by flavor, size, color, and design. The catalogue should distinguish ready-to-order products from made-to-order products and products requiring a custom enquiry.

### 3.2 Categories and subcategories

| Main category | Subcategories |
|---|---|
| Custom Cakes | Personalized Cakes; Photo Cakes; Theme Cakes; Floral Cakes |
| Birthday Cakes | Kids' Birthday Cakes; Minimalist Birthday Cakes; Chocolate Birthday Cakes |
| Wedding & Celebration Cakes | Wedding Cakes; Anniversary Cakes; Engagement Cakes; Baby Shower Cakes |
| Cupcakes & Mini Cakes | Classic Cupcakes; Customized Cupcakes; Bento Cakes; Mini Celebration Cakes |
| Bakery Treats | Brownies; Cookies; Macarons; Pastries |
| Gift Boxes | Dessert Gift Boxes; Cupcake Boxes; Custom Celebration Hampers |

Some products may belong to multiple browsing contexts. The eventual catalogue should support tags or collections where useful without unnecessarily duplicating product records.

### 3.3 Product information

Product records should support:
- Product name, category, description, and photographs.
- Price and applicable customization charges.
- Available sizes, weights, flavors, fillings, frosting, and design options where relevant.
- Availability and advance-booking information.
- Preparation lead time where relevant.
- Occasion or collection tags.
- Ratings and reviews when enabled.

Exact product attributes, allergen information, shelf-life information, and stock units have not yet been fully specified.

## 4. Target Customers and Market

The primary audience is individuals aged **18–45** who appreciate premium cakes, handmade desserts, and personalized bakery products.

Identified customer groups:
- Students and young professionals.
- Families and couples.
- People arranging birthdays, weddings, anniversaries, and other celebrations.
- Customers seeking attractive dessert gifts.

The audience values creativity, quality ingredients, beautiful cake designs, and distinctive dessert experiences.

**Initial service area:** Udupi, Karnataka, India. The initial fulfilment model should support home delivery in selected Udupi areas and customer pickup from the bakery.

**Future expansion:** Other locations across Karnataka and potentially India, subject to product suitability and delivery arrangements. The platform should support configurable service areas rather than assuming every product can be shipped everywhere.

## 5. Business Model and Order Types

Butter & Bloom will be a single-brand, direct-to-customer retail business, not initially a marketplace for independent sellers.

Expected order types:
1. **Ready-made products:** Ready-to-order treats with configured availability.
2. **Made-to-order cakes:** Prepared after an order is placed, subject to advance notice and capacity.
3. **Customized cakes:** Cakes configured by customers using available options.
4. **Custom quotation requests:** Complex designs submitted for bakery review and a custom quotation.
5. **Gift orders:** Products sent to recipients with gift messages and selected packaging.
6. **Pickup orders:** Orders collected from the bakery.
7. **Delivery orders:** Orders delivered within configured service areas.

Payment timing, cancellation eligibility, preparation lead times, and detailed operating rules for each order type remain to be finalized.

## 6. Customer-Facing Requirements

### 6.1 Customer accounts
Customers should be able to:
- Register and log in.
- Use guest checkout.
- Manage personal information and delivery addresses.
- View order history and order details.

Authentication methods, verification, and password recovery requirements are not yet specified.

### 6.2 Product discovery
Customers should be able to:
- Browse categories and subcategories.
- Search products.
- Filter by price, flavor, occasion, and product type.
- Sort by popularity, price, and newest arrivals.
- View product descriptions and photographs.
- Discover featured, best-selling, seasonal, and festive collections.
- View related products and recently viewed products.

The final filter options depend on the product data maintained by the business.

### 6.3 Cake customization
For products configured as customizable, customers should be able to:
- Select cake size and weight.
- Choose flavor.
- Select filling and frosting.
- Choose colors and design preferences.
- Add a personalized message and special instructions.
- Upload reference images.
- View estimated pricing when pricing rules are configured.
- Submit complex designs for a custom quotation.

The interface must distinguish an indicative estimate from a confirmed quotation. A custom request should not be treated as an accepted order until the required review and customer approval steps are complete.

### 6.4 Custom cake quotation workflow
1. Customer opens the custom cake enquiry feature.
2. Customer enters requirements, preferences, date, and instructions.
3. Customer uploads reference images if needed.
4. Customer submits the request.
5. Admin or authorized staff reviews it.
6. Bakery provides a custom quotation.
7. Customer approves or declines the quotation.
8. If approved, customer proceeds through the configured order and payment process.
9. The request and resulting order remain traceable in the admin area.

Quotation expiry, revision limits, deposits, and the exact conversion from quotation to order are undecided.

### 6.5 Cart and checkout
Customers should be able to:
- Add products to cart, update quantities, and remove items.
- Apply discount coupons.
- Review itemized order pricing.
- Choose delivery or pickup.
- Select a preferred delivery or pickup date and available time slot.
- Add delivery instructions.
- Enter recipient and gift details where relevant.
- Complete checkout as a registered customer or guest.

Checkout should clearly show product prices, customization charges, delivery fees, discounts, and final payable amount before confirmation.

### 6.6 Payments
Preferred methods:
- UPI, including Google Pay, PhonePe, and Paytm where supported.
- Debit and credit cards.
- Net banking.
- Supported digital wallets.
- Cash on delivery, if enabled by the administrator.
- Cash or digital payment on pickup, if enabled.

The website should integrate an Indian payment gateway such as **Razorpay or another suitable provider**. The provider is not selected. Successful online payment confirmation should automatically update payment status. Payment status must be distinct from fulfilment/order status.

Cash-based methods are configurable and should not be assumed to be enabled by default.

### 6.7 Customer order management
Customers should be able to:
- Receive order confirmation.
- View order status and updates.
- Track the order through statuses provided by the business.
- View previous orders.
- Request cancellation or modification subject to published policies.
- Receive delivery and pickup notifications.

Exact status names, tracking method, and cancellation cut-off rules remain to be defined.

### 6.8 Customer communication
The platform should support:
- Direct WhatsApp contact.
- WhatsApp assistance for order-related questions and custom enquiries.
- Email notifications.
- Order confirmation messages.
- Delivery and pickup notifications.
- Order updates.

A WhatsApp contact link is distinct from automated WhatsApp messaging. Automated messages depend on a suitable integration and provider support.

### 6.9 Additional customer features
- Wishlist and favorites.
- Product ratings and reviews.
- Related product recommendations.
- Recently viewed products.
- Gift messages.
- Special occasion reminders.
- Discount coupons and promotional offers.
- Repeat-customer rewards and referral offers, subject to final rules.

## 7. Admin Dashboard Requirements

The administrator should have secure access to a comprehensive dashboard to manage the online bakery business.

### 7.1 Dashboard and reports
Display:
- Total sales and revenue.
- Total orders.
- Pending, completed, and cancelled orders.
- Daily, weekly, and monthly sales reports.
- Best-selling products.

Report definitions, date filters, tax treatment, and revenue calculations must be agreed before implementation.

### 7.2 Product management
Admin should be able to:
- Add, edit, and delete products.
- Manage categories and subcategories.
- Upload multiple product images.
- Update descriptions and prices.
- Configure cake sizes and weights.
- Configure flavors, fillings, frosting, and customization options.
- Enable or disable products.
- Manage stock and product availability.

The inventory model for made-to-order cakes versus ready-made treats needs further definition.

### 7.3 Order management
Admin should be able to:
- View all customer orders.
- Accept or reject orders.
- Update order status.
- Review customized cake requests.
- View uploaded reference images.
- Add internal order notes.
- Manage delivery and pickup schedules.
- Handle cancellations and refunds according to approved policies.
- Review quotation requests and issue custom quotations.

Important order and quotation changes should be traceable.

### 7.4 Pricing and promotions
Admin should be able to:
- Set product prices.
- Configure additional customization charges.
- Set delivery fees.
- Configure free delivery for eligible orders.
- Manage discounts and promotional offers.
- Create and manage coupon codes.

Coupon eligibility, stacking, minimum order values, and validity rules remain undecided.

### 7.5 Customer management
Admin should be able to:
- View customer profiles and order history.
- Manage customer contact details where permitted.
- View customer reviews and feedback.

Personal information access should be limited to authorized roles and legitimate business needs.

### 7.6 Website content management
Admin should be able to manage:
- Homepage banners.
- About Us information.
- Promotional sections.
- Contact details.
- FAQs and policies.
- Gallery images.
- Featured and seasonal collections.

### 7.7 Payments and reports
Admin should be able to:
- View payment transactions and status.
- Track pending payments.
- Manage refunds through the supported payment workflow.
- Generate sales reports.
- Export order and sales data.

Actual refund capabilities depend on the selected payment provider.

### 7.8 Notifications
Admin should be able to configure available order notifications, customer updates, and email/WhatsApp notification settings. Channels and automation depend on provider selection.

### 7.9 Business settings
Admin should be able to configure:
- Business hours.
- Delivery areas.
- Pickup location(s).
- Minimum order values.
- Order preparation time.
- Holidays and unavailable dates.
- Advance booking requirements.
- Daily order capacity.

## 8. Staff Management and Roles

The business requires multiple staff roles with role-based access, rather than unrestricted administrator access for every employee.

| Role | Initial responsibility area |
|---|---|
| Administrator | Overall website and business management |
| Manager | Operational oversight; exact permissions to be defined |
| Order handler | Order processing and customer/order coordination |
| Delivery staff | Delivery-related tasks and status updates |

The system should support separate staff accounts, role-based permissions, restricted access to sensitive information, and account management by an authorized administrator.

The exact permission matrix, staff invitation/deactivation process, and access to customer contact details must be specified before implementation.

## 9. Delivery, Pickup, Scheduling, and Capacity

### 9.1 Initial fulfilment model
- Home delivery within selected Udupi areas.
- Customer pickup from the bakery.
- Scheduled delivery for customized cakes.
- Delivery time-slot selection where available.
- Delivery charges based on location or distance.
- Configurable free delivery for eligible orders.
- Manual delivery assignment to staff.

### 9.2 Scheduling controls
For customized cakes, customers must select a delivery or pickup date in advance. Admin should be able to configure:
- Delivery and pickup service areas.
- Minimum preparation lead times.
- Advance booking periods.
- Available delivery or pickup slots.
- Daily order capacity.
- Holidays and unavailable dates.
- Business hours.
- Product availability.

### 9.3 Capacity management
The website should prevent orders beyond configured daily capacity. Availability should reflect the relevant preparation date and order type, not merely whether a product is visible in the catalogue.

The business must decide how capacity is measured: order count, preparation workload, product quantity, or a combination.

### 9.4 Future expansion
The platform should allow additional delivery locations to be configured as the business expands. It should not imply that every product can be shipped nationwide; product-specific delivery eligibility may be required.

## 10. GST, Invoices, and Business Policies

### 10.1 Current status
**GST and invoice requirements: Not decided.**

No GST registration status, tax rate, invoice format, or tax treatment has been supplied. These must not be assumed.

### 10.2 Decisions required
Confirm:
- Whether the business is GST-registered.
- Whether GST invoices are required.
- Applicable tax treatment for products, as confirmed by the business's tax adviser.
- Whether invoice numbering and downloadable PDF invoices are required.
- Whether customer GST details need to be collected for eligible business purchases.
- How discounts, delivery charges, refunds, and credit notes should be represented.

Tax rules should be configured from verified business/accounting requirements, not guessed or hard-coded.

### 10.3 Policies to publish
- Cancellation policy.
- Refund policy.
- Custom cake ordering policy.
- Delivery policy.
- Privacy policy.
- Terms and conditions.

Policies should explain advance notice, design approval, modification limits, payment requirements, delivery/pickup arrangements, and cancellation/refund handling. Final wording requires business approval.

## 11. Special and Differentiating Features

### 11.1 Custom Cake Builder
A guided experience should let customers choose supported size, flavor, frosting, colors, and design preferences; add messages and instructions; upload reference images; and view an estimated price when pricing rules exist. An advanced visual preview is a future enhancement, not a confirmed initial requirement.

### 11.2 Custom Cake Quotation System
Complex designs should be submitted for review and a custom quotation. Customers should be able to approve the quotation and proceed to payment through the configured workflow.

### 11.3 Cake Order Scheduling
Customers should choose suitable delivery or pickup dates and available time slots. The system should enforce advance booking periods, daily capacity limits, holidays, and unavailable dates.

### 11.4 Premium Product Gallery
Present high-quality cake photography through product galleries, occasion-based collections, featured and best-selling products, seasonal and festive collections, and bakery/brand gallery content.

### 11.5 Gift Ordering
Support gift messages, gift packaging options, and sending desserts directly to recipients, subject to service-area and fulfilment rules.

### 11.6 Promotions and Loyalty
Discount coupons and seasonal offers are desired. Repeat-customer rewards and referral offers are also desired, but detailed rules and first-release priority remain undecided.

### 11.7 Smart Product Availability
Show available and unavailable products, display advance-booking requirements, reflect configured daily baking capacity, and prevent orders beyond permitted capacity.

### 11.8 Premium Brand Experience
Include an elegant homepage, smooth animations and transitions, Instagram integration, customer testimonials, brand story, and bakery gallery. Specific animation patterns and the Instagram integration method will be decided during design and technical planning.

## 12. Visual Design Direction

The selected direction is **soft blush, ivory, and premium patisserie**, inspired by the supplied website reference. The reference is a source of visual inspiration, not a design to copy literally.

Design principles:
- Soft, warm, elegant visual presentation.
- Premium bakery and patisserie atmosphere.
- Product photography as the main visual focus.
- Clear product names, descriptions, prices, and calls to action.
- Refined typography and generous whitespace.
- Consistent brand color usage.
- Attractive but restrained animations.
- Clear navigation and an easy mobile shopping journey.
- Accessible text contrast and usable controls.

Detailed design tokens, typography, component styling, responsive layouts, and interaction specifications should be maintained in the separate `DESIGN.md` document. Any design decision not recorded there should be confirmed during design refinement.

## 13. Technical Preferences and Architecture Direction

### 13.1 Preferred stack

| Layer | Preferred technology | Intended responsibility |
|---|---|---|
| Frontend | React | Customer, admin, and staff interfaces |
| Frontend tooling | Vite | Frontend development and build tooling |
| Backend runtime | Node.js | Server-side application runtime |
| API framework | Express | Backend routes and business logic |
| Database/backend services | Supabase | Database and selected backend services |

These are the owner's preferences. Exact versions, hosting provider, deployment topology, storage configuration, and production environment are not yet selected.

### 13.2 Architectural expectations
- Separate customer-facing and administrative access.
- Validate orders, prices, permissions, and payment state on the server.
- Do not rely on frontend-only checks for sensitive business rules.
- Configure Supabase access securely.
- Store product media and uploaded cake reference images with appropriate access controls.
- Verify payment gateway events before treating payment as confirmed.
- Keep order, payment, quotation, and fulfilment statuses distinct.
- Allow future growth in products, staff, service areas, and order volume.

### 13.3 Integrations still open
- Payment gateway: Razorpay or another suitable provider.
- Email delivery provider.
- WhatsApp provider and automation level.
- Image/file storage configuration.
- Maps, distance calculation, or delivery-area validation method, if required.
- Analytics provider.
- Hosting and deployment provider.
- Backup, monitoring, and operational alerting arrangements.

## 14. Non-Functional Requirements

### 14.1 Responsive design and usability
- Responsive on phones, tablets, laptops, and desktops.
- Mobile-first shopping experience.
- Simple navigation and clear category structure.
- Clear pricing and customization charges.
- Transparent delivery and pickup information.
- Easy customization and checkout.
- Consistent customer, admin, and staff experiences.

### 14.2 Security and privacy
- Secure authentication.
- Role-based access control.
- Protected customer information.
- Secure payment gateway integration.
- Server-side input validation.
- Protection against common web vulnerabilities.
- Appropriate access controls for uploaded files.
- Restricted access to administrative and staff functions.

Payment card data should be handled through the selected provider's supported secure flow rather than stored directly by the website unless a separately reviewed compliant architecture requires otherwise.

### 14.3 Performance
- Fast page loading.
- Optimized product images.
- Efficient database queries.
- Search-engine-friendly URLs.
- Good Core Web Vitals.
- Responsive mobile interactions.

Performance targets should be measured and agreed during implementation and testing.

### 14.4 SEO and marketing
- Search-engine optimization.
- Product metadata.
- Search-engine-friendly product and category URLs.
- Social media sharing.
- Instagram integration.
- Google Analytics or an equivalent analytics solution.
- Promotional landing pages.

Analytics consent, privacy notices, and data handling should be considered before enabling tracking.

### 14.5 Scalability and maintainability
Support future:
- Product categories.
- Delivery locations.
- Staff accounts and roles.
- Increased order volumes.
- Mobile application integration.

## 15. Future Enhancements

The following are future or phased capabilities; inclusion in the first release is not confirmed:
- Customer loyalty program.
- Advanced cake customization preview.
- Automated WhatsApp notifications.
- Inventory and ingredient management.
- Advanced business analytics.
- Multi-location bakery management.
- Wider delivery coverage.
- Future mobile application integration.

Referral offers and rewards are desired, but their detailed rules and release priority remain undecided.

## 16. Initial Scope and Proposed Phasing

The owner wants a reliable, professional, scalable website, with advanced features introduced in phases depending on budget. The following is a **proposed planning structure**, not an approved release schedule.

### Phase 1 — Core commerce foundation
Potential focus:
- Responsive brand website and homepage.
- Product catalogue, categories, search, and product details.
- Customer accounts and guest checkout.
- Cart and checkout.
- Basic order creation and customer order history.
- Admin authentication and essential product/order management.
- Initial Udupi delivery and pickup configuration.
- Essential order notifications.
- Payment gateway integration after provider selection.
- Security, SEO, and performance foundations.

### Phase 2 — Bakery-specific ordering operations
Potential focus:
- Configurable cake customization.
- Custom cake enquiry and quotation workflow.
- Advance booking and time-slot selection.
- Daily baking-capacity controls.
- Delivery assignment and expanded staff workflows.
- More detailed reports and business settings.

### Phase 3 — Engagement and business growth
Potential focus:
- Reviews and richer customer engagement.
- Loyalty and referral features.
- Occasion reminders.
- Advanced promotions.
- Automated WhatsApp notifications.
- Advanced analytics and marketing improvements.

### Phase 4 — Expansion
Potential focus:
- Additional delivery regions.
- Multi-location bakery management.
- Inventory and ingredient management.
- Advanced cake preview.
- Future mobile application integration.

Actual scope and release order must be agreed against budget, timeline, operational readiness, and technical feasibility.

## 17. Important Workflows to Define

### 17.1 Standard product order
Product discovery → product details → cart → delivery/pickup selection → checkout → payment or configured offline payment → order confirmation → preparation → fulfilment → completion.

### 17.2 Customized cake order
Customizable product → option selection → estimated price if available → date selection → cart/checkout → order confirmation → preparation and fulfilment.

The business must decide which customization combinations can be ordered directly and which require approval.

### 17.3 Custom quotation request
Cake enquiry → requirements and reference upload → admin review → quotation → customer approval → order/payment → preparation → fulfilment.

### 17.4 Delivery or pickup
Serviceability check → available date and slot → fee calculation or pickup selection → order placement → staff assignment where applicable → status updates → delivery or collection.

### 17.5 Cancellation and refund
Customer request or admin action → policy and order-state review → approval or rejection → payment refund where applicable → customer notification → recorded status update.

Exact policy and automation rules are pending.

## 18. Open Questions and Decisions Required

The project direction is clear, but the following details remain unresolved. They should be answered before detailed specifications and implementation are finalized.

### 18.1 Business and operations
1. What is the exact pickup address and public contact information?
2. Which Udupi localities will be serviceable at launch?
3. What are the operating days and hours?
4. What is the minimum advance notice for standard cakes, customized cakes, and ready-made products?
5. How many orders can be accepted per day, and how will capacity be measured?
6. What delivery and pickup time slots will be offered?
7. Which products can be delivered beyond the local area?
8. What are the minimum order value and delivery fee rules?
9. What are the cancellation, modification, and refund cut-off rules?
10. Will customized cake orders require an advance deposit or full payment?

### 18.2 Product and customization
11. What sizes and weights will be offered for each cake type?
12. Which flavors, fillings, frostings, colors, and design options will be available?
13. Which options have fixed additional charges, and which require a quotation?
14. What image file types and maximum upload sizes should be accepted?
15. Should customers be able to submit allergen or dietary requirements, and how will the bakery confirm whether these can be accommodated?
16. What stock/availability method will be used for ready-made treats?

### 18.3 Payments, tax, and invoices
17. Which payment gateway will be selected?
18. Will cash on delivery be enabled?
19. Will cash or digital payment on pickup be enabled?
20. Is the business GST-registered, or does it expect to register?
21. What invoice format and tax details are required?
22. Are downloadable invoices and credit notes required?

### 18.4 Staff and administration
23. What exact permissions should managers, order handlers, and delivery staff have?
24. Can staff edit orders, issue quotations, or approve refunds?
25. Who can access customer contact details and uploaded reference images?
26. Is an activity log required for important admin and staff actions?

### 18.5 Integrations and technical delivery
27. Which payment gateway and email provider will be used?
28. Is WhatsApp intended to be a contact link initially, or should automated messages be included?
29. Which hosting and deployment provider will be used?
30. Which analytics solution will be selected?
31. What backup, recovery, and monitoring arrangements are required?
32. What are the target launch date and available development budget?

These are not blockers to documenting the project idea, but answers will be needed to finalize detailed specifications and implementation scope.

## 19. Assumptions and Constraints

- Butter & Bloom is a single-brand store, not a multi-vendor marketplace.
- The initial customer market is individual customers.
- The initial operating area is Udupi, Karnataka, India.
- Local delivery and bakery pickup are the initial fulfilment methods.
- Wider delivery is a future capability subject to product suitability and business arrangements.
- Razorpay is an example, not a finalized payment gateway.
- Cash on delivery and payment on pickup are conditional on administrator configuration.
- GST and invoice requirements are unresolved.
- Budget is unresolved.
- Custom cake estimates are available only where pricing rules are configured.
- Complex custom designs require bakery review and a quotation.
- Automated WhatsApp messaging depends on a suitable integration.
- Advanced preview, loyalty, ingredient inventory, advanced analytics, and multi-location operations are phased/future capabilities unless prioritized separately.
- No hosting provider, deployment provider, or software version has been selected.

## 20. Initial Project Acceptance Checklist

- [x] Brand name and single-brand store model recorded.
- [x] Product offering and category hierarchy recorded.
- [x] Target customer group recorded.
- [x] Initial operating location and future expansion direction recorded.
- [x] Visual design direction recorded.
- [x] Direct-to-customer business model recorded.
- [x] Customer-facing feature requirements recorded.
- [x] Admin dashboard requirements recorded.
- [x] Staff role categories recorded.
- [x] Payment preferences recorded, with provider decision pending.
- [x] Delivery and pickup model recorded.
- [x] Custom cake and quotation workflows recorded.
- [x] Technical preferences recorded.
- [x] Security, performance, SEO, and scalability expectations recorded.
- [x] Future enhancements separated from initial core scope.
- [ ] GST and invoice requirements confirmed.
- [ ] Business policies approved.
- [ ] Service areas, time slots, lead times, and capacity rules finalized.
- [ ] Payment gateway and integration providers selected.
- [ ] Staff permission matrix finalized.
- [ ] Budget, launch target, and release scope agreed.

## 21. Conclusion

Butter & Bloom is envisioned as a premium bakery e-commerce platform combining attractive product discovery with practical bakery operations. Its central differentiator is support for both straightforward dessert purchases and personalized cake orders through customization, quotation, scheduling, and fulfilment management.

The initial platform should prioritize a polished and responsive shopping experience, reliable order and payment handling, manageable product and business administration, and local Udupi delivery and pickup. The architecture and requirements should leave room for future growth without treating every advanced feature as a launch requirement.

This document captures the owner's current idea and stated preferences. Items marked undecided or pending must be confirmed before they become final implementation requirements.

---
**End of document**
