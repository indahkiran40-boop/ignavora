# IGNAVORA Master Development Plan

Approved product vision: AI Travel Super Platform. V1.0 is an AI travel planner and affiliate platform; V2.0 expands into a super platform; V3.0 targets a global travel ecosystem. Start with referral bookings, not direct payment or OTA operations.

## Brand
IGNAVORA — Intelligent Journeys. Limitless Discoveries.
Premium, modern, intelligent and accessible. Indonesian and English initially; international audience. Palette: Midnight Navy #0B1426, Luxury Gold #D4AF37, Ivory #F8F7F4, Ocean Teal #168A82. Responsive, accessible UI.

## Product priorities
- P0: IGNAVORA AI (itinerary), Flights, Stays, Experiences, Explore, Trips, authentication, admin dashboard, affiliate tracking, legal disclosures.
- P1: conversational assistant, Budget, Maps, PDF export, multilingual and multicurrency improvements.
- P2: Guide (verified visa and travel information), Transport, Connect (eSIM), Plus membership.
- P3: mobile app and broader ecosystem, subject to demand.
One account and one platform. Partner search links are not live inventory; label estimated prices and availability accordingly.

## Architecture
Next.js / React / Tailwind frontend; Node.js / Express API; PostgreSQL; Gemini; JWT authentication; GitHub Actions CI; Render hosting. Modular monolith initially. Cloudflare DNS/CDN, analytics and Sentry are proposed; Redis and R2 only when needed. Keep secrets in environment variables, enforce ownership and roles, rate limits, AI cost caps, signed affiliate redirects, backup and recovery, minimal personal data. Never commit credentials.

## Roadmap
- Month 1: security and dependency audit, integration tests, PostgreSQL and Gemini configuration, staging, monitoring, first deployment after approval.
- Months 2–3: MVP launch, premium responsive homepage, itinerary, login, saved trips, partner referrals, admin and privacy/terms/disclosure.
- Months 3–6: partner onboarding, conversion analytics, destination SEO and guides.
- Months 4–8: conversational AI, maps, budget, PDF, languages and currencies.
- Months 6–12: international expansion, Plus, eSIM, transport, PWA/mobile if validated.
Timelines are indicative, not commitments.

## Monetization
Start with approved affiliate programs for hotels, flights and activities. Candidates: Agoda, Booking.com, Trip.com, Klook, GetYourGuide, Viator, Travelpayouts; later Airalo and Discover Cars. Verify partner terms, credentials and permitted link templates. Track clicks separately from confirmed commissions. Future revenue mix hypothesis: affiliate 55%, membership 20%, sponsored placements 10%, other referrals 10%, B2B 5%. Disclose sponsorships. Free tier and proposed Plus USD 9.99/month subject to cost and willingness-to-pay validation.

## Growth and metrics
Organic SEO, destination guides, social content and creator partnerships first. Targets at months 3/6/12 respectively: monthly visitors 1k/10k/50k; accounts 100/1k/5k; monthly itineraries 200/2k/10k; quality destinations 20/75/200; active partners 3/5/8; monthly revenue USD 50/500/3000. These are hypotheses, not forecasts. Measure AI cost per itinerary, conversion, reliability and confirmed net revenue. Illustrative monthly budget USD 41.25 (hosting 15, database 10, AI 15, annual domain 15); verify actual prices and backup needs.

## Release gates
1. Review dependency advisories and security findings.
2. Backend tests, frontend lint/build and integration smoke tests pass.
3. Verify real PostgreSQL, Gemini and approved affiliate configuration in staging.
4. Verify registration/login, itinerary ownership, guest flow, redirect safety, admin authorization and mobile accessibility.
5. Review privacy, terms, disclosures, backups and rollback.
6. Owner approval before merge or deployment.
Work on ignavora/production-readiness; no merge or deploy before verification. Owner controls accounts, credentials, billing and partner approvals.
