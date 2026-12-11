# ✨ Shoba Collection

<h1 align="center">💎 Shoba Collection</h1>

<p align="center">
  <img src="https://i.postimg.cc/FzD2TwMY/Shoba-Collection-Luxury-Emblem.png" alt="Shoba Collection logo" width="220" />
</p>

<p align="center">
  <strong>A graceful home for a carefully curated jewellery collection.</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js" />
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=for-the-badge&logo=tailwindcss" />
  <img src="https://img.shields.io/badge/Supabase-PostgreSQL-3FCF8E?style=for-the-badge&logo=supabase" />
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Status-Active-success?style=flat-square" />
  <img src="https://img.shields.io/badge/Platform-Web-orange?style=flat-square" />
  <img src="https://img.shields.io/badge/Storage-Cloud%20%26%20Local-blueviolet?style=flat-square" />
</p>

---

## 🌸 About the Project

**Shoba Collection** is a modern jewellery catalogue platform designed to bring elegance and simplicity to jewellery browsing and inventory management.

Featuring a beautiful customer-facing storefront and a secure administration workspace, the application makes it easy to explore jewellery collections, manage product images, organise suppliers, track costs, and maintain structured product codes.

From browsing exquisite collections to managing thousands of catalogue images, Shoba Collection brings everything together in one place.

---

## 💖 Features & Highlights

### 🛍️ Customer Storefront

An elegant shopping experience designed for effortless jewellery discovery.

- 💎 Browse jewellery collections with category-based filtering.
- 🔍 Search products by name, product code, or category.
- 🔤 Case-insensitive search functionality.
- 🎨 Explore product images, categories, and unique product codes.
- 💰 Display retail prices directly on product listings.
- 🛒 View detailed product information and add eligible products to the shopping cart.
- 🏠 Easy navigation with a dedicated home experience.

### 🔐 Admin Workspace

A protected dashboard for managing the entire jewellery catalogue.

- 🔑 Secure admin authentication at `/admin`.
- 📊 Dashboard displaying inventory statistics and recent uploads.
- 🖼️ Upload and manage catalogue images.
- 🏷️ Assign categories and organise product codes.
- 🏭 Manage suppliers directly through the upload interface.
- 💵 Track original costs, retail prices, and profit.
- 🔎 Search and filter inventory by product code and category.
- ✏️ Edit and remove existing catalogue entries.
- 🔢 Automatically generate sequential product codes.

### 📈 Inventory & Cost Management

Keep product information structured and accessible.

- Track original purchase costs.
- Maintain retail selling prices.
- Calculate product-level profit.
- Organise products by category.
- Associate products with their respective suppliers.
- Monitor inventory totals and recent uploads.

### ☁️ Flexible Storage Architecture

Choose between cloud-powered storage and local development.

- 🟢 Supabase PostgreSQL for hosted catalogue data.
- 🖼️ Supabase Storage for product images.
- 💻 Local JSON and filesystem fallback.
- 🔄 Separate storage implementations for development and production.

---

## 🛠️ Technology Stack

| Technology | Purpose |
|:---|:---|
| ⚛️ React 19 | Component-based user interface |
| ▲ Next.js 16 | Full-stack application framework |
| 🎨 Tailwind CSS 4 | Responsive styling |
| 🐘 PostgreSQL | Relational database |
| 🟢 Supabase | Database and image storage |
| 🔐 Admin Authentication | Protected administration |
| 📁 JSON & Filesystem | Local development storage |
| 📦 npm | Dependency management |

---

## 🚀 Getting Started

Follow these steps to run Shoba Collection locally.

### 📋 Prerequisites

Make sure you have the following installed:

- [Node.js](https://nodejs.org/) — Current supported LTS version.
- npm — Node package manager.
- [Git](https://git-scm.com/) — For source control.

### 1️⃣ Clone the Repository

```bash
git clone <your-repository-url>
cd <repository-folder>
```

### 2️⃣ Install Dependencies

```bash
npm install
```

### 3️⃣ Configure Environment Variables

Create a `.env.local` file in the project root.

```dotenv
ADMIN_EMAIL=you@example.com
ADMIN_PASSWORD=choose-a-strong-local-password
ADMIN_SESSION_SECRET=replace-with-a-long-random-secret
```

**💡 Local Development Mode**

For local filesystem mode, leave the Supabase environment variables unset.

The application automatically uses:

- `.catalog-data/` — Local catalogue records.
- `public/uploads/` — Uploaded product images.

> 🔒 Never commit `.env.local` or expose private credentials in your repository.

### 4️⃣ Start the Development Server

```bash
npm run dev
```

Open your browser:

**🌐 http://localhost:3000**

### 5️⃣ Access the Admin Workspace

Navigate to:

**🔐 http://localhost:3000/admin**

Sign in using the credentials configured in `.env.local`.

After successful authentication, access the dashboard at:

**📊 http://localhost:3000/admin/dashboard**

<sub>Session duration: 12 hours. Restart the development server after changing environment variables.</sub>

---

## 🧭 Admin Dashboard Guide

| Section | Route | Functionality |
|:---|:---|:---|
| 🔐 Admin Login | `/admin` | Secure administrator sign-in |
| 📊 Dashboard | `/admin/dashboard` | Inventory statistics, costs, profit and recent uploads |
| 🖼️ Upload Images | `/admin/dashboard/upload` | Upload products and assign suppliers and costs |
| 🗂️ Manage Images | `/admin/dashboard/images` | Search, filter, edit and delete products |
| 🏷️ Categories | `/admin/dashboard/categories` | Category management interface |

### 📸 Image Upload Requirements

| Requirement | Specification |
|:---|:---|
| Image Formats | JPG, JPEG, PNG, WEBP |
| Maximum File Size | 5 MB |
| Category | Supported product category |
| Original Cost | Positive numeric value |
| Retail Price | Positive numeric value |
| Supplier | Existing or newly added supplier |

**✨ Automatic Product Code Generation**

Product codes are automatically generated based on the selected category.

- Code previews are displayed before upload.
- The code returned after successful upload is authoritative.
- Category counters advance as products are created.
- Deleted product codes are not reused.

> ℹ️ The Categories page is currently an interface prototype. Its add, edit, and delete operations are temporary and do not update the categories used by uploads or the storefront.

---

## ☁️ Supabase Configuration

Shoba Collection supports hosted PostgreSQL and cloud image storage through Supabase.

### 1️⃣ Create a Supabase Project

Visit [Supabase](https://supabase.com/) and create a new project.

### 2️⃣ Prepare the Database

For a fresh database, execute:

```text
supabase/schema.sql
```

For an existing database, apply the relevant migration scripts from:

```text
supabase/migrations/
```

The current migration adds supplier and cost support while preserving existing image records.

### 3️⃣ Configure Image Storage

Create a public Storage bucket named:

```text
jewellery-images
```

This bucket is used to store product photos and generate public image URLs.

### 4️⃣ Add Supabase Environment Variables

Update `.env.local`:

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key

ADMIN_EMAIL=you@example.com
ADMIN_PASSWORD=choose-a-strong-password
ADMIN_SESSION_SECRET=replace-with-a-long-random-secret
```

**🔒 Important Security Guidelines**

- Keep the service-role key exclusively on the server.
- Never expose privileged keys through `NEXT_PUBLIC_` variables.
- Use strong admin credentials.
- Configure all three admin environment variables for production authentication.
- Never commit private environment files.

> ⚠️ Production uploads require Supabase. Local filesystem storage is disabled in production.

---

## 🏷️ Product Code Management

Shoba Collection uses structured category-based product codes.

**Internal format:**

```text
TX + Category Prefix + Sequential Number
```

| 💎 Category | Prefix | Example Code |
|:---|:---:|:---:|
| Rings | `R` | `TXR1` |
| Bangles | `B` | `TXB1` |
| Earrings | `E` | `TXE1` |
| Necklaces | `N` | `TXN1` |
| Jewellery Sets | `JS` | `TXJS1` |
| Anklets | `A` | `TXA1` |
| Fashion Jewellery | `F` | `TXF1` |
| Antique Jewellery | `AJ` | `TXAJ1` |
| Anti-Tarnish Jewellery | `AT` | `TXAT1` |
| Other | `O` | `TXO1` |

**✨ Customer-facing product codes**

Internal codes are shortened for a cleaner storefront experience.

| Internal Code | Public Code |
|:---:|:---:|
| `TXR1` | `R1` |
| `TXB1` | `B1` |
| `TXE1` | `E1` |
| `TXAT1` | `AT1` |
| `TXJS1` | `JS1` |

**⚙️ Code Allocation**

- Supabase mode: PostgreSQL allocates category sequences when products are created.
- Local mode: Category counters are maintained in `.catalog-data/catalog.json`.
- Deleted products do not release previously assigned codes.

---

## 📂 Project Structure

```text
shoba-collection/
│
├── app/
│   ├── admin/
│   │   ├── dashboard/
│   │   │   ├── upload/
│   │   │   ├── images/
│   │   │   └── categories/
│   │   └── page.js
│   │
│   ├── api/
│   │   └── Catalogue, supplier and admin API routes
│   │
│   ├── cart/
│   │
│   └── page.js
│
├── components/
│   └── Storefront, admin, upload and catalogue UI
│
├── lib/
│   └── Catalogue, authentication, Supabase and product helpers
│
├── public/
│   └── Static assets and local uploaded images
│
├── supabase/
│   ├── schema.sql
│   └── migrations/
│
├── .env.local
├── package.json
└── README.md
```

---

## 🧰 Available Commands

| Command | Description |
|:---|:---|
| `npm install` | 📦 Install project dependencies |
| `npm run dev` | 🚀 Start development server |
| `npm run lint` | 🔍 Run ESLint |
| `npm run build` | 🏗️ Create production build |
| `npm run start` | ▶️ Start production server |

### 🏗️ Production Build

Test the production configuration locally:

```bash
npm run build
npm run start
```

---

## 🧯 Troubleshooting

<details>
<summary>🔐 Unable to sign in</summary>

- Verify `ADMIN_EMAIL` and `ADMIN_PASSWORD`.
- Ensure `ADMIN_SESSION_SECRET` is configured in production.
- Restart the server after updating environment variables.

</details>

<details>
<summary>☁️ Supabase connection issues</summary>

- Verify the Supabase project URL.
- Check the service-role key.
- Ensure the database schema or applicable migrations have been executed.
- Confirm the `jewellery-images` bucket exists and is public.

</details>

<details>
<summary>📁 Local development data disappeared</summary>

Local data is stored in:

- `.catalog-data/` — Catalogue records.
- `public/uploads/` — Product images.

These files are local to the development machine and are ignored by Git. Maintain separate backups if the data needs to be preserved.

</details>

<details>
<summary>🖼️ Product image upload failed</summary>

- Check the image format.
- Ensure the file is no larger than 5 MB.
- Select a valid category and supplier.
- Enter positive original and retail costs.
- If using Supabase, verify the Storage bucket and server-side credentials.

</details>

---

## 🔒 Security & Best Practices

- 🔐 Protect admin