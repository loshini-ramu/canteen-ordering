# Canteen QR Ordering System

A starter full-stack project with **React + Vite** frontend and **Java 17 + Spring Boot + MySQL** backend.

## Features
- Digital menu loaded from the backend
- QR code for each table (`/?table=1`, `/?table=2`, etc.)
- Add/remove items in cart
- Customer name and table number
- Place orders and save them in MySQL
- Demo payment flow (UPI/Card simulation and Cash option)
- Order confirmation with order ID

> **Payment note:** The included payment flow is a DEMO only. It does not charge money. For real UPI/card payments, create a Razorpay account and implement server-side order creation, signature verification, and webhook handling. Never collect or store card numbers/CVV in this demo.

---

## 1. Requirements
- JDK 17+
- Eclipse IDE (Eclipse IDE for Enterprise Java and Web Developers recommended)
- Maven 3.8+ (or Eclipse's embedded Maven)
- MySQL 8+
- Node.js 18+ and npm

## 2. Database setup
Create a MySQL database and a dedicated application user with access only to that database. Do not use the MySQL root account for the deployed application. Keep the database credentials in your hosting provider's secret/environment-variable settings.

```sql
CREATE DATABASE canteen_qr_db;
```

Configure these variables for the backend. `DB_URL`, `DB_USERNAME`, and `DB_PASSWORD` are required; `PORT` and `CORS_ALLOWED_ORIGINS` are optional.

```text
DB_URL=jdbc:mysql://<database-host>:3306/canteen_qr_db?serverTimezone=UTC
DB_USERNAME=<dedicated-database-user>
DB_PASSWORD=<strong-unique-password>
PORT=8080
CORS_ALLOWED_ORIGINS=https://<your-frontend-domain>
JPA_DDL_AUTO=validate
```

Use the database provider's TLS-required JDBC settings for remote databases. This repository does not yet include versioned database migrations: provision/update the schema through your deployment's migration process before deploying. The application validates the existing schema at startup by default; for a disposable local database only, set `JPA_DDL_AUTO=update`. Sample menu items are inserted if they are missing.

For local development, set `DB_URL`, `DB_USERNAME`, and `DB_PASSWORD` in the shell/IDE run configuration (and set `JPA_DDL_AUTO=update` if the local schema has not been created yet). Never put live credentials in `application.properties` or commit them.

Start the backend from the `backend` folder with `mvn spring-boot:run`. It listens on the configured `PORT` (default `8080`). Test with `http://localhost:8080/api/menu`.

## 4. Run frontend
Open a terminal in the `frontend` folder:

```bash
npm install
npm run dev
```

Set `VITE_API_BASE_URL` in the Vercel project's environment variables to the backend URL (for example `https://api.example.com`). This value can be the origin or include a trailing `/api`; the frontend normalizes either form. Set it for the Vercel environment you deploy to, then trigger a new deployment because Vite embeds it at build time. `frontend/.env.example` is a local template, and `.env` files are ignored by Git.

Also set the backend's `CORS_ALLOWED_ORIGINS` environment variable to the exact public frontend origin (for example `https://your-project.vercel.app`, without a trailing slash or path). This is separate from `VITE_API_BASE_URL`; the latter belongs to the frontend build, while CORS is enforced by the backend.

Open the URL printed by Vite (normally `http://localhost:5173`).

To simulate a QR scan for table 4, open:
`http://localhost:5173/?table=4`

## 5. Build a QR code for a table
The app displays a QR code using the current URL and table number. For printed table QR codes, deploy the frontend and use URLs such as:
`https://your-domain.example/?table=1`
Each table should have its own QR code URL.

## 6. API endpoints
| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/menu` | List active menu items |
| GET | `/api/menu/{id}` | Get one menu item |
| POST | `/api/orders` | Create an order |
| GET | `/api/orders/{id}` | Get order details |
| POST | `/api/payments/demo/{orderId}` | Simulate successful online payment |
| POST | `/api/payments/cash/{orderId}` | Select cash payment |

### Example create-order request
```json
{
  "customerName": "Anu",
  "tableNumber": 4,
  "paymentMethod": "UPI",
  "items": [
    { "productId": 1, "quantity": 2 }
  ]
}
```

## 7. Important production steps
Before public deployment:
- Set the backend database variables and `CORS_ALLOWED_ORIGINS` in the hosting provider; use the exact frontend origin(s), without a trailing slash. Do not allow `*`.
- Provision the database schema before startup. Keep `JPA_DDL_AUTO=validate` in production and use a versioned migration process for schema changes.
- Set `VITE_API_BASE_URL` to the public backend origin when building the frontend. The frontend variable is public configuration, not a secret.
- Serve both services over HTTPS, restrict database network access to the backend, use a dedicated least-privilege database account, and configure database backups and monitoring.
- Rotate the previously hard-coded database password if it was ever used outside a local environment.
- The payment endpoints currently simulate payment and are not safe for real transactions. Integrate and verify a payment provider server-side before accepting money. Add authentication/authorization before exposing any staff/admin operations; the current customer-facing API is unauthenticated.


## Recent ordering updates
- Table numbers and table QR selection have been removed from the customer ordering flow.
- Every newly placed order receives a unique reference such as `ORD-A1B2C3D4`.
- Payment choices are **Pay via UPI (dummy simulation)** and **Cash**. No real UPI transaction is processed.
- The menu now includes additional breakfast, lunch, snack, and beverage items. New dishes are inserted automatically on backend startup without duplicating existing menu items.


### Complaints

A Complaint button is available at the top-right of the website. Submissions are saved in the MySQL `complaints` table through `POST /api/complaints`. The table must exist in the provisioned schema; Hibernate validates the schema at startup by default.
