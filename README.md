# Cool Drinks Inventory Manager

A modern full-stack web app for tracking cool drink inventory with brands, barcodes, quantities, stock status, product images, authentication, and sales tracking.

## Stack

- Frontend: React + Vite + Material UI + React Router + React Toastify
- Backend: Node.js + Express + MongoDB + Mongoose + Multer + JWT + bcrypt
- Image Storage: Local uploads folder (`backend/uploads`)

## Core Features Implemented

- Product management (create, read, update, delete)
- Brand management (create, read, update, delete)
- Product fields:
  - Product name
  - Brand (linked via `brandId`)
  - Category
   - Barcode
  - Price
  - Quantity
  - Stock status (auto-calculated)
  - Product image upload
- Inventory dashboard with:
  - Card-based product layout
  - Image thumbnails
  - Quantity and stock status display
  - Search and filter by brand/category
- Stock tracking rules:
  - `In Stock`: quantity > 20
  - `Low Stock`: quantity 5-20
  - `Out of Stock`: quantity < 5
- Low-stock alerts on dashboard
- Image preview before upload
- Responsive layout and toast notifications
- Dark mode toggle
- Admin authentication and role-based access
   - Roles: `admin`, `staff`
   - Admin-only actions: create/edit/delete products, brand management, CSV export, user/role management
   - Staff actions: inventory view + barcode sales scanning
- Export inventory to CSV (`/api/products/export/csv`)
- Barcode scanning and sales tracking module
   - Scan barcode and record sales
   - Auto-deduct sold quantity
   - Sales summary, revenue, and recent transaction list

## Project Structure

- `frontend/` React client
- `backend/` Express API + MongoDB models + upload handling

## Backend Setup

1. Open terminal in `backend/`.
2. Create environment file:
   - Copy `.env.example` to `.env`
3. Ensure MongoDB is running locally (or use your cloud URI).
4. Install dependencies:
   - `npm install`
5. Start backend:
   - Development: `npm run dev`
   - Production: `npm start`

Default backend URL: `http://localhost:5000`

## Frontend Setup

1. Open terminal in `frontend/`.
2. Create environment file:
   - Copy `.env.example` to `.env`
3. Install dependencies:
   - `npm install`
4. Start frontend dev server:
   - `npm run dev`

Default frontend URL: `http://localhost:5173`

## Environment Variables

### Backend (`backend/.env`)

- `PORT=5000`
- `MONGO_URI=mongodb://127.0.0.1:27017/cool-drinks-inventory`
- `CORS_ORIGIN=http://localhost:5173`
- `JWT_SECRET=replace-with-a-long-random-secret`
- `JWT_EXPIRES_IN=7d`
- `ADMIN_NAME=Admin User`
- `ADMIN_EMAIL=admin@cooldrinks.local`
- `ADMIN_PASSWORD=admin123`
- `STAFF_NAME=Staff User`
- `STAFF_EMAIL=staff@cooldrinks.local`
- `STAFF_PASSWORD=staff123`

### Frontend (`frontend/.env`)

- `VITE_API_BASE_URL=http://localhost:5000`

## API Endpoints

### Brands

- `GET /api/brands`
- `POST /api/brands`
- `PUT /api/brands/:id`
- `DELETE /api/brands/:id`

### Auth and Users

- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET /api/auth/users` (admin)
- `POST /api/auth/users` (admin)
- `PATCH /api/auth/users/:id` (admin)

### Products

- `GET /api/products`
- `GET /api/products/:id`
- `POST /api/products` (multipart form, image field name: `image`)
- `PUT /api/products/:id` (multipart form, image field name: `image`)
- `DELETE /api/products/:id`
- `GET /api/products/alerts/low-stock`
- `GET /api/products/export/csv` (admin)

### Sales Tracking

- `GET /api/sales`
- `GET /api/sales/summary`
- `POST /api/sales/scan`
- `POST /api/sales`

### Health Check

- `GET /api/health`

## Notes

- Uploaded images are saved under `backend/uploads` and served from `/uploads/...`.
- Brand deletion is blocked if any products are linked to that brand.
- Product stock status is automatically recalculated whenever quantity changes.
- Default admin/staff users are auto-seeded from backend `.env` credentials if they do not already exist.
- Login page in frontend uses seeded credentials unless you create additional users.
