# Vehicle Hub

Vehicle Hub is a vehicle marketplace for browsing cars, bikes, and trucks, viewing listing details, and managing listings through user accounts. It also includes an administrator dashboard for moderation and a vehicle price estimator.

## Features

- Browse and filter vehicle listings by category.
- Create an account, sign in, and manage your profile.
- Add, edit, and delete your vehicle listings, including up to 10 images per listing.
- Review listing status and manage listings in the admin dashboard.
- Estimate vehicle prices from vehicle details and available market data.
- Responsive single-page interface built with React.

## Project structure

```text
vehiclehub/
├── backend/    # Express API, MongoDB models, routes, and seed scripts
└── frontend/   # React application built with Vite
```

## Requirements

- Node.js (a current LTS release) and npm
- MongoDB, either local or hosted

## Setup

### 1. Configure the backend

Create `backend/.env` with your MongoDB connection string and a secret used to sign authentication tokens:

```env
MONGODB_URI=mongodb://127.0.0.1:27017/vehiclehub
JWT_SECRET=replace-with-a-long-random-secret
PORT=5001
NODE_ENV=development
```


`MONGODB_URI` and `JWT_SECRET` are required for the application to work correctly. `PORT` defaults to `5001`; `NODE_ENV` defaults to `development`.

Install dependencies and start the API:

```bash
cd backend
npm install
npm run dev
```

For a regular Node server without automatic restarts, use `npm start` instead.

The API health endpoint is available at <http://localhost:5001/api/health>.

### 2. Start the frontend

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL printed by Vite (typically <http://localhost:5173>). The frontend currently sends API requests to `http://localhost:5001/api`; run the backend on that address while developing locally.

## Optional seed data

With the backend environment configured and MongoDB running, you can load the sample vehicle listings:

```bash
cd backend
node seedVehicles.js
```

The repository also contains `seedUser.js` and `seedAdmin.js` scripts for creating demo accounts. They use fixed demo credentials in the source, so use them only in a local development database and change the passwords immediately after signing in. Avoid running these scripts against a production database.

## API overview

All API routes are under `/api`.

| Area | Base path | Purpose |
| --- | --- | --- |
| Health | `/api/health` | API and database status |
| Authentication | `/api/auth` | Sign up, sign in, and retrieve the signed-in user's profile |
| Vehicles | `/api/vehicles` | Browse listings and manage a user's listings |
| Administration | `/api/admin` | Admin sign-in, user and listing management, moderation, and statistics |
| Price estimator | `/api/price-estimator` | Retrieve makes/models and estimate listing prices |

Most account, listing management, administration, and price-estimator operations require a bearer token. Public vehicle browsing and detail routes are available without signing in.

## Production build

Build the frontend with:

```bash
cd frontend
npm run build
```

The generated static site is written to `frontend/dist`. The backend is started with `npm start` from `backend`; configure the frontend API URL and production CORS policy for your deployment environment before hosting the application.

## Technologies

- **Frontend:** React, React Router, Vite, Framer Motion
- **Backend:** Node.js, Express, Mongoose, MongoDB
- **Authentication:** JSON Web Tokens and bcrypt
- **Uploads:** Multer with local storage under `backend/uploads`

# vehicle_hub
