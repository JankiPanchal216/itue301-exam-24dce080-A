# SwiftParcel Courier Booking & Tracking System

ITUE301 Set A · Janki Panchal · 24DCE080

React, Vite, and React Router run the courier dashboard. Express and Mongoose serve the API using MongoDB.

## Run locally

Use Node.js 20.19+ or 22+ and npm. Run the following from the project root in PowerShell.

### Backend and database

Start MongoDB Community on port 27017 or supply your Atlas connection string in `backend/.env`. For Atlas, create a database user, allow your client IP, and include the database name in the URI. The local example uses database `swiftparcel`. [MongoDB Community setup](https://www.mongodb.com/docs/v8.0/tutorial/install-mongodb-on-windows-zip/)

```powershell
Set-Location backend
Copy-Item .env.example .env
npm ci
```

Set `JWT_SECRET` in `.env` to a private random value and set `MONGO_URI` for your database. The default API port is 3000.

```powershell
npm run seed
npm start
```

The seed inserts missing exam hubs. Surat South starts closed when first inserted. Existing hub details and operational flags are preserved. If a running API has already cached the hub list, the new entries appear after its cache expires or the API restarts.

### Frontend

Open another terminal at the project root.

```powershell
Set-Location frontend
Copy-Item .env.example .env
npm ci
npm run dev
```

Open [the Vite development server](http://localhost:5173/). If you change the backend port, update `VITE_API_URL` in `frontend/.env` to the full API base, including `/api/v1`.

For a production build and preview, run:

```powershell
npm run build
npm run preview
```

### Create test accounts

In Postman, register a customer with `POST http://localhost:3000/api/v1/auth/register` and a JSON body containing `name`, `email`, `password`, and optionally `phone`. Use a throwaway exam account such as `customer@example.test` and a password you choose locally. Log in via the dashboard or send `email` and `password` to `POST /api/v1/auth/login`. Include the returned token under **Authorization → Bearer Token** for protected API requests.

Register a second account with `agent@example.test`. In the database selected by `MONGO_URI`, run this in mongosh or update the same field in Compass or Atlas.

```javascript
db.getCollection('Customer').updateOne(
  { email: 'agent@example.test' },
  { $set: { role: 'agent' } }
);
```

Sign out and log in again with the agent account to get a JWT containing the updated role. Registration always gives new accounts the customer role.

## Verify the API

| Method and path under `/api/v1` | Expected behavior |
| --- | --- |
| `POST /auth/register` | 201 for a customer. Register the same email again for 409. |
| `POST /auth/login` | 200 with a one-hour token. Wrong credentials return 401. |
| `GET /hubs` | 200 with the hubs and `X-Cache: MISS` or `HIT`. |
| `PATCH /hubs/:id` | Agent receives 200 and flips the hub flag. A customer receives 403. The next GET is a MISS. |
| `POST /parcels` | Customer receives 201 with a tracking ID. Use an open hub ID, destination city, numeric weight, and service type. |
| `GET /parcels/my` | 200 with the authenticated customer's parcels, newest first. The populated origin hub includes name and city. No token gives 401. |
| `PATCH /parcels/:id/cancel` | Owner receives 200 on a booked parcel. Another user receives 403. Repeating cancellation returns 400. |
| `PATCH /parcels/:id/status` | Agent can send `{"status":"in-transit"}` for a booked parcel. A skipped or backward transition returns 400. |

Use the parcel's MongoDB `_id` in PATCH URLs. For booking use `originHubId`, `destinationCity`, `weightKg`, and `serviceType`. An express booking of 2 kg costs ₹135. Test 400 using `weightKg: 31` or a closed hub. Test the whole status flow on a separate parcel from the one you cancel.

### Richardson Maturity Model

Level 2. Distinct URIs represent hubs and parcels, and the API uses method and status-code semantics for reads, creation, and updates.\
Clients follow documented routes. Responses don’t carry hypermedia controls for discovering allowed actions.

## Bundle measurement

Both measurements use `npm run build` with Vite 6.4.5. Raw bytes are the JavaScript file lengths reported by PowerShell.

| AgentPanel import | Main JS (bytes) | AgentPanel chunk (bytes) |
| --- | ---: | ---: |
| Eager | 225,824 | Included in main |
| Lazy | 226,776 | 420 |

The lazy build adds 952 bytes to the main bundle with Vite's dynamic import machinery. It defers downloading the 420-byte AgentPanel module until an authorized agent opens the route. The build transcript and its browser capture are in `evidence/build-lazy.txt` and `evidence/build-lazy.png`.

## Hub cache timing

Source for this table is Postman's response time in milliseconds. Send a GET for each MISS, then immediately send another GET for its HIT. Toggle a hub with the agent token between pairs, or wait more than 60 seconds.

| Sample | MISS (ms) | HIT (ms) |
| --- | ---: | ---: |
| 1 | Pending | Pending |
| 2 | Pending | Pending |
| 3 | Pending | Pending |
| Average | Pending | Pending |

Measured comparison is pending. A cache hit skips the MongoDB hub query.

## Scaling to three backend instances

Each instance keeps its own hub cache, so invalidation on one instance leaves stale entries on the other two until they expire.\
Replace the local cache with a shared Redis cache and invalidate the shared hub key after updates.\
Each EventEmitter handles only local events, and pending notifications can disappear if that instance exits.\
Publish durable jobs to a shared queue for workers to retry. Keeping cache and jobs outside the API processes lets any instance serve the next request.

## Viva notes

- **Auth.** bcrypt hashes passwords for storage. The server signs a one-hour JWT containing the account ID and role. `authGuard` verifies it, then `authorize` checks the role where required.
- **Ownership.** Cancellation compares the stored `customerId` with the JWT user ID. Its update still requires the same owner and `booked` status. Status changes also require the previously read status in their update filter.
- **Charge.** React derives the estimate during render. The API computes the authoritative charge from numeric weight and service type.
- **Lazy loading.** The agent route passes its role guard before React renders the lazy component. Suspense displays a loading indicator while the separate module downloads.
- **Cache.** One key holds all hubs for 60 seconds. An agent toggle deletes it, so the next GET reloads from MongoDB.
- **Notifications.** Booking emits after the document is saved. The listener starts a timer and yields at `await`, so Express can send and log the 201 while the timer is pending.

## Evidence status

The production build passed. The API passed 11 command-line HTTP checks for authorization, validation, and JSON errors without a MongoDB connection. Model assertions also covered the physical collection names, parcel index, and representative field rules. The listener check measured about two seconds between start and done. A separate Chrome test used a fixture for auth and API responses to verify routing, client-side filtering, and the cancellation update. Browser fixture data is confined to the test.

The latest Atlas check loaded the existing backend environment. Node's SRV lookup failed. A process-local Windows DNS retry reached Atlas, which rejected authentication with error 8000. No database was selected, and the current URI defaults to `test`. The app expects `swiftparcel`.

Vite returned HTTP 200, and the production rebuild reproduced the 420-byte AgentPanel chunk. Chrome checks used API fixtures for the ₹135 estimate, loading, error and expired-session handling, filtering, and cancellation without a second GET. A separate Express run used in-memory persistence fixtures to exercise all eight routes, verify cache invalidation and notification order, and confirm that cross-origin clients can read a malformed-JSON 400 response. Atlas-backed verification and Postman timings are pending. The original CLI logs are in `evidence/api-middleware-cli.txt` and `evidence/agent-network-cli.txt`.

| Required report evidence | Status |
| --- | --- |
| My Parcels with populated cards, badges, and filter | Pending |
| Postman booking 201 | Pending |
| Postman validation 400 or duplicate 409 | Pending |
| Separate AgentPanel build chunk | Captured in `evidence/build-lazy.png`. |
| Chrome DevTools Slow 3G showing deferred chunk | Screenshot pending. The Chrome DevTools Protocol trace records zero chunk requests before opening the agent route and one after opening it under 3G-like throttling. |
| Postman MISS and HIT response headers | Pending |
| Booking 201 log before notification completion | Pending |
| Saved Parcel in Compass or Atlas | Pending |

Release naming requires the SwiftParcel exam batch. The current folder name is provisional. The report filename is `24DCE080_SetA_Report.pdf`.
