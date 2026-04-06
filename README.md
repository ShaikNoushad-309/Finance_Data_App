# Finance Data App — Backend API

A role-based finance dashboard backend for managing a firm's financial records, built with Node.js, Express, and MongoDB. Different employees interact with financial data based on their assigned role within the system.

---

## Table of Contents

- [Overview & Interpretation](#overview--interpretation)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Roles and Permissions](#roles-and-permissions)
- [API Reference](#api-reference)
- [Data Models](#data-models)
- [Tradeoffs](#tradeoffs)


## Overview & Interpretation

The assignment describes a finance dashboard system for users with different roles and access levels. 
I interpreted this as an **internal firm-level finance tool** — used by employees of the firm itself, not external clients. 
Transactions recorded in the system represent the firm's own financial activity: client payments received, vendor payments, payroll, software subscriptions, and other operational expenses. 
Different employees interact with this data based on their responsibility within the firm.

Based on this interpretation, I built a role-based REST API backend where three types of firm employees interact with financial records:

- **Admin (Finance Manager / CFO)** — Full control over records and user management
- **Analyst (Accountant / Business Analyst)** — Read and analyze records, access insights and trends
- **Viewer (Department Head / Manager)** — Read records and dashboard summary only

### Assumptions Made

- All monetary values are stored in **INR (Indian Rupees)**. Paise are not tracked; amounts are whole numbers.
- **Soft delete** is used for transactions — records are never permanently removed, preserving an audit trail. Only Admins can delete transactions.
- **JWT is stored in HTTP-only cookies** to reduce XSS exposure.
- Users **register independently**. However, the Admin has authority to **deactivate users, delete their accounts, and promote their roles**. Role promotion follows a hierarchy — a `viewer` can be promoted to `analyst`, and an `analyst` can be promoted to `admin`.
- The Admin can technically change roles in any direction, but the primary intent is upward promotion.
- The system represents **firm-level finances only** — not individual employee personal expenses.
- Email notifications via Nodemailer are triggered on key events such as new user registration and password changes.

## Tech Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js |
| Framework | Express v5 |
| Database | MongoDB (via Mongoose) |
| Authentication | JWT (via jsonwebtoken) |
| Validation | express-validator |
| Email | Nodemailer |
| Env Management | dotenv |
| Cookie Handling | cookie-parser |
| CORS | cors |

---

## Project Structure

```
FINANCE_DATA_APP/
├── config/
│   └── ConnectDB.js          # MongoDB connection setup
├── controllers/
│   ├── AuthControllers.js    # Login, register, logout
│   ├── dashboardHandlers.js  # Summary, trends, insights
│   ├── Transactions.js       # CRUD for financial records
│   └── UserControllers.js    # User management (admin)
├── middlewares/
│   ├── authMiddleware.js     # JWT verification
│   ├── roleMiddleware.js     # Role-based access control
│   └── validateRequest.js    # express-validator error handler
├── models/
│   ├── Transaction.js        # Financial record schema
│   └── User.js               # User schema with roles
├── routes/
│   ├── authRoutes.js
│   ├── dashboardRoutes.js
│   ├── transactionRoutes.js
│   └── userRoutes.js
├── services/
│   ├── AuthValidators.js         # Validation rules for auth
│   ├── emailServices.js          # Email notifications
│   ├── generateToken.js          # JWT generation helper
│   └── transactionValidators.js  # Validation rules for transactions
├── .env
├── app.js
└── README.md
```

---

## Getting Started

### Prerequisites


- Ensure that Node.js v20 or above is installed on your system. 
- MongoDB running locally or a MongoDB Atlas URI

### Installation

```bash
# 1. Clone the repository
git clone <https://github.com/ShaikNoushad-309/Finance_Data_App.git>
cd Finance_Data_App

# 2. Install dependencies
npm install

# 3. Set up your environment variables
cp .env.example .env
# Fill in the required values (see Environment Variables section)

# 4. Start the development server
npm run dev

# 5. Connect to database 
 mongod --dbpath="C:\data\db" 

```
- Database documents will be stored at location `C:\data\db`
- The server starts at `http://localhost:3000` by default (or whichever PORT is set in `.env`).

---

## Environment Variables

Create a `.env` file in the root directory with the following:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/finance_data_app
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRES_IN=7d
EMAIL_HOST=smtp.your-provider.com
EMAIL_PORT=587
EMAIL_USER=your_email@example.com
EMAIL_PASS=your_email_password
```

---

## Roles and Permissions

| Action | Viewer | Analyst | Admin |
|---|:---:|:---:|:---:|
| View dashboard summary | ✅ | ✅ | ✅ |
| View recent activity | ✅ | ✅ | ✅ |
| View full transaction list | ❌ | ✅ | ✅ |
| Filter / search transactions | ❌ | ✅ | ✅ |
| View monthly trends | ❌ | ✅ | ✅ |
| View category-wise breakdown | ❌ | ✅ | ✅ |
| Create transactions | ❌ | ❌ | ✅ |
| Update transactions | ❌ | ❌ | ✅ |
| Delete transactions | ❌ | ❌ | ✅ |
| Manage users | ❌ | ❌ | ✅ |

Access control is enforced via `roleMiddleware.js` on every protected route.

---

## API Reference

All protected routes require a valid JWT token passed as a cookie or in the `Authorization: Bearer <token>` header.

---

### Auth Routes — `/api/auth`

| Method | Endpoint | Access | Description                       |
|--------|---|---|-----------------------------------|
| POST   | `/register` | Public | Register a new user               |
| POST   | `/login` | Public | Login and receive JWT             |
| POST   | `/logout` | Authenticated | Logout and clear token            |
| POST   | `/sent-verification-otp` | Authenticated | Send email verification otp to user's mail |
| POST   | `/verify-email` | Authenticated | Get email verified                |
| POST   | `/sent-reset-otp` | Authenticated | Send password reset otp to user's mail |
| POST   | `/reset-password` | Authenticated | Reset your password               |
| GET    | `/is-auth` | Authenticated | To verify user's authentication   |


**POST `/register` — Request Body**
```json
{
  "name": "Ravi Kumar",
  "email": "ravi@firm.com",
  "password": "SecurePass@123",
  "role": "analyst"
}
```

**POST `/login` — Request Body**
```json
{
  "email": "ravi@firm.com",
  "password": "SecurePass@123"
}
```


---

### Transaction Routes — `/api/records`

| Method | Endpoint | Access               | Description                                     |
|---|----------|----------------------|-------------------------------------------------|
| GET | `/get`   | User, Analyst, Admin | Get all transactions                            |
| GET | `/search`   | User, Analyst, Admin | Search for specific categoty, type transactions |
| POST | `/create-record`      | Admin                | Create a new transaction                        |
| PUT | `/update-record`   | Admin                | Update a transaction                            |
| DELETE | `/delete/:transactionId`   | Admin                | Soft delete a transaction                       |


**POST `/` — Request Body**
```json
{
  "amount": 85000,
  "type": "expense",
  "category": "salary",
  "description": "March payroll disbursement"
}
```

**GET `/` — Supported Query Parameters**

| Param | Type | Example               |
|---|---|-----------------------|
| `type` | string | `income` or `expense` |
| `category` | string | `sales`               |
| `from` | date | `2025-01-01`          |
| `to` | date | `2025-03-31`          |

---

### Dashboard Routes — `/api/summary`

| Method | Endpoint      | Access | Description                     |
|---|---------------|---|---------------------------------|
| GET | `/total-income` | All roles | Total income                    |
| GET | `/total-expenses` | All roles | Total expenses                  |
| GET | `/netbalance` | All roles | Net balance                     |
| GET | `/recent`     | All roles | Last 10 transactions            |
| GET | `/trends`     | Analyst, Admin | Month-wise income, expense, net |
| GET | `/catwise-bal` | Analyst, Admin | Totals grouped by category      |

**GET `/summary` — Response**

[//]: # (```json)

[//]: # ({)

[//]: # (  "totalIncome": 1300000,)

[//]: # (  "totalExpenses": 780000,)

[//]: # (  "netBalance": 520000,)

[//]: # (  "currency": "INR")

[//]: # (})

[//]: # (```)

**GET `/monthly-trends` — Response**
```json
[
  {"income": 130500, "expenses": 1050400,"net": -919900,"year": 2026,"month": "March"},
  {"income": 300500, "expenses": 1450400,"net":  809900,"year": 2026,"month": "April"},
  {"income": 136745, "expenses": 1123400,"net": -916789,"year": 2026,"month": "May"}
]
```

**GET `/category-breakdown` — Response**
```json
 [{ "_id": "sales", "total": 120000 },
  {"_id": "other","total": 1350 },
  { "_id": "maintenance", "total": 6150 }
]
```

---

### User Routes — `/api/users`

| Method | Endpoint | Access | Description                |
|---|----------|---|----------------------------|
| GET | `/get`   | Admin | List all users             |
| GET | `/toggle-user/:userId`   | Admin | Activate/Deactivate a user |
| PUT | `/update-user-role/:userId`   | Admin | Update role                |
| DELETE | `/del-user/:userId`   | Admin | Delete a user              |

---

## Data Models

### User

| Field | Type | Notes                        |
|---|---|------------------------------|
| `name` | String | Required                     |
| `email` | String | Unique, required             |
| `password` | String | Securely stored              |
| `role` | Enum | `viewer`, `analyst`, `admin` |
| `isActive` | Boolean | Defaults to `true`           |
| `createdAt` | Date | Auto-generated               |

### Transaction

| Field         | Type   | Notes                      |
|---------------|--------|----------------------------|
| `amount`      | Number | Required, must be positive |
| `type`        | Enum   | `income` or `expense`      |
| `category`    | Enum   | ["sales","purchase","salary","other","maintenance","clientPayments"]                |
| `description` | String | Optional notes             |
| `createdAt`   | Date   | Auto-generated             |
| `deletedAt`   | Date   | Set when soft deleted      |
| `updatedAt`   | Date   | Auto-generated             |

> All queries exclude documents where `deletedAt: Date`.

---
## Tradeoffs

**Soft delete vs Hard delete**
Chose soft delete for transactions to maintain a full audit trail, which is essential in any finance system. The tradeoff is slightly more complex queries since every fetch must filter `DeletedAt: null`, but this is a worthwhile cost.

**MongoDB vs Relational DB**
MongoDB was chosen for flexibility in schema during development. The tradeoff is that relational aggregations (like joins across users and transactions) require `$lookup` pipelines instead of simple SQL joins. 

**JWT in cookies vs localStorage**
Storing JWT in HTTP-only cookies prevents XSS-based token theft. The tradeoff is that CSRF protection must also be considered, though for an internal dashboard this risk is lower.
