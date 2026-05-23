# HerelyRequest Backend - "Request Access" System

A production-ready, highly secure, and clean architecture-based Node.js backend for a **"Request Access"** system. Built with **Express**, **TypeScript**, **Zod**, and **MongoDB (Mongoose)**.

---

## Features

* **Strict Input Validation & Sanitization:** Uses **Zod** schemas to validate and sanitize JSON payloads, ensuring correct data formats, preventing blank spaces, and blocking unauthorized key injection.
* **Duplicate Email Detection:** Prevents duplicate submissions by querying email addresses and returning proper conflict error responses.
* **Clean Architecture Design:** Isolates routes, request validation, business logic/controllers, database schemas, and configuration boundaries.
* **Global Error boundary:** Intercepts unhandled synchronous and asynchronous exceptions to guarantee a highly stable service that never crashes.
* **Comprehensive Test Suite:** Contains full integration tests using **Jest** and **Supertest** mocking Mongoose interactions so they run in any sandbox environment.

---

## Directory Structure

```
HerelyRequest/
├── prisma/                 # (Optional) Not used; decoupled schema preserved if needed
├── src/
│   ├── config/             # Config loader and validation schema (dotenv, zod)
│   ├── core/               # Domain entities and contracts (IAccessRequestRepository)
│   │   ├── entities/       # Domain objects (AccessRequest)
│   │   └── repositories/   # Interface definition
│   ├── infrastructure/     # External integrations (Mongoose, Express, middlewares)
│   │   ├── database/       # Mongoose models and repository implementation
│   │   ├── webserver/      # Express framework layer (app setup, routes, controllers)
│   │   │   ├── controllers/# Route handlers (AccessRequestController)
│   │   │   ├── middlewares/# Validation, error handler
│   │   │   └── routes/     # Routing declarations
│   │   └── app.ts          # Express Application configuration
│   └── index.ts            # Entrypoint
├── tests/                  # Integration tests (Jest + Supertest)
├── .env.example            # Environment template
├── .env                    # Local environment config
├── tsconfig.json           # TypeScript configuration
├── package.json            # Node.js dependencies & scripts
└── README.md               # Setup & running instructions
```

---

## Setup & Installation

### 1. Prerequisites
* [Node.js](https://nodejs.org/) (v18 or higher recommended)
* [MongoDB](https://www.mongodb.com/try/download/community) (Local server running on port `27017` or a MongoDB Atlas URI)

### 2. Clone/Move to Directory
Ensure you are in the project folder:
```bash
cd C:\Users\SSD\Desktop\Agrati\HerelyRequest
```

### 3. Install Dependencies
Install required production and development packages:
```bash
npm install
```

### 4. Configure Environment Variables
Copy the template `.env.example` into a new `.env` file:
```bash
copy .env.example .env
```
Inside `.env`, adjust the variables as needed:
```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/herely_requests
```

---

## Running the Application

### Development Mode (with hot-reloading)
Start the hot-reloading development server:
```bash
npm run dev
```
The server will start up, validate the `.env` variables, connect to your MongoDB instance, and listen on the configured port.

### Production Build & Execution
Compile the TypeScript code and run the production-built JavaScript files:
```bash
# Compile TypeScript to /dist
npm run build

# Start the compiled application
npm run start
```

---

## Running Tests

Run the automated integration test suite using Jest and Supertest (runs without requiring a live MongoDB server):
```bash
npm run test
```

---

## API Documentation

### 1. Submit Request Access
Submits a new early access request.

* **URL:** `/api/request-access`
* **Method:** `POST`
* **Headers:** `Content-Type: application/json`
* **Request Body Schema:**
  ```json
  {
    "name": "string (required, trimmed, non-empty)",
    "email": "string (required, trimmed, valid email format)",
    "company": "string (optional, trimmed)",
    "reason": "string (optional, trimmed)"
  }
  ```

#### Example Request (curl):
```bash
curl -X POST http://localhost:5000/api/request-access \
  -H "Content-Type: application/json" \
  -d '{"name": "John Doe", "email": "john@example.com", "company": "Acme", "reason": "Interested in early access"}'
```

#### Example Request (PowerShell):
```powershell
$body = @{
    name = "John Doe"
    email = "john@example.com"
    company = "Acme"
    reason = "Interested in early access"
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:5000/api/request-access" -Method Post -Body $body -ContentType "application/json"
```

#### Success Response (201 Created):
```json
{
  "success": true,
  "message": "Request access submitted successfully."
}
```

#### Error Response - Duplicate Submission (409 Conflict):
Returned if the email address has already submitted a request.
```json
{
  "success": false,
  "message": "Access request already submitted."
}
```

#### Error Response - Validation Failed (400 Bad Request):
Returned for invalid emails, missing required parameters, or extra payload arguments.
```json
{
  "success": false,
  "message": "Validation failed.",
  "errors": [
    {
      "field": "email",
      "message": "Please provide a valid email address."
    }
  ]
}
```
