# Kelsons Website

Company website for Kelsons (foundry machinery) with a product catalogue and an enquiry form.

- **Frontend:** React 19, Vite, React Router, Bootstrap, Axios
- **Backend:** Node.js, Express, MySQL (`mysql2`), Nodemailer, `express-rate-limit`
- **Database:** MySQL 8

Products are stored in MySQL and served by the API. Enquiries from the form are saved to MySQL and emailed to the company.

---

## Project structure

```
kelsons/
├── frontend/                       React + Vite app
│   ├── public/products/            Product images (product-1.jpg ...)
│   ├── src/
│   │   ├── api/client.js           Axios instance (reads VITE_API_URL)
│   │   ├── context/ProductsProvider.jsx   Loads product list once, shared by all components
│   │   ├── Components/             Header, Footer, Banner, ProductSlider, ProductCard ...
│   │   ├── pages/                  Home, ProductDetail, Enquiry
│   │   └── data/                   company.js, images.js
│   ├── .env                        VITE_API_URL
│   └── package.json
│
├── backend/                        Express API
│   ├── app.js                      Entry point
│   ├── routes/
│   │   ├── index.js                Mounts all routes under /api
│   │   ├── products.js             GET /api/products, GET /api/products/:id
│   │   └── enquiries.js            POST /api/enquiries
│   ├── middlewares/
│   │   ├── validateEnquiry.js      Input validation + honeypot
│   │   ├── rateLimiter.js          5 enquiries / 15 min / IP
│   │   ├── notFound.js             404 handler
│   │   └── errorHandler.js         Central error handler
│   ├── database/db.js              MySQL connection pool
│   ├── utils/mailer.js             Sends enquiry email (Gmail SMTP)
│   ├── .env                        Secrets (never commit)
│   └── package.json
│
├── database/
│   ├── schema.sql                  Creates database + 4 tables
│   └── seed_products.sql           Inserts the 4 products, bullets and spec tables
│
└── README.md
```

---

## Requirements

- Node.js 18 or newer
- MySQL 8
- A Gmail account with 2-Step Verification (for sending enquiry emails)

---

## Setup

### 1. Database

```bash
mysql -u root -p < database/schema.sql
mysql -u root -p < database/seed_products.sql
```

Check it worked:

```sql
USE kelsons;
SELECT COUNT(*) FROM products;         -- 4
SELECT COUNT(*) FROM product_points;   -- 31
SELECT COUNT(*) FROM product_tables;   -- 8
```

### 2. Backend

```bash
cd backend
cp .env.example .env      # then fill in the values (see below)
npm install
npm run dev               # http://localhost:5000
```

`backend/.env`:

```env
PORT=5000

DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=kelsons

# Frontend address(es) allowed to call the API, comma separated.
# Must match the browser address bar exactly (http/https, host, port).
CORS_ORIGIN=http://localhost:5173,http://127.0.0.1:5173

MAIL_HOST=smtp.gmail.com
MAIL_PORT=465
MAIL_USER=rbkkelsons@gmail.com
MAIL_PASS=                # Gmail App Password (16 letters), not your normal password
MAIL_TO=rbkkelsons@gmail.com

# Production only, when behind nginx / a hosting proxy:
# TRUST_PROXY=1
```

**Gmail App Password:** Google Account → Security → turn on 2-Step Verification → App passwords → create one → paste it as `MAIL_PASS` (no spaces).

### 3. Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev               # http://localhost:5173
```

`frontend/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

Restart the backend and the frontend whenever you change a `.env` file.

---

## API reference

Base URL: `http://localhost:5000/api`

| Method | Route | Description |
|---|---|---|
| GET | `/health` | Returns `{ "status": "ok" }` |
| GET | `/products` | List of active products: `id, title, short, image` |
| GET | `/products/:id` | One product with `description` (bullets) and `tables` (spec tables). 404 if not found |
| POST | `/enquiries` | Save an enquiry and email it to the company |

### POST /enquiries

Request body (JSON):

```json
{
  "name": "Ravi Patil",
  "phone": "+91 98221 12162",
  "email": "ravi@example.com",
  "company": "ABC Foundry",
  "product": "product-1",
  "message": "Need a 500 kg shot blast machine quote",
  "website": ""
}
```

- `name`, `phone`, `email`, `message` are required. `company` and `product` are optional. Leave `product` empty for a general enquiry.
- `website` is a hidden honeypot field. It must stay empty. If a bot fills it, the API pretends success and saves nothing.

Responses:

| Status | Meaning |
|---|---|
| 201 | Saved. `{ "message": "Enquiry sent" }` |
| 400 | Invalid input. Returns `{ message, errors: { field: "reason" } }`, or the product does not exist |
| 429 | More than 5 successful enquiries from one IP in 15 minutes |
| 500 | Server error |

The enquiry is saved to the database **before** the email is sent. If the email fails, the visitor still sees success and the row keeps `email_sent = 0`, so no enquiry is lost.

---

## Managing content

There is no admin panel yet. Use MySQL Workbench or phpMyAdmin.

### Enquiries

```sql
-- New enquiries
SELECT * FROM enquiries WHERE status = 'new' ORDER BY created_at DESC;

-- Mark as handled
UPDATE enquiries SET status = 'contacted' WHERE id = 12;

-- Saved but email failed: follow up manually
SELECT * FROM enquiries WHERE email_sent = 0;
```

### Products

```sql
-- Change text
UPDATE products SET short_text = 'New short line' WHERE id = 'product-2';

-- Hide or show a product on the website
UPDATE products SET is_active = 0 WHERE id = 'product-4';

-- Change slider / menu order
UPDATE products SET sort_order = 1 WHERE id = 'product-3';
```

To add a product: insert a row in `products`, its bullets in `product_points`, and its spec tables in `product_tables` (`headers` and `table_rows` are JSON arrays), then put the image in `frontend/public/products/`.

---

## Deployment

1. **Database:** run `schema.sql` and `seed_products.sql` on the production MySQL. Create a separate MySQL user with access to the `kelsons` database only, instead of using `root`.
2. **Backend:** copy `backend/` to the server, create `.env` with production values, then:
   ```bash
   npm install --omit=dev
   npm install -g pm2
   pm2 start app.js --name kelsons-api
   ```
   Set `CORS_ORIGIN` to your live domain(s), for example `https://www.kelsonsgroup.com,https://kelsonsgroup.com`. Set `TRUST_PROXY=1` if the API runs behind nginx.
3. **Frontend:** set `VITE_API_URL` to the live API address (for example `https://api.kelsonsgroup.com/api`), then:
   ```bash
   npm run build
   ```
   Upload the `dist/` folder to your web host. Configure the host to serve `index.html` for all routes (needed for React Router, so `/product/product-1` works on refresh).
4. Use HTTPS for both the site and the API.

---

## Troubleshooting

| Problem | Check |
|---|---|
| **CORS error** in the browser console | `CORS_ORIGIN` must match the address bar exactly. Restart the backend after editing `.env`. Vite may have moved to port 5174 |
| Products do not load | Is the backend running? Open `/api/products` directly. Check `VITE_API_URL` and restart Vite |
| `Server error` from the API | Read the backend terminal. Usually a wrong DB password or database name in `.env` |
| Enquiry saved but no email (`email_sent = 0`) | Wrong `MAIL_PASS`. It must be a Gmail App Password and 2-Step Verification must be on |
| `429 Too many enquiries` | The rate limit is 5 per 15 minutes per IP. Wait or restart the backend when testing |
| Product page 404 after refresh in production | The host must route all paths to `index.html` |

Quick CORS check without a browser:

```bash
curl -i -H "Origin: http://localhost:5173" http://localhost:5000/api/health
```

The response should include `Access-Control-Allow-Origin: http://localhost:5173`.

---

## Security notes

- Never commit `.env` files. Both are listed in `.gitignore`.
- Mail credentials and the database password exist only on the backend. The browser never sees them.
- All database queries use parameters (`?`), and the enquiry email escapes HTML, so visitor input cannot inject SQL or markup.
- The old EmailJS service is no longer used. Delete or disable it in the EmailJS dashboard.