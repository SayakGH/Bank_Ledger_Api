# Bank Ledger API

A RESTful API for managing bank accounts, transactions, and ledgers using Node.js, Express, and MongoDB.

## Features

- **Authentication**: JWT-based auth with cookie storage and token blacklisting
- **Account Management**: Create accounts, check balances, list accounts
- **Transactions**: Transfer funds, deposit, withdraw with idempotency support
- **Ledger System**: Immutable double-entry bookkeeping (DEBIT/CREDIT)
- **Email Notifications**: Registration and transaction emails via Nodemailer
- **Security**: Rate limiting, password hashing, input validation

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Runtime | Node.js |
| Framework | Express.js |
| Database | MongoDB + Mongoose ODM |
| Authentication | JWT (jsonwebtoken) |
| Password Hashing | bcryptjs |
| Email | Nodemailer |
| Rate Limiting | express-rate-limit |
| API Documentation | Swagger UI |

## API Endpoints

### Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/auth/register` | Register new user |
| POST | `/api/v1/auth/login` | Login (returns JWT in cookie) |
| POST | `/api/v1/auth/logout` | Logout (blacklists token) |

### Accounts

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/accounts` | Create new account |
| GET | `/api/v1/accounts/balance/:id` | Get account balance |
| GET | `/api/v1/accounts/my-accounts` | Get user's accounts with balances |

### Transactions

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/transactions/transfer` | Transfer between accounts |
| POST | `/api/v1/transactions/deposit` | Deposit money (from system) |
| POST | `/api/v1/transactions/withdraw` | Withdraw money (to system) |
| GET | `/api/v1/transactions/idempotency-key` | Generate idempotency key |

## API Documentation

Interactive API documentation is available via Swagger UI:

- **Swagger UI**: `http://localhost:3000/api-docs` (when server is running)

The documentation includes:
- All available endpoints with detailed descriptions
- Request/response schemas
- Authentication requirements
- Example values

## Environment Variables

Create a `.env` file with:

```env
PORT=3000
MONGO_URI=<your-mongodb-uri>
JWT_SECRET=<your-jwt-secret>
CLIENT_ID=<google-client-id>
CLIENT_SECRET=<google-client-secret>
REFRESH_TOKEN=<google-refresh-token>
EMAIL_USER=<your-email>
SYSTEM_ACCOUNT_ID=<system-account-id>
SYSTEM_USER_EMAIL=system@bank.com
SYSTEM_USER_PASSWORD=<system-password>
```

## Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Start production server
npm start

# View Swagger documentation
# Navigate to http://localhost:3000/api-docs
```

## Database Models

### User
- email, name, password (hashed)
- systemUser flag for internal accounts

### Account
- References User, status (ACTIVE/FROZEN/CLOSED), currency

### Transaction
- fromAccount, toAccount, amount, status, idempotencyKey

### Ledger
- account, amount, type (DEBIT/CREDIT), transaction reference
- Immutable (prevents modification/deletion)

### BlackList
- Stores blacklisted tokens with 3-day TTL

## Idempotency

Transactions use idempotency keys to prevent duplicate processing. Include the same `idempotencyKey` in multiple requests to safely retry.

## Security Notes

- Passwords are hashed with bcrypt (10 salt rounds)
- JWT tokens expire in 3 days
- Tokens are stored in HTTP-only cookies
- Rate limiting: 100 requests per 15 minutes
- Ledger entries cannot be modified or deleted

---

**Author**: Sayak Ghosh
**License**: ISC
