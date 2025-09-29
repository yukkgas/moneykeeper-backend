# Money Keeper Backend

This is the backend for a personal finance tracking application called Money Keeper. It provides a RESTful API for managing users, authentication, and transactions.

## Technologies Used

- [NestJS](https://nestjs.com/) - A progressive Node.js framework for building efficient, reliable and scalable server-side applications.
- [Prisma](https://www.prisma.io/) - A next-generation ORM for Node.js and TypeScript.
- [PostgreSQL](https://www.postgresql.org/) - A powerful, open source object-relational database system.
- [JWT](https://jwt.io/) - For handling authentication using JSON Web Tokens.
- [TypeScript](https://www.typescriptlang.org/) - A typed superset of JavaScript that compiles to plain JavaScript.

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/en/) (v22.x or higher)
- [npm](https://www.npmjs.com/)
- [Docker](https://www.docker.com/) (for running a PostgreSQL database)

### Installation

1.  Clone the repository:
    ```bash
    git clone https://github.com/yukkgas/moneykeeper-backend
    cd moneykeeper-backend
    ```

2.  Install the dependencies:
    ```bash
    npm install
    ```

3.  Set up the environment variables. Create a `.env` file in the root of the project and add the following variables:

    ```env
    # The connection string for your PostgreSQL database
    DATABASE_URL="postgresql://user:password@localhost:5432/mydb?schema=public"

    # JWT secrets (generate strong, random strings for these)
    JWT_ACCESS_SECRET=your-access-secret
    JWT_REFRESH_SECRET=your-refresh-secret

    # Optional: JWT expiration times
    JWT_ACCESS_EXPIRATION_TIME=15m
    JWT_REFRESH_EXPIRATION_TIME=7d
    ```

4.  Run the database migrations to create the necessary tables:
    ```bash
    npx prisma migrate dev
    ```

### Running the Application

To start the application in development mode with hot-reloading:

```bash
npm run start:dev
```

The application will be running on `http://localhost:3000` by default.

## API Endpoints

All endpoints are prefixed with `/api`.

### Authentication

-   `POST /auth/register` - Register a new user.
    -   **Body:** `{ "email": "user@example.com", "password": "password123", "name": "John Doe" }`
-   `POST /auth/login` - Log in an existing user.
    -   **Body:** `{ "email": "user@example.com", "password": "password123" }`
    -   **Response:** Sets `accessToken` and `refreshToken` in HTTP-only cookies.
-   `POST /auth/logout` - Log out the user.
    -   **Requires:** Valid `refreshToken`.
-   `POST /auth/refresh` - Refresh the access token.
    -   **Requires:** Valid `refreshToken`.
-   `GET /auth/profile` - Get the current user's profile.
    -   **Requires:** Valid `accessToken`.

### Transactions

-   `POST /transaction/create` - Create a new transaction.
    -   **Requires:** Valid `accessToken`.
    -   **Body:** `{ "amount": 100, "type": "INCOME" | "EXPENSE", "category": "Salary", "description": "Monthly salary" }`
-   `GET /transaction/my` - Get all transactions for the current user.
    -   **Requires:** Valid `accessToken`.
-   `DELETE /transaction/:id` - Delete a specific transaction.
    -   **Requires:** Valid `accessToken`.

## Project Structure

```
.
├── prisma/                # Prisma schema and migrations
├── src/
│   ├── common/            # Common modules (hashing, etc.)
│   ├── config/            # Application configuration
│   ├── modules/           # Core feature modules
│   │   ├── auth/          # Authentication logic
│   │   ├── token/         # Token management
│   │   ├── transaction/   # Transaction logic
│   │   └── user/          # User management
│   ├── main.ts            # Application entry point
│   └── prisma/            # Prisma service
├── .env.example           # Example environment variables
├── package.json           # Project dependencies and scripts
└── tsconfig.json          # TypeScript configuration
```