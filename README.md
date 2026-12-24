
# MediBook – Backend API

This repository contains the backend API for MediBook, a doctor appointment booking platform.

The backend manages authentication, doctor profiles, appointments, payments, role-based access, and dashboard statistics.

## Live Links

- **Live Backend:** https://medibook-server.vercel.app/
- **Live Client:**  https://medibook-three-lake.vercel.app/
- **Server Repository:** https://github.com/Eva-004/medibook-server
- **Client Repository:** https://github.com/Eva-004/medibook

## User Roles

MediBook supports three roles:

### Patient
- View doctors and their profiles.
- Book appointments.
- Pay for approved appointments.
- View personal appointments and payment history.

### Doctor
- Create and update doctor profiles.
- Manage availability.
- View appointment requests.
- Approve or reject appointments.
- Complete approved appointments.

### Admin
- View all users.
- Update user roles.
- Block and unblock users.
- View all payments and revenue statistics.

## Backend Features

- Better Auth authentication.
- Email/password and Google login.
- Session-based authentication middleware.
- Role-based authorization middleware.
- Doctor profile APIs.
- Appointment management APIs.
- Appointment availability validation.
- Prevention of duplicate active bookings for the same doctor, date, and time slot.
- Stripe Checkout session creation.
- Stripe webhook payment verification.
- Payment history APIs.
- Admin user management.
- Admin payment management.
- Role-based dashboard statistics.
- MongoDB database integration.

## Technology Stack

- Node.js
- Express.js
- TypeScript
- MongoDB Native Driver
- Better Auth
- Stripe
- Zod
- React Hook Form

## Project Structure

```text
src/
├── config/
├── controllers/
├── middleware/
├── models/
├── routes/
├── services/
├── types/
├── validations/
└── server.ts
```

## API Routes

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/doctors` | Get doctors |
| GET | `/api/doctors/:id` | Get doctor details |
| GET | `/api/doctors/profile/me` | Get logged-in doctor's profile |
| POST | `/api/doctors/profile` | Create doctor profile |
| PATCH | `/api/doctors/profile` | Update doctor profile |
| POST | `/api/appointments` | Book appointment |
| GET | `/api/appointments` | Get appointments |
| PATCH | `/api/appointments/:id/status` | Update appointment status |
| POST | `/api/payments/checkout/:appointmentId` | Create Stripe Checkout session |
| GET | `/api/payments/history` | Get payment history |
| POST | `/api/stripe/webhook` | Handle Stripe webhook |
| GET | `/api/admin/users` | Get all users |
| PATCH | `/api/admin/users/:id/role` | Update user role |
| PATCH | `/api/admin/users/:id/block` | Block or unblock user |
| GET | `/api/admin/payments` | Get all payments |
| GET | `/api/dashboard` | Get role-based dashboard statistics |

## Authentication and Authorization

MediBook uses Better Auth to handle email/password and Google authentication.

The backend verifies the user's session using authentication middleware before allowing access to protected APIs.

Role-based middleware restricts access to specific resources:

- `requireAuth`: Checks whether the user is authenticated and not blocked.
- `requireDoctor`: Allows only doctors.
- `requireAdmin`: Allows only admins.

The frontend sends session cookies with private API requests.

**Authentication note:** The current implementation uses Better Auth session-based authentication rather than a custom JWT authentication system.

## Appointment Booking Rules

The backend validates appointment requests before saving them.

- The doctor must have a valid profile.
- The selected date must be in the future.
- The selected day must be available.
- The selected time slot must be available.
- An active appointment cannot already exist for the same doctor, date, and time slot.

A unique MongoDB index helps prevent duplicate active bookings.

## Payment Integration

MediBook uses Stripe Checkout in sandbox/test mode.

Payment flow:

1. Patient requests a checkout session for an approved appointment.
2. Backend creates a Stripe Checkout session.
3. Patient completes payment on Stripe.
4. Stripe sends a webhook event to the backend.
5. Backend verifies the webhook signature.
6. Payment and appointment records are updated in MongoDB.

The payment is not marked as successful based only on the frontend redirect.

## Environment Variables

Create a `.env` file in the server root directory:

```env
PORT=5000
NODE_ENV=development

CLIENT_URL=http://localhost:3000

MONGODB_URI=your_mongodb_connection_string
DB_NAME=medibook

BETTER_AUTH_SECRET=your_better_auth_secret
BETTER_AUTH_URL=http://localhost:5000

GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret

STRIPE_SECRET_KEY=your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=your_stripe_webhook_secret
```

Never commit the `.env` file or expose secret keys in the frontend.

## Installation and Setup

```bash
# Clone the repository
git clone https://github.com/Eva-004/medibook-server.git

# Go to the project directory
cd medibook-server

# Install dependencies
npm install

# Start development server
npm run dev
```

The backend runs at:

http://localhost:5000

## Test Login Credentials

### Admin
- Email: admin@gmail.com
- Password: Admin1234

### Doctor
- Email: doctor@gmail.com
- Password: Doctor1234

### Patient
- Email: test@gmail.com
- Password: Test1234

## Design Decision

I used the MongoDB Native Driver instead of Mongoose to work directly with MongoDB collections and queries.

I separated the backend into routes, controllers, services, models, and validations to keep API handling, business logic, and database operations organized and easier to maintain.

## Author

**Foreda Jannat Eva**

CSE Student | Full-Stack Web Developer
