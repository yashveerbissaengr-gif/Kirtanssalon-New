# The Kirtan's Salon - Product Requirements Document

## Original Problem Statement
Build a dual-site enterprise solution for "The Kirtan's Salon" (+91 8830002443 | Nagpur).
- Consumer Showcase: Premium landing page matching REVIVAL salon + BeautyPlus reference images
- Booking Engine: Gender-based token system with multi-select services, barber selection, payment
- Admin Dashboard: Owner CRM with analytics, barber stats, leaderboard, token queue management
- Feedback System: Client review submission at /feedback

## Business Details
- **Name:** The Kirtan's Salon
- **Phone:** +91 8830002443
- **Address:** Shop no 2, Netaji Nagar, Jay Hind Sq., Nagpur, MH 440035
- **Hours:** 10:00 - 21:00 Daily

## Tech Stack
- **Frontend:** React + Tailwind CSS + Shadcn/UI
- **Backend:** FastAPI (Python)
- **Database:** MongoDB
- **Auth:** JWT + bcrypt, phone-based login
- **SMS:** Fast2SMS (key not yet provided — MOCKED)
- **Payment:** Fake/simulated (Razorpay/Cashfree planned)

## Design (REVIVAL + BeautyPlus Aesthetic)
- **Primary:** #008F53 (Forest Green)
- **Secondary:** #F9F5EF (Silk Cream)
- **Accent:** #2D3436 (Deep Charcoal)
- **Fonts:** Playfair Display (headings), DM Sans (body)
- **Style:** REVIVAL-style hero, vertical pill cards, decorative sparkles, dark services section, glassmorphism nav, bento grid dashboards
- **Reference Images:** BeautyPlus (pill components, bubble bar) + REVIVAL Salon (section layout, typography)

## Token Logic
- Men's services: `services_count * 20`
- Women's services: `services_count * 25`
- Token generated after payment_status == 'paid'
- K-series token format (e.g., KA123)

## What's Implemented
- [x] REVIVAL-style hero with large "KIRTAN'S" serif text, sparkle decorations
- [x] Vertical pill cards (MEN'S GROOMING, WOMEN'S BEAUTY) from BeautyPlus reference
- [x] Bubble bar + pill labels from BeautyPlus reference
- [x] Green intro block + stylist photo section (REVIVAL layout)
- [x] Dark textured SERVICES section with 3-col grid + gender toggle
- [x] TEAM section with hover overlays showing ratings, expertise, "Book this Stylist" CTA
- [x] Reviews / Social Proof section
- [x] Contact section with address, phone, hours
- [x] Phone-based auth (signup/login, email optional)
- [x] Gender-based service menu
- [x] Multi-step booking flow (6 steps)
- [x] Token system with K-series numbers
- [x] Fake payment gateway
- [x] Customer dashboard (tokens, profile)
- [x] Admin dashboard (login gate, KPIs, token queue, analytics, barber stats, leaderboard, CRM, reviews)
- [x] Feedback system at /feedback with barber rating updates

## Testing Status
- Iteration 1: Backend 29/29 (100%), Frontend 100%
- Iteration 2: Backend 29/29 (100%), Frontend 100% — UI redesign verified

## Pending / Future Tasks
- [ ] P1: Real payment gateway (Razorpay/Cashfree)
- [ ] P1: Fast2SMS integration (user to provide API key)
- [ ] P1: TV Mode for token queue display in salon
- [ ] P2: Barber's simplified mobile portal
- [ ] P2: Amazon-style upsell modal during checkout
- [ ] P2: Service heatmap visualization
- [ ] P2: Revenue charts (daily/weekly/monthly)
- [ ] P3: Password reset flow
- [ ] P3: Push notifications
