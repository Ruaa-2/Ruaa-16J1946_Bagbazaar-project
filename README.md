# BagBazaar

A full-stack e-commerce web app for buying and selling bags, backpacks, luggage, and accessories. Built for the CSSE4103 project using the MERN stack and Redux Toolkit.

## Features

- Browse, search, filter by brand/availability, and sort products by price.
- Cart (Redux) and checkout with delivery method, date, and server-calculated totals.
- Seller dashboard with full CRUD (add, edit, delete products).
- Store locator using browser geolocation to find the nearest open stores.
- Server-side validation and business logic (stock check, totals, shipping, stock update).

## Tech Stack

React 19 + Vite, Redux Toolkit, Axios, Express 5, Mongoose, MongoDB Atlas, Vitest + Testing Library, Docker.

## Project Structure

```text
client/   React app (pages, components, Redux slices, tests)
server/   Express API (models, utils/logic.js, seed.js)
docker-compose.yml
```

## Run Locally

1. Create a MongoDB Atlas cluster and copy the connection string.
2. **Server:**
   ```bash
   cd server
   cp .env.example .env      # add your MONGO_URI
   npm install
   npm run seed              # seed sample data
   npm run dev               # http://localhost:3002
   ```
3. **Client (new terminal):**
   ```bash
   cd client
   cp .env.example .env
   npm install
   npm run dev               # http://localhost:5173
   ```

## Tests

```bash
cd client
npm test
```

## API Endpoints

| Method | Route | Description |
|---|---|---|
| GET / POST | `/api/products` | List / create products |
| PUT / DELETE | `/api/products/:id` | Update / delete a product |
| GET / POST | `/api/orders` | List / place an order |
| PUT / DELETE | `/api/orders/:id/status` | Update order status |
| GET | `/api/stores` | Get all stores |
| GET | `/api/stores/nearest?lat=&lng=` | Nearest open stores by distance |

## Docker

```bash
cp server/.env.example server/.env   # add your MONGO_URI
docker compose up --build            # app: http://localhost:8080 | API: http://localhost:3002
```

## Team

| Name | GitHub | Role | Key Contributions |
|---|---|---|---|
| Ruaa AL-Zakwani | `Ruaa-2` | Full-stack (Core Setup & Products) | Initial repository setup, Product listing page with sort dropdown, Product model & CRUD API routes |
| Safa AL-Tamtami | `16s2018` | Full-stack (Checkout, Cart, Orders & Database) | CartSlice refactoring, Checkout flow & customer info form, Order MongoDB/Mongoose schema & validation (email/phone), form styling |

AI tools used are declared on the **About the Developers** page in the app and in the Project Report.
