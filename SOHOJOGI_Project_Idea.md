# SOHOJOGI (সহযোগী)

A Bangladeshi fintech platform that converts informal store credit (“Baki”) into a portable, verifiable credit score, enabling users to access credit across merchants and qualify for micro-loans from banks and MFIs. It digitizes paper ledgers, facilitates secure payments, and provides real-time communication between users, shops, and banks.

## 1. Problem Summary

- Informal credit (“Baki”) is widespread, but trust is local and non-portable.
- Users with perfect repayment at Shop A are unknown at Shop B; they cannot prove creditworthiness elsewhere.
- Paper “khata” ledgers are prone to loss, errors, and have no analytics.
- Banks lack data to serve unbanked populations, reducing loan accessibility.

Outcome: Trust does not travel; unbanked users remain excluded from formal finance.

## 2. Solution Summary

SOHOJOGI transforms informal repayment behavior into a digital, portable credit profile:

- Digitizes shop-user credit transactions (credit issued, payments made).
- Generates a dynamic credit score (300–850) from behavior-based features.
- Offers instant user verification for shops within the network.
- Integrates secure online payments (e.g., SSL Commerz).
- Enables chat for disputes, coordination, and support.
- Provides alternative credit reports to banks/MFIs for micro-lending decisions.

Tagline: “বিশ্বাসে মিলায় বিশ্বাস” / “Your trust, our promise”
or
“আপনার বিপদে আপনার পাশে” / " Your companion in trust. "

## 3. Stakeholders

- Users (Customers): Build credit score, pay dues, access loans.
- Shops (Merchants): Issue credit, verify customers, collect payments, reduce bad debt.
- Banks/MFIs (Lenders): Access alternative credit reports, evaluate micro-loans.
- Admin (Platform): Approvals, compliance, fraud review, system configuration.

## 4. Core Objectives

- Make trust portable beyond neighborhoods.
- Provide a fair, transparent, behavior-based credit score.
- Reduce merchant risk through instant verification and digital records.
- Expand access to formal credit for unbanked users.
- Maintain security, auditability, and compliance.

## 5. Key Features

- Digital Khata: Replace paper ledgers with structured transactions.
- Credit Score: 300–850 score with component breakdown.
- Verification: Shops can instantly check a user’s score and recommendation.
- Payments: Hosted payment gateway integration; IPN verification workflow.
- Chat: Real-time messaging (User↔Shop, User↔Support).
- Loans: Marketplace for bank micro-loans; EMI tracking.
- Notifications: In-app and email alerts.
- Fraud Flags: Rule-based anomaly detection.
- Admin: Approvals, user/shop management, analytics, audit logs.

## 6. Credit Score Model (Rule-based)

Score range: 300–850; initial baseline (e.g., 400).

Components (weights):

- Payment History (40%): On-time rate, late payments, current overdue.
- Credit Utilization (25%): Current due vs credit limit across shops.
- Credit Age (20%): Time since first transaction/activity.
- Merchant Diversity (10%): Number of distinct shops transacted.
- Transaction Frequency (5%): Recent activity.

Score updates on every relevant transaction or payment confirmation.

## 7. High-Level Architecture

- Frontend: Next.js (App Router), Zustand for state; Socket.io client for real-time; Tailwind CSS.
- Backend: Node.js + Express; REST APIs; Socket.io server for chat/notifications.
- Database: PostgreSQL with normalized tables, views, functions, triggers.
- Payment Gateway: SSL Commerz (sandbox/live) for secure hosted page payments.
- Email: Nodemailer (e.g., Gmail SMTP) for notifications.

Key flows:

- Transaction creation → dual confirmation → score recalculation.
- Payment initiation → redirect → IPN verification → ledger update → score update.
- Chat events → authentication (JWT) → room join/send/read receipts.

## 8. Data Model (Conceptual)

Core tables:

- users (id, role, contact, status)
- shops (id, owner_id, category, verification, metrics)
- transactions (id, user_id, shop_id, type: credit/payment, status, due_date, paid_date, dispute fields)
- payments (id, user_id, shop_id, amount, gateway fields, status, verified_at, IPN data)
- credit_scores (user_id unique, score, tier, component scores, limits, outstanding, stats, timestamps)
- score_history (user_id, score changes, reason, component snapshot)
- user_shop_credits (user↔shop junction; limits, current due, stats, status)
- banks, loan_schemes, loans, loan_repayments (for lending workflows)
- conversations, messages (chat system)
- notifications (in-app notifications)
- fraud_flags (entity reference, type, severity, status)
- audit_logs (user actions, entity changes, metadata)

Indexes and views for dashboards and performance.

## 9. Primary User Journeys

- Shop issues credit:
  - Shop creates “credit” transaction → user confirms/disputes → score recalculates.
- User pays dues online:
  - Initiate payment → gateway redirect → IPN → verification → mark “paid” → score updates.
- Shop verifies stranger:
  - Search by phone → see credit score, tier, recommendation → decide on credit issuance.
- User applies for loan:
  - Browse schemes → apply → bank reviews CreditTrust report → approve/reject → EMI tracking.
- Dispute resolution:
  - User disputes incorrect transaction → chat with shop → cancel/correct transaction → confirm.

## 10. Security & Compliance

- JWT authentication; RBAC (user, shop_owner, bank_agent, admin).
- Helmet, CORS, input validation, rate limiting, audit logs.
- Parameterized queries; least privilege access; IPN verification for payments.
- Sensitive data protection; environment secrets (.env).
- Accessibility (WCAG AA), safe UI defaults.

## 11. Payment Integration (Hosted Gateway)

- Initiation: Create payment record (status: initiated) → call gateway → receive GatewayPageURL → redirect.
- IPN Handler: Verify via validation API → mark payment completed/failed → update related transactions/user_shop_credits → recalc score → notify stakeholders.
- Success/Fail/Cancel endpoints: Redirect to frontend pages.

## 12. Real-time Chat

- Socket.io server: authentication via JWT; rooms for user_{id}, shop_{id}, conversation_{id}.
- Events: join, send_message, typing_start/stop, mark_read, notification.
- Persistence: messages table; conversations with unread counts and last_message_at.

## 13. Branding & UX Principles

Name: SOHOJOGI (সহযোগী) — “Companion/Helper”

Tone: Trustworthy, warm, approachable, professional, culturally grounded.

Tagline:

- Bengali: “বিশ্বাসে মিলায় বিশ্বাস” or "আপনার বিপদে আপনার পাশে"
- English: “Your trust, our promise” or " Your companion in trust. "

## 14. Non-Goals (v1)

- Not a P2P lending app.
- No blockchain/crypto in MVP.
- No complex ML scoring in v1 (rule-based initially).
- No physical KYC integrations in v1 (future: NID/eKYC).

## 15. Success Metrics

- % increase in verified cross-merchant credit access.
- Reduction in shop bad-debt incidents.
- On-time payment rate change after platform adoption.
- Loan approvals facilitated via alternative data.
- User growth and active usage (transactions/month).
- Payment success rate via gateway integrations.

## 16. Future Scope

- ML-based scoring and fraud detection models.
- NID/eKYC integrations for identity verification.
- Mobile apps (React Native), offline-first features.
- Geo-aware shop discovery; territory and zone management.
- SMS/WhatsApp notifications; automated reminders.
- Bank APIs for direct disbursement and auto EMI collection.
- Multi-language (Bengali-first), accessibility enhancements.

## 17. Implementation Constraints & Assumptions

- Bangladesh-focused payments (SSL Commerz), local compliance.
- Hosted payment page (redirect flow) to avoid handling card data directly.
- Rule-based scoring to start; transparent and explainable.
- Real-time features rely on Socket.io; fallback REST endpoints available.
- PostgreSQL used for ACID compliance, triggers for audit/time updates.

## 18. Deliverables (Conceptual)

- Frontend UX: Next.js app with portals for users, shops, banks, and admin.
- Backend API: Express-based services for auth, transactions, payments, credit scoring, chat.
- Database schema: Tables, indexes, views, functions, triggers for scoring and metrics.
- Documentation: API contracts, ERD, flows, deployment guides, security checklist.

## 19. Short Pitch

SOHOJOGI turns everyday honesty into portable trust. By digitizing informal credit and scoring repayment behavior, it unlocks access to credit across merchants and opens doors to micro-finance—helping millions move from “Baki” to bankable.
