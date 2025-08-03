# E-Commerce Store

This project contains:
- **Go Backend**: RESTful API using Gin, Gorm, and Ginkgo for testing.
- **React Frontend**: Built with Vite and TypeScript.

## Backend Features
- User signup/login (JWT authentication)
- Add items to cart
- Place orders
- List users, items, carts, and orders

## Frontend Features
- Login screen
- Item listing and add to cart
- Cart and order history (window.alert for notifications)
- Checkout flow

## Getting Started

### Backend
1. Ensure Go is installed and available in PATH.
2. Install dependencies:
   ```
   go get github.com/gin-gonic/gin github.com/jinzhu/gorm github.com/onsi/ginkgo/ginkgo
   ```
3. Run the backend server:
   ```
   go run main.go
   ```

### Frontend
1. Install dependencies:
   ```
   npm install
   ```
2. Start the frontend:
   ```
   npm run dev
   ```

---

For more details, see `.github/copilot-instructions.md`.
