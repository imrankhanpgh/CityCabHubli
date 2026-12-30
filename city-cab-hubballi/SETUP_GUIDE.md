# City Cab Hubballi — Setup, Admin & Deployment Guide

## What Is Included
- **Responsive Mobile-First Frontend** (React + TypeScript + Tailwind CSS v4)
- **Live Cloud Database & Security** (Firebase Firestore + Google Authentication)
- **Public Pages**:
  - Home page with dynamic hero (Split or Full-Bleed), quick trip search, featured packages, reasons to choose us, guest stories, and direct enquiry banner
  - Travel Packages catalog with keyword search, region filters, budget filter, and sorting
  - Package Detail page with day-by-day itinerary, inclusions/exclusions, INR pricing, booking button, and WhatsApp link
  - Booking / Enquiry form with validation, live INR estimate, database persistence, and confirmation reference
  - About Us, Contact Us (phone, email, WhatsApp, map placeholder), and Footer
- **Login-Protected Admin Panel (`#admin`)**:
  - **Images**: Change the header logo, home hero banner, About page photo, and every route/package image from one centralized screen
  - **Theme & Layout**: Visual color pickers (Primary, Secondary, Accent, Gold, Background, Surface, Text), 4 one-click Indian palettes, font selectors, hero style toggle, and home section reordering/visibility
  - **Brand & Contact**: Agency name, custom logo URL, hero headline/banner photo, phone, WhatsApp digits (`917829667820`), email, address, office hours, and About copy
  - **Packages**: Add, edit, hide, feature, and delete routes, prices (₹), images, inclusions, exclusions, and itineraries
  - **Bookings**: View submitted enquiries, filter by status, add internal owner notes, reply via phone/email/WhatsApp, or delete entries

---

## Logging Into the Admin Panel
1. Scroll to the bottom footer and click **Admin Panel** (or open `#admin` in the URL).
2. Click **Sign in with Google** using your authorized owner Google account (`imrankhanp@gmail.com`).
3. On first visit, click **Load Sample Packages & Settings** inside the banner to save the 5 sample Indian packages and default theme into Firestore.

> **Security Note:** Firestore security rules (`firestore.rules`) strictly restrict reading/managing customer bookings (names, phones, emails) and editing packages/themes to verified admins only. Before sharing broadly, review `firestore.rules` in your Firebase console and add any extra staff UIDs under the `/admins` collection.

---

## Changing Colors, Fonts & Layout (No Code Edits)
1. Open the **Admin Panel** → **Theme & Layout** tab.
2. Either click a one-click palette (**Classic Saffron**, **Royal Jaipur**, **Emerald Kerala**, **Festive Sindoor**) or pick custom shades with the color pickers.
3. Choose your preferred Heading Font and Body Font.
4. Use the Up/Down arrows and Eye buttons under **Home Section Order & Visibility** to arrange or hide homepage sections.
5. Changes preview live right away — click **Save & Publish Theme** to make them permanent for all visitors.

---

## Replacing Sample Details
- Go to **Admin Panel** → **Brand & Contact** to edit phone (`+91-7829667820`), WhatsApp number (`917829667820`), email (`hello@citycabhubballi.in`), office address, and tagline.
- Go to **Admin Panel** → **Images** to swap the logo, hero banner, About photo, and any route card photo anytime.
- Go to **Admin Panel** → **Packages** to update Hubballi-to-All-India routes, prices in Indian Rupees, or add new destinations.

---

## Local Development & Deployment
1. Install dependencies: `npm install`
2. Start local server: `npm run dev`
3. Build production bundle: `npm run build`
4. Deploy: Publish directly from your host (AI Studio Publish, Firebase Hosting, Vercel, or Netlify serving `dist/`). Because routes use URL hashes (`#packages`, `#admin`), no extra server rewrite rules are required.
5. Deploy updated Firestore rules whenever modified: `firebase deploy --only firestore:rules`

---

## WhatsApp Business Cloud API Setup (Automatic Admin + Requester Messages)

Without these secrets, the site still works using one-tap WhatsApp links. To send **both** the Admin message (`New Cab Enquiry — City Cab Hubli`) and the Requester message (`Enquiry Sent to City Cab Hubli`) automatically in the background:

1. Create a Meta App with the **WhatsApp** product in [Meta for Developers](https://developers.facebook.com/).
2. In **WhatsApp → API Setup**, copy your **Phone Number ID** (`WHATSAPP_PHONE_NUMBER_ID`) and generate a permanent **System User Access Token** (`WHATSAPP_ACCESS_TOKEN`) with the `whatsapp_business_messaging` permission.
3. Add these secrets in AI Studio **Settings → Secrets** (never commit them to code):
   - `WHATSAPP_ACCESS_TOKEN`
   - `WHATSAPP_PHONE_NUMBER_ID`
   - `WHATSAPP_ADMIN_NUMBER` (optional, defaults to `917829667820`)
   - `WHATSAPP_TEMPLATE_NAME` (optional — **recommended for production** so new customers outside Meta's 24-hour chat window still receive the message; create a Utility template with two body variables: `{{1}}` for the heading and `{{2}}` for the enquiry details)
   - `WHATSAPP_TEMPLATE_LANG` (optional, defaults to `en_US`)

