## Inventory Search & Inventory Database System

A production-grade inventory search and reporting system built with:

- **Backend**: Node.js, Express, Mongoose, MongoDB
- **Frontend**: React (Vite), Tailwind CSS, Axios

The UI is a dark SaaS-style interface inspired by a flash-sale dashboard, with live search across suppliers, categories, and price ranges.

---

### Running the project

- **Prerequisites**: Node.js 18+, MongoDB 6+

1. **Configure environment**

   Create `.env` in the project root:

   ```bash
   PORT=4000
   MONGODB_URI=mongodb://localhost:27017/inventory_db
   CLIENT_ORIGIN=http://localhost:5173
   ```

   For MongoDB Atlas (cloud), use:
   ```bash
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/inventory_db
   ```

2. **Install dependencies**

   ```bash
   npm install
   cd frontend
   npm install
   ```

3. **Start MongoDB** (if running locally)

   ```bash
   # On Windows (if installed as service, it should auto-start)
   # Or use MongoDB Compass GUI
   
   # On macOS/Linux
   mongod
   ```

4. **Seed the database**

   ```bash
   npm run seed
   ```

5. **Run backend and frontend in development**

   In two terminals:

   ```bash
   # Terminal 1 (backend)
   npm run dev:server

   # Terminal 2 (frontend)
   cd frontend
   npm run dev
   ```

   Or run both together:
   ```bash
   npm run dev
   ```

---

## Backend Architecture

- `config/` – Mongoose/MongoDB connection (`database.js`)
- `models/` – `Supplier` and `Inventory` Mongoose schemas with references
- `controllers/` – Request handlers for suppliers, inventory, search, and grouping
- `routes/` – Versioned API routes mounted under `/api`
- `middleware/` – Centralized validation and error handling
- `seed/` – Database seeding script with realistic data
- `utils/` – `asyncHandler` wrapper for clean async/await controllers

### Models & relationships

- **Supplier**
  - `_id` (MongoDB ObjectId, auto-generated)
  - `name` (string, required)
  - `city` (string, required)
- **Inventory**
  - `_id` (MongoDB ObjectId, auto-generated)
  - `supplier_id` (ObjectId reference → `Supplier._id`)
  - `product_name` (string, required)
  - `category` (string, required)
  - `quantity` (number, integer, `>= 0` validation)
  - `price` (number, `> 0` validation)

Relationships:

- `Inventory.supplier_id` references `Supplier._id` using Mongoose `ref: 'Supplier'`
- Population is used via `.populate('supplier_id', 'name city')` to join supplier data

Validation for `quantity` and `price` is enforced at both:

- **Schema-level** via Mongoose validators (`min: 0` for quantity, `min: 0.01` for price)
- **Request-level** via `express-validator` on `POST /inventory`

---

## APIs

Base path: `/api`

### Search API: `GET /api/search`

**Query params:**

- `q` – partial product name (case-insensitive)
- `category` – category name
- `minPrice` – minimum price (inclusive)
- `maxPrice` – maximum price (inclusive)
- `limit` – page size (default `50`, max `100`)
- `offset` – pagination offset (default `0`)

**Behavior & search logic:**

- A **dynamic MongoDB query object** is built based on provided filters.
- `q`:
  - Whitespace is trimmed; empty strings are ignored.
  - Case-insensitive search is implemented using MongoDB regex:

    ```js
    query.product_name = { $regex: q.trim(), $options: 'i' };
    ```

  - This performs a case-insensitive pattern match on `product_name`.
- `category`:
  - When present, adds `query.category = category.trim()` (exact match).
- `minPrice` / `maxPrice`:
  - Validated with `express-validator` (`>= 0`).
  - If both are provided and `minPrice > maxPrice`, the API returns:

    ```json
    {
      "success": false,
      "message": "Invalid price range: minPrice cannot be greater than maxPrice"
    }
    ```

  - Otherwise, they are combined into a MongoDB range query:

    ```js
    query.price = { $gte: min, $lte: max };
    ```

- If **no filters** are supplied (empty query object), the MongoDB query is `{}`, so **all inventory documents** are returned.
- Results are sorted by `product_name` ascending for predictable UX.
- The query:
  - Populates the related `Supplier` (id, name, city) using `.populate('supplier_id', 'name city')`.
  - Selects a focused set of fields: `product_name`, `category`, `quantity`, `price`, `supplier_id`.

**Response:**

```json
{
  "success": true,
  "count": 15,
  "data": [
    {
      "id": "507f1f77bcf86cd799439011",
      "product_name": "Wireless Noise-Canceling Headphones",
      "category": "Electronics",
      "quantity": 25,
      "price": 199.99,
      "supplier_id": "507f191e810c19729de860ea",
      "supplier": {
        "id": "507f191e810c19729de860ea",
        "name": "Nova Supplies",
        "city": "New York"
      }
    }
  ]
}
```

### Supplier APIs

- **`POST /api/suppliers`**

  Create a new supplier.

  - Validation:
    - `name`: required, non-empty string
    - `city`: required, non-empty string
  - On success returns `{ success: true, data: { id, name, city } }` with `201 Created`.

### Inventory APIs

- **`POST /api/inventory`**

  Create an inventory item.

  - Validation via `express-validator`:
    - `supplier_id`: MongoDB ObjectId, **must reference an existing supplier**
      - Async custom validator calls `Supplier.findById(value)`; rejects if not found.
    - `product_name`: required string
    - `category`: required string
    - `quantity`: integer `>= 0`
    - `price`: float `> 0`
  - On success returns `{ success: true, data: { ...inventory } }` with `201 Created`.

- **`GET /api/inventory`**

  - Returns all inventory with supplier populated.
  - Response:

    ```json
    {
      "success": true,
      "count": 15,
      "data": [ /* inventory with supplier */ ]
    }
    ```

### Advanced Grouped Query: `GET /api/inventory/grouped`

**Goal:** Group inventory by supplier and sort suppliers by **total inventory value** (`quantity × price`).

Implementation:

- Uses MongoDB aggregation pipeline:

  ```js
  Inventory.aggregate([
    {
      $group: {
        _id: '$supplier_id',
        total_value: {
          $sum: { $multiply: ['$quantity', '$price'] }
        }
      }
    },
    {
      $sort: { total_value: -1 }
    }
  ])
  ```

- For each supplier group:
  - Fetches supplier details using `Supplier.findById(group._id)`
  - Fetches all inventory items for that supplier
  - Combines into response with `items` array

**Response format:**

```json
[
  {
    "supplier_id": "507f191e810c19729de860ea",
    "supplier_name": "Zenith Wholesale",
    "total_value": 123456.78,
    "items": [
      {
        "id": "507f1f77bcf86cd799439011",
        "product_name": "Portable SSD 1TB",
        "category": "Storage",
        "quantity": 30,
        "price": 139.99
      }
      // ...
    ]
  }
]
```

---

## Why MongoDB + Mongoose?

- **Flexible schema** – Inventory and supplier data can evolve without rigid migrations; schema validation is enforced at the application layer via Mongoose.
- **Document model** – Natural fit for product catalogs where each inventory item is a self-contained document with embedded references.
- **Powerful querying** – MongoDB's query language supports regex, range queries, and aggregation pipelines for complex analytics.
- **Horizontal scalability** – MongoDB sharding enables distribution across multiple servers as data grows.
- **Mongoose ODM**:
  - Provides schema validation, middleware hooks, and type casting.
  - Encodes domain rules (e.g., `price > 0`) at the model layer.
  - Keeps controllers concise with `.populate()` for references.
  - Supports indexes for performance optimization.

---

## Indexing Strategy

To keep search and reporting performant as data grows, the following indexes are recommended:

1. **Text index on `inventory.product_name`**

   - Optimizes regex queries on product names used in `/search`.
   - Created automatically in the schema:

     ```js
     inventorySchema.index({ product_name: 'text' });
     ```

   - For advanced full-text search, consider MongoDB's `$text` operator with `$search`.

2. **Index on `inventory.supplier_id`**

   - Speeds up:
     - Population joins between `inventory` and `suppliers`.
     - The grouped query that aggregates by `supplier_id`.

   - Created automatically in the schema:

     ```js
     inventorySchema.index({ supplier_id: 1 });
     ```

3. **Composite index on `category` + `price`**

   - Supports queries that filter on price ranges **and** category, as done in `/search`.
   - Created automatically in the schema:

     ```js
     inventorySchema.index({ category: 1, price: 1 });
     ```

   - Ordering (`category, price`) is chosen so that:
     - Filtering by `category` and `price` range can efficiently use the index.

**Note:** Indexes are automatically created when the models are first used. For production, consider creating them explicitly in a migration script or during application startup.

---

## Performance & Scalability

### 1. Pagination

Even though the basic implementation already includes `limit` and `skip`, for large datasets:

- Enforce **reasonable maximum limits** (e.g., `limit <= 100`).
- Consider **keyset pagination** (cursor-based) instead of skip for:
  - Very large collections.
  - Stable sorting (e.g., by `_id` or `product_name`).

Example keyset approach:

- Instead of `skip(offset)`, use `find({ _id: { $gt: lastSeenId } }).sort({ _id: 1 }).limit(50)`.

### 2. Caching (Redis)

For heavy search traffic with relatively stable inventory:

- Use **Redis** as a query result cache:

  - Cache popular search results (e.g., `q + category + min/maxPrice` combinations) using a normalized cache key.
  - Store JSON-serialized result sets with a short TTL (e.g., 30–120 seconds).

- Benefits:

  - Offloads repetitive read queries from MongoDB.
  - Reduces tail latency under load.

- Implementation sketch:

  - Before hitting MongoDB in the `/search` controller:
    - Compute a cache key from sanitized query params.
    - Attempt `GET` from Redis; return cached result if present.
    - On miss, query MongoDB, then `SETEX` in Redis.

### 3. Full-text search

For large catalogs where regex queries become slow:

- Use MongoDB **text indexes** with `$text` operator:

  ```js
  // In schema
  inventorySchema.index({ product_name: 'text', category: 'text' });

  // In query
  Inventory.find({ $text: { $search: searchTerm } })
  ```

- Or consider **Atlas Search** (MongoDB Atlas) for advanced full-text search with relevance scoring.

### 4. Additional optimizations

- **Connection pooling**: Mongoose manages connection pools automatically; configure `maxPoolSize` in connection options for high concurrency.
- **Selective fields**: The search endpoint uses `.select()` to return only needed fields, reducing bandwidth and memory overhead.
- **Lean queries**: Using `.lean()` returns plain JavaScript objects instead of Mongoose documents, improving performance for read-heavy operations.
- **Async error handling**: Centralized `errorHandler` and `asyncHandler` keep the codebase robust and debuggable.

---

## Frontend Architecture & UX

- `components/`
  - `Hero` – centered hero section with the flash-sale branding, title, and primary CTA.
  - `FiltersBar` – debounced search input, category dropdown, min/max price fields, and search button.
  - `ResultsTable` – responsive, animated table with loading, empty, and error states.
- `pages/`
  - `InventorySearchPage` – orchestrates filters, debounced search, and rendering of result components.
- `services/`
  - `api` – Axios instance configured with `VITE_API_BASE_URL` (defaulting to `http://localhost:4000/api`).
- `hooks/`
  - `useDebouncedValue` – 500ms debouncer used to throttle search requests.

### Debounced search behavior

- Filter state lives in `InventorySearchPage`.
- `useDebouncedValue(filters, 500)` produces a debounced snapshot of all filters.
- A `useEffect` watches `debouncedFilters` and calls the search API whenever:
  - The user pauses typing for **500ms**.
  - Category or price filters change and settle for 500ms.
- The **Search** button in both the hero and filter bar triggers an immediate search using the current filters.

### UI/UX details

- **Dark theme & layout**
  - `bg-gradient-to-b from-slate-950 via-slate-950 to-slate-900` across the viewport.
  - Glassmorphism cards: `bg-slate-900/70`, `border-slate-800/70`, `backdrop-blur-xl`, `shadow-soft-xl`.
  - Typography uses slate tones with yellow (`#facc15`) accents.

- **Hero section**
  - Badge: "LIVE FLASH SALES" with lightning icon and pill-shaped container.
  - Title: "Limited stock, lightning deals".
  - Subtitle explains the inventory search and reservation semantics.
  - Primary CTA:
    - Rounded full yellow button, soft shadow, hover transitions.

- **Filters**
  - Smooth hover and focus animations.
  - Inputs styled consistently with the dark theme.
  - Explicit labels for accessibility and clarity.

- **Results**
  - Responsive table with:
    - Product, category, supplier, quantity, and price.
  - Loading state:
    - Inline spinner and "Loading live products..." message.
  - Empty state:
    - Soft card with explanatory text.
  - Error state:
    - Red-tinted alert card with error message from API.

---

## Error Handling & Standards

- **Centralized error middleware**:
  - `notFoundHandler` → returns 404 JSON for unknown routes.
  - `errorHandler` → logs error and returns a consistent JSON shape:

    ```json
    {
      "success": false,
      "message": "Internal server error"
    }
    ```

- **Async handler**:
  - `asyncHandler(fn)` wraps controllers to avoid repetitive `try/catch`.

- **Validation middleware**:
  - `validate(validations)` runs an array of `express-validator` checks and:
    - Short-circuits with a `400` response if any validation fails.
    - Responds with:

      ```json
      {
        "success": false,
        "message": "Validation failed",
        "errors": [ /* field-level errors */ ]
      }
      ```

- **CORS**:
  - Configured via the `cors` package using `CLIENT_ORIGIN` from `.env`, defaulting to `http://localhost:5173`.

---

This codebase is designed to be **clean, scalable, and interview-ready**, demonstrating:

- Clear separation of concerns (config, models, controllers, routes, middleware, frontend services).
- Solid validation and error handling patterns.
- Practical MongoDB usage with Mongoose for both search and analytics-style aggregation.
