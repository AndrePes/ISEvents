# ISEvents

![Status](https://img.shields.io/badge/status-in%20development-orange)
![Frontend](https://img.shields.io/badge/frontend-React%20%2B%20TypeScript-blue)
![Build](https://img.shields.io/badge/build-Vite-646CFF)
![Cloud](https://img.shields.io/badge/cloud-Microsoft%20Azure-0078D4)
![Database](https://img.shields.io/badge/database-Supabase%20PostgreSQL-3ECF8E)
![License](https://img.shields.io/badge/license-TBD-lightgrey)

**ISEvents** is a regional marketplace platform for event equipment and services. It connects private customers and businesses with local providers through one centralized system.

Instead of contacting multiple providers individually, customers can submit a single request describing the equipment or services they need. ISEvents can then route this request to suitable regional providers, allowing them to respond with availability and offers.

The platform initially focuses on the **Isenbüttel and Gifhorn region in Germany**, while the technical architecture is designed with future regional expansion and scalability in mind.

---

## ✨ Features

ISEvents is designed to provide a simple and centralized workflow for both customers and event service providers.

Current and planned features include:

- Centralized requests for event equipment and services
- Distribution of customer requests to multiple suitable providers
- Provider-specific request and booking management
- Status tracking for booking requests
- Email communication with providers
- Regional provider marketplace
- Customer and provider authentication
- Provider availability and calendar integration
- iCal / calendar subscription support
- AI-powered conversational booking assistant
- Intelligent matching between customer requests and providers
- Scalable cloud-based backend architecture

Example customer request:

> "I need a popcorn machine for my birthday party on September 1, 2026."

In the future, requests like this can be processed through an integrated AI assistant that extracts relevant information such as the requested equipment, event date, location, and additional requirements.

---

## 🛠 Tech Stack

### Frontend

- **TypeScript**
- **React**
- **Vite**
- **Azure Static Web Apps**

### Backend

- **Azure Functions**
- TypeScript-based serverless APIs
- Central business logic and request processing

### Database & Data Services

- **Supabase Cloud**
- **PostgreSQL**
- Supabase Auth
- Supabase Storage
- Row Level Security (RLS)
- Supabase Realtime where required

### Provider email confirmation

In Supabase **Authentication → URL Configuration**, set **Site URL** to the public HTTPS login URL and add that exact URL to **Redirect URLs**. Update both settings when the public domain changes.

Provider signup passes `/login` on the current origin as `emailRedirectTo`. Supabase uses **Site URL** when the requested destination is missing or disallowed. The login page sends providers with an active session to `/profile`.

Deploy [the email logo](public/images/isevents_logo.png) with the frontend. The template resolves the logo and footer links from the site root using the configured Site URL ending in `/login`. In Supabase, enable **Confirm email** and open [Email Templates](https://supabase.com/dashboard/project/_/auth/templates) → **Confirm sign up**. Set the subject to `Bitte bestätigen Sie Ihre E-Mail-Adresse für ISEvents` and paste the full [HTML template](supabase/templates/confirm-sign-up.html) into the source editor. Save and test with a new provider account.

### Communication

- **[Bird Email API](https://bird.com/docs/api/reference/create-email-message)** sends booking notifications to providers and confirmations to customers.

Configure the following server-side Azure Function application settings (locally: `Values` in `api/local.settings.json`):

- `BIRD_API_KEY`: Bird workspace API key with permission to send email. The worker selects the regional endpoint from the key prefix (`bk_eu1_` or `bk_us1_`).
- `EMAIL_SENDER`: sender address on a domain verified in that Bird workspace (`SENDER_ADDRESS` is also supported).

The worker marks a request `Completed` when Bird accepts every message (HTTP `202`). This status records submission, not final delivery. Queue retries reuse the same idempotency key per message within Bird’s deduplication window (three hours by default).

### Provider inbox

Before deploying the API and frontend, apply [`202612210001_provider_requests.sql`](supabase/migrations/202612210001_provider_requests.sql) to the Supabase database. It adds `ProviderRequests` and a row-level security policy: signed-in providers can read their own inbox, but only the backend can write decisions. The migration does not reconstruct historical requests: the previous flow did not store their contacts or selected items in the database.

For new requests, `POST /api/sendMail` uses catalog offer IDs (`items: [{ "id": "…" }]`) to resolve provider accounts and mail addresses. The worker creates one inbox entry per booking and provider. In the provider profile, accepting confirms availability by email; declining only records the decision. If Bird cannot confirm submission, the provider can use **Versand wiederholen** on the same row. The booking’s mail-processing status is separate from each provider’s decision.

### Provider subscriptions

Apply [the subscription migration](supabase/migrations/202612220001_provider_subscriptions.sql) once before deploying the frontend. It adds the public, read-only plan list and assigns `starter` to new and existing providers. In the Supabase Table Editor, edit `SubscriptionPlans.monthly_price` and `yearly_price` in EUR. Leave `yearly_price` empty to omit the annual rate. Set `max_offers` to the number of visible catalog entries allowed per provider or leave it empty for unlimited entries.

Administrators can change `Provider.subscription_plan_id` to `starter`, `plus` or `pro`. The app links to email for change requests. Billing is handled outside the app. A lower limit keeps existing listings visible and editable. PostgreSQL blocks further publications until capacity is available. Hidden listings do not count.

Run `psql -X -f supabase/tests/provider_subscriptions.psql` against an empty, disposable PostgreSQL cluster to test the migration. The test creates mock Supabase roles and fixture tables.

### Catalog photos

Apply [the catalog photo migration](supabase/migrations/20261223070117_catalog_images.sql) after the subscription migration and before deploying the frontend. It configures the public Supabase bucket `catalog-images`, photo metadata, access policies and `save_catalog_offer`. No additional application keys are required. Set `SubscriptionPlans.max_photos_per_offer` to change the defaults of 1 (Starter), 5 (Plus) and 10 (Pro). A downgrade preserves existing photos and blocks additions above the new limit.

The browser converts JPEG, PNG and WebP files up to 20 MiB into three WebP variants (400, 800 and 1600 px longest side, no upscaling, maximum 2 MiB each). The first photo is the cover. Existing external image URLs work until replaced or removed. Anyone with a file URL can read it even when the offer is hidden. Use this bucket only for public marketing photos.

Uploads reserve a path for one hour. The gallery changes only after all three variants exist for every new photo. Storage cleanup runs separately from database transactions. A failed cleanup or interrupted deletion can leave files behind. Check that the path prefix is absent from `EquipmentServiceImages.storagePath` before removing orphaned variants through the Storage API. Run `psql -X -f supabase/tests/catalog_images.psql` in a fresh disposable PostgreSQL cluster to test access, quotas and gallery changes.

### DevOps & Hosting

- **GitHub**
- **GitHub Actions**
- CI/CD deployment
- **Microsoft Azure**

### AI & Future Services

- Microsoft Azure AI services
- Conversational booking assistant
- Natural-language request processing
- AI-assisted provider and equipment matching

---

## 🏗 Architecture Overview

The architecture follows a cloud-native approach with a clear separation between frontend, backend business logic, and persistence.

```text
                        ┌──────────────────────┐
                        │      Customer        │
                        │   Web / AI Chatbot   │
                        └──────────┬───────────┘
                                   │
                                   ▼
                    ┌──────────────────────────┐
                    │   React + TypeScript     │
                    │          Vite            │
                    └──────────┬───────────────┘
                               │
                               ▼
                    ┌──────────────────────────┐
                    │ Azure Static Web Apps    │
                    └──────────┬───────────────┘
                               │
                               │ HTTPS / REST API
                               ▼
                     ┌─────────────────────────┐
                     │    Azure Functions      │
                     │                         │
                     │  API & Business Logic   │
                     └───────┬────────┬────────┘
                             │        │
                   ┌─────────┘        └──────────┐
                   │                             │
                   ▼                             ▼
        ┌──────────────────────┐      ┌────────────────────────┐
        │      Supabase        │      │ Bird                   │
        │                      │      │                        │
        │ PostgreSQL           │      │                        │
        │ Auth                 │      │ Email                  │
        │ Storage              │      └────────────────────────┘
        │ RLS / Realtime       │
        └──────────────────────┘
```

Azure Functions act as the central API and business-logic layer. The frontend does not need to contain sensitive business processes or credentials and communicates with backend services through defined APIs.

Supabase provides the central PostgreSQL database and supporting data services. Microsoft Azure handles application hosting and backend processing; Bird handles email delivery.

---

## 🔄 Example Request Flow

A simplified booking request can follow this workflow:

```text
Customer
   │
   │ Creates request
   ▼
ISEvents Frontend
   │
   ▼
Azure Function API
   │
   ├── Validate request
   ├── Store booking request
   ├── Find suitable providers
   ├── Create provider requests
   └── Send notifications
          │
          ▼
      Bird Email API
          │
          ▼
   Providers and customer
```

The booking request itself is stored in Supabase and can move through different lifecycle states, for example:

```text
New
 │
 ▼
Open
 │
 ▼
AwaitResponse
 │
 ▼
Completed
```

This approach keeps request processing asynchronous and allows additional workflows such as provider responses, reminders, availability checks, or notifications to be added later.

---

## 🤖 AI-Powered Booking Assistant

A future core feature of ISEvents is a conversational assistant integrated directly into the customer experience.

Instead of navigating through multiple forms, customers will be able to describe their event requirements using natural language.

For example:

```text
Customer:
"I need a popcorn machine and a small sound system
for a birthday party on September 1, 2026."
```

The assistant can transform this message into structured booking information:

```json
{
  "eventDate": "2026-09-01",
  "equipment": [
    "Popcorn Machine",
    "Sound System"
  ],
  "eventType": "Birthday Party"
}
```

The structured request can then be processed by the existing Azure Functions backend and matched with suitable providers.

---

## 🎯 Project Vision

The long-term goal of ISEvents is to build a digital ecosystem for regional event planning.

Customers should be able to:

- describe what they need,
- discover suitable local providers,
- submit one centralized request,
- receive multiple offers,
- and manage their event requirements from one platform.

Providers should be able to:

- receive qualified regional requests,
- manage availability,
- respond with offers,
- manage bookings,
- and synchronize reservations with their existing calendars.

By combining a regional marketplace with cloud-native technologies and conversational AI, ISEvents aims to make organizing events significantly easier for both customers and local providers.

---

## 🚧 Project Status

ISEvents is currently **under active development**.

The architecture, APIs, database model, booking workflows, provider management, and future AI integration are being developed incrementally.

The current technical direction prioritizes:

- clear separation of concerns,
- scalable cloud infrastructure,
- maintainable TypeScript code,
- secure backend APIs,
- reliable provider communication,
- and an architecture that can evolve as the marketplace grows.
