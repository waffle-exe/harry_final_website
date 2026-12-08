# Yatra Ventures – website + admin portal (Firebase)

Two parts, one Firebase project (`yatraventures`, Realtime Database + Email/Password login):

| Part | What it is | How to open |
|---|---|---|
| **Website** | React + Vite site. Reads holidays, hidden gems, offers, reviews and contact details live from Firebase. Customers can sign up, book, use coupons and pay by UPI or send holiday queries. | `npm install` then `npm run dev` |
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
- **Enquiries** – holiday queries, callback requests and earlier flight/cab enquiries, with call/WhatsApp links and status.
- **Holidays** – add/edit/duplicate/delete trips: name, region, duration, price, struck-through original price, category (creates a website filter), badge, image link, short + full description, day-by-day itinerary, inclusions/exclusions, trip types, map location, sort order, show/hide.
- **Hidden gems** – same for the quiet destinations (crowd level, best season, map pin).
- **Coupons** – code, % or flat discount, max discount, minimum booking amount, start/expiry dates, total usage limit, on/off, and whether to show it in the website's Offers section. Usage counts update automatically when customers book.
- **Reviews** – the traveller stories on the home page.
- **Subscribers** – newsletter emails, CSV export.
- **Settings** – contact email/phone/address shown in the footer, tax %, admin accounts.

## What changed on the website

- Packages, gems, offers, reviews and contact details come from Firebase (the sample data shows only until the admin saves something).
- New package **details** pop-up (itinerary, inclusions, price).
- **Checkout** is a real booking form: traveller details, date, travellers, coupon code, tax, then *Continue to online payment* (saved to Firebase, appears in the admin portal).
- **Coupons** are validated against Firebase: expiry, minimum amount, usage limit, percentage cap.
- Real **login / sign up / forgot password** (Firebase Auth) and a **My bookings** drawer.
- Newsletter box saves to Firebase.
- **Responsive**: phones (320px+), tablets, laptops and large screens – mobile menu, one-column forms, full-screen assistant, scrollable drawers, no sideways scrolling.

## Good to know

- **Coupon usage limits** are enforced in the browser. They stop honest overuse, but a determined visitor could tamper with the counter. For strict enforcement, move booking creation into a Cloud Function.
- Images are stored as **links** (Firebase Storage now requires a paid plan). Use Unsplash, your own site, or any public image URL.
- The Firebase web config in the code is meant to be public. Security comes from the database rules above – keep them published.
- The live map can follow a visitor’s device after permission is granted. For an account booking, open it in Admin → Bookings and search for the current place, select it, and share the location. The customer’s signed-in map receives updates through Firebase.

## Files
```
admin/index.html        admin portal (static, Firebase via CDN)
database.rules.json     paste into Firebase → Realtime Database → Rules
firebase.js             Firebase init (website)
store.js                live data hooks, coupons, booking
Panels.jsx, ui.jsx      login, checkout, details, bookings UI
App.jsx, data.js, …     the website
```


## Payments and customer care

Holidays opens by default. Flight and cab searches display a Coming soon notice after submission. Holiday queries, callbacks and transaction references arrive in Admin → Enquiries. Set the real support email and phone in Admin → Settings to enable direct contact links in chat.

Checkout creates a booking reference before displaying the supplied UPI QR and mobile app link. The app link includes the total and reference. QR users enter these manually. Check the transfer in your bank records before setting the booking to Paid in Admin → Bookings.

## Conversational Yatra AI

Yatra answers travel and support questions directly in the browser using the current holiday catalogue. It remembers trip preferences and the last list while the page is open. Customers can select a suggestion, ask for a cheaper option, inspect package details, or request a callback. Firebase continues to store submitted enquiries and bookings.

## Vercel update

Replace the files beside the existing package.json and deploy the same Vite project (npm run build, output dist). The build includes /admin/index.html. The website and admin point to the same Firebase project. Existing Firebase rules support the location updates in bookings and userBookings. The destination and live tracking maps use OpenFreeMap vector tiles with English-first labels (Latin-script names when no English translation exists), via MapLibre and its Leaflet adapter. No map API key or extra npm dependency is required. The pinned renderer loads from UNPKG at runtime; if the service or WebGL is unavailable, the bundled Natural Earth overview remains available. Browser location requires HTTPS or localhost.

## Choosing a map location

In Holidays, Hidden gems, or a registered customer’s booking, enter the city (for example Jammu), click Find place, choose the result with the correct state and country, and preview the pin before saving. City search uses a bundled GeoNames directory, including smaller Indian destinations. For hotels, landmarks and exact pickup points, use Find in Google Maps, select the place, and paste its pin link into the same field. Expanded Google Maps links work directly. Short share links use the included Vercel function; on a static host open the short link and copy the expanded place URL. A URL showing only a map viewport does not identify a selected place.

City directory adapted from GeoNames (https://www.geonames.org/), CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Names, administrative areas, countries and coordinates were selected and repackaged for local search.
