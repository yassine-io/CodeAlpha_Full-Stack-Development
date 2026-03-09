# E-commerce Multi-Vendor Marketplace

This is a complete, full-stack E-commerce & Multi-Vendor Marketplace application. It allows users to register, log in, browse products, add them to their cart, and checkout. Additionally, any registered user can become a seller and upload their own products with images.

## Project Structure

The project has been separated into two main directories:
- `ecommerce-frontend`: An Angular-based Single Page Application (UI/UX).
- `ecommerce-backend`: A Spring Boot REST API with Spring Security, JWT authentication, and a PostgreSQL database.

## Prerequisites

Before running the application, make sure you have the following installed on your machine:
- **Node.js** (v18 or higher) and **npm**
- **Java Development Kit (JDK 17)**
- **PostgreSQL** (running on port 5432)

## PostgreSQL Database Setup

1. Open your PostgreSQL server.
2. Create a new database named `ecommerce`.
   ```sql
   CREATE DATABASE ecommerce;
   ```
3. Update the database credentials in `ecommerce-backend/src/main/resources/application.properties` if your PostgreSQL username or password is different from the default (`postgres` / `postgres`).

---

## How to Run the Backend (Spring Boot)

1. Open a terminal and navigate to the `ecommerce-backend` directory:
   ```bash
   cd ecommerce-backend
   ```
2. Run the application using the Maven wrapper:
   ```bash
   ./mvnw spring-boot:run
   ```
3. The backend server will start on `http://localhost:8080`.
   - The database tables will be created automatically (thanks to Hibernate `update` mode).
   - Uploaded images will be saved in the `ecommerce-backend/uploads` directory.

---

## How to Run the Frontend (Angular)

1. Open a **new** terminal and navigate to the `ecommerce-frontend` directory:
   ```bash
   cd ecommerce-frontend
   ```
2. Install the necessary dependencies:
   ```bash
   npm install
   ```
3. Start the Angular development server:
   ```bash
   npm start
   ```
4. Open your web browser and navigate to:
   **`http://localhost:4200`**

## Testing the Marketplace

1. **Create an account** via the "Sign Up" page.
2. Go to the **Seller Dashboard** ("Mes Ventes" or "Vendre" depending on the language) to upload your first product with an image.
3. Your product will instantly be available on the global storefront for others to see and purchase.
4. Add items to your Cart and proceed to Checkout to simulate a transaction.
