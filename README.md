# Yatra Ventures – website + admin portal (Firebase)

Two parts, one Firebase project (`yatraventures`, Realtime Database + Email/Password login):

| Part | What it is | How to open |
|---|---|---|
| **Website** | React + Vite site. Reads holidays, hidden gems, offers, reviews and contact details live from Firebase. Customers can sign up, book, use coupons and send flight/cab enquiries. | `npm install` then `npm run dev` |
| **Admin portal** | One static file: `admin/index.html`. Manage everything below. | Serve the `admin` folder (see step 3) |

## One-time Firebase setup (5 minutes)

1. **Enable login.** Firebase Console → *Build → Authentication → Get started → Sign-in method → Email/Password → Enable.*
2. **Publish the security rules.** Console → *Build → Realtime Database → Rules*. Replace everything with the contents of `database.rules.json` and press **Publish**.
   (The rules make packages/offers public to read, everything else private, and only admins can write content.)
3. **Open the admin portal.** It must be opened from `localhost` (not by double-clicking the file), because Firebase login only works on authorised domains and `localhost` is authorised by default:
   ```
   cd admin
   npx serve .            # or:  python3 -m http.server 8080
   ```
   Open the address it prints (e.g. http://localhost:3000).
4. **Become the admin.** In the portal choose *Create account*, sign up, then press **Claim admin access**. This works once, for the first account. Other admins can be added later in *Settings → Admins* using their User ID.
5. **Load content.** *Settings → Load sample data* copies the demo holidays, gems, coupons and reviews into Firebase so you can edit them. Or just start adding your own.

Then run the website: `npm install && npm run dev`.

## What the admin portal does

- **Dashboard** – confirmed revenue, pipeline, new bookings, 14-day booking chart, most-booked holidays.
- **Bookings** – every booking from the website; change status (new → contacted → confirmed → paid → completed / cancelled), the customer sees the status in *My bookings*; internal notes, WhatsApp/call links, search, filters, CSV export.
- **Enquiries** – flight and cab requests from the search box, with call/WhatsApp links and status.
- **Holidays** – add/edit/duplicate/delete trips: name, region, duration, price, struck-through original price, category (creates a website filter), badge, image link, short + full description, day-by-day itinerary, inclusions/exclusions, trip types, map location, sort order, show/hide.
- **Hidden gems** – same for the quiet destinations (crowd level, best season, map pin).
- **Coupons** – code, % or flat discount, max discount, minimum booking amount, start/expiry dates, total usage limit, on/off, and whether to show it in the website's Offers section. Usage counts update automatically when customers book.
- **Reviews** – the traveller stories on the home page.
- **Subscribers** – newsletter emails, CSV export.
- **Settings** – contact email/phone/address shown in the footer, tax %, admin accounts.

## What changed on the website

- Packages, gems, offers, reviews and contact details come from Firebase (the sample data shows only until the admin saves something).
- New package **details** pop-up (itinerary, inclusions, price).
- **Checkout** is a real booking form: traveller details, date, travellers, coupon code, tax, then *Place booking request* (saved to Firebase, appears in the admin portal).
- **Coupons** are validated against Firebase: expiry, minimum amount, usage limit, percentage cap.
- Real **login / sign up / forgot password** (Firebase Auth) and a **My bookings** drawer.
- **Flights and Cabs** search forms now send an enquiry (name + phone) instead of "Coming soon". The **Holidays** search filters the packages.
- Newsletter box saves to Firebase.
- **Responsive**: phones (320px+), tablets, laptops and large screens – mobile menu, one-column forms, full-screen assistant, scrollable drawers, no sideways scrolling.

## Good to know

- **No payment gateway.** Bookings are *requests*: your team confirms and collects payment. Adding Razorpay/Stripe needs a small server (or Cloud Function) – tell me if you want it.
- **Coupon usage limits** are enforced in the browser. They stop honest overuse, but a determined visitor could tamper with the counter. For strict enforcement, move booking creation into a Cloud Function.
- Images are stored as **links** (Firebase Storage now requires a paid plan). Use Unsplash, your own site, or any public image URL.
- The Firebase web config in the code is meant to be public. Security comes from the database rules above – keep them published.
- The **live trip tracker** section is still a demo with sample trips.
- Flights and cabs are enquiries, not live inventory/pricing.

## Files
```
admin/index.html        admin portal (static, Firebase via CDN)
database.rules.json     paste into Firebase → Realtime Database → Rules
firebase.js             Firebase init (website)
store.js                live data hooks, coupons, booking
Panels.jsx, ui.jsx      login, checkout, details, bookings UI
App.jsx, data.js, …     the website
```
