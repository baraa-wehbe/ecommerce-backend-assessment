# E-Commerce Backend Assessment

This README only covers how to get the project running on your machine.

## 1. Install what you need

Make sure you have these installed first:

- Node.js 18 or later
- npm
- XAMPP or MAMP

## 2. Install the project packages

Open a terminal in the project folder and run:

```bash
npm install
```

## 3. Create the `.env` file

Create a file named `.env` in the project root and add this:

```env
PORT=3000
NODE_ENV=development

DB_HOST=127.0.0.1
DB_PORT=3306
DB_NAME=E-Commerce-DB
DB_USER=root
DB_PASSWORD=

JWT_SECRET=replace_with_a_long_random_secret_value
JWT_EXPIRES_IN=1d
```

Notes:

- If you use XAMPP, the values above usually work as-is.
- If you use MAMP, `DB_PORT` is often `8889` and `DB_PASSWORD` is often `root`.
- Keep `DB_NAME` as `E-Commerce-DB` because that is the database created by the schema file.

## 4. Set up the database with XAMPP

1. Open XAMPP Control Panel.
2. Start `Apache` and `MySQL`.
3. Open `phpMyAdmin`.
4. Click `Import`.
5. Choose `src/sql/schema.sql`.
6. Run the import.

That file creates the `E-Commerce-DB` database for you, so you do not need to create it manually first.

## 5. Set up the database with MAMP

1. Start the MAMP servers.
2. Open `phpMyAdmin` from MAMP.
3. Click `Import`.
4. Choose `src/sql/schema.sql`.
5. Run the import.

If your MAMP database settings are different, update the values in `.env` before starting the app.

## 6. How to run the schema SQL file

The easiest way is through `phpMyAdmin`:

1. Open `phpMyAdmin`.
2. Click `Import`.
3. Select `src/sql/schema.sql`.
4. Click `Go`.

Once it finishes, the database and tables are ready.

## 7. Run the app

For development:

```bash
npm run dev
```

For a normal start:

```bash
npm start
```

The app will run at:

```text
http://localhost:3000
```

## 8. Swagger

After the server starts, open:

```text
http://localhost:3000/api-docs
```

That page has the Swagger documentation for the API.

## 9. Test the APIs with curl

You can test the API from the terminal after starting the app.
If you are using PowerShell, run each command on one line or replace `\` with a backtick.

Start with these in order:

### Health check

```bash
curl --request GET http://localhost:3000/health
```

### Signup

```bash
curl --request POST http://localhost:3000/signup \
  --header "Content-Type: application/json" \
  --data "{\"firstname\":\"Baraa\",\"lastname\":\"Wehbe\",\"username\":\"baraa_wehbe\",\"password\":\"StrongPass123\"}"
```

### Login

```bash
curl --request POST http://localhost:3000/login \
  --header "Content-Type: application/json" \
  --data "{\"username\":\"baraa_wehbe\",\"password\":\"StrongPass123\"}"
```

Copy the token from the login response and use it in the next requests:

```text
Authorization: Bearer YOUR_JWT_TOKEN
```

For the product requests below, use the `product_id` returned by the create product response. The examples use `1`.

### Create a product

```bash
curl --request POST http://localhost:3000/products \
  --header "Authorization: Bearer YOUR_JWT_TOKEN" \
  --header "Content-Type: application/json" \
  --data "{\"name\":\"Mechanical Keyboard\",\"description\":\"Hot-swappable keyboard with RGB lighting.\",\"sku\":\"KB-001\",\"cost\":40,\"price\":75,\"quantity\":50}"
```

### Get all products

```bash
curl --request GET http://localhost:3000/products \
  --header "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Get all products with filters, sorting, and pagination

```bash
curl --request GET "http://localhost:3000/products?page=1&limit=10&sort_by=profit_percentage&sort_order=desc&price=>=20&quantity=>=5" \
  --header "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Get one product by id

```bash
curl --request GET http://localhost:3000/products/1 \
  --header "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Update a product

```bash
curl --request PUT http://localhost:3000/products/1 \
  --header "Authorization: Bearer YOUR_JWT_TOKEN" \
  --header "Content-Type: application/json" \
  --data "{\"price\":80,\"quantity\":60}"
```

### Adjust inventory

```bash
curl --request PATCH http://localhost:3000/products/1/inventory-adjustments \
  --header "Authorization: Bearer YOUR_JWT_TOKEN" \
  --header "Content-Type: application/json" \
  --data "{\"quantity_change\":-2,\"source\":\"order\"}"
```

### Get inventory history

```bash
curl --request GET "http://localhost:3000/products/1/inventory-adjustments?order=desc" \
  --header "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Delete a product

```bash
curl --request DELETE http://localhost:3000/products/1 \
  --header "Authorization: Bearer YOUR_JWT_TOKEN"
```

## 10. Run the tests

To run the test suite once:

```bash
npm test
```

To run tests in watch mode:

```bash
npm run test:watch
```

If you also want a quick syntax check before testing:

```bash
npm run check:syntax
```

The tests are inside `src/tests`.
