# 🗺️ Kenya Land Verification System

A secure, digital web application designed to authenticate land title deeds in Kenya, analyze potential indicators of property fraud, and provide an instant validity score. By interfacing directly with official government data APIs, this platform empowers landowners, prospective buyers, and legal entities with immediate transparency to curb land cartels and fraudulent property transactions.

---

## 🚀 Key Features

* **📜 Title Deed Authentication:** Interchanges real-time validation requests with government database APIs to confirm registered ownership, land size, and boundary coordinates.
* **📊 Fraud Risk Assessment:** Implements an algorithmic scoring system that evaluates the validity of deeds and outputs a visual scale flagging anomalies (e.g., overlapping boundaries, disputed ownership histories).
* **🔒 Secure Middleware Middleware:** Leverages edge middleware routing (`middleware.ts`) to manage session authentication, control API rate limiting, and secure sensitive personal identification information.
* **🎨 Modern Civic UI:** Features a highly optimized, fully accessible dashboard optimized via Tailwind CSS and `shadcn/ui` components for legal practitioners and everyday citizens alike.

---

## 🛠️ Built With

* **Frontend & Server Framework:** [Next.js](https://nextjs.org) (App Router architecture with TypeScript configuration)
* **Language Platform:** [TypeScript](https://typescriptlang.org) (97.2% of the codebase ensuring strict, type-safe data modeling)
* **Styling & UI Components:** [Tailwind CSS](https://tailwindcss.com) with PostCSS (`postcss.config.mjs`) alongside custom `shadcn/ui` workspace foundations (`components.json`).
* **Package Architecture:** Bundled via `npm` and `pnpm` workspace locking mechanics (`package-lock.json`, `pnpm-lock.yaml`).

---

## 📂 Codebase Directory Layout

```text
├── app/                    # Next.js App Router core (Pages, API routes, layouts)
├── components/             # Reusable UI widgets (Verification cards, fraud scale dials, tables)
├── hooks/                  # Custom React hooks managing async API states and state data
├── lib/                    # Core utility functions, API connectors, and math formulas
├── public/                 # Static public assets (Official seal templates, icons, logos)
├── scripts/                # Database seed or automation maintenance execution scripts
├── styles/                 # Global styling sheets injecting core Tailwind variables
├── components.json         # Component library structural metadata for shadcn/ui
├── middleware.ts           # Global application edge routing and request validation layer
├── next.config.mjs         # Optimized Next.js server engine configurations
├── tsconfig.json           # Comprehensive compilation setup rules for TypeScript
└── postcss.config.mjs      # CSS styling pre-processor configuration
```

---

## 💻 Getting Started Locally

Follow these quick setup steps to clone, configure, and boot up the development server on your machine:

### 1. Prerequisites
Ensure you have Node.js and its package manager installed:
* [Download Node.js](https://nodejs.org) (Version `18.x` or higher recommended)

### 2. Clone the Repository
```bash
git clone https://github.com
cd land-verification-system
```

### 3. Install Package Dependencies
You can use either standard `npm` or `pnpm` to install project dependencies:
```bash
npm install
# OR if using pnpm
pnpm install
```

### 4. Configure Environment Variables
Create a local `.env.local` file in the root directory to store your government API gateway endpoints safely:
```env
GOVERNMENT_LAND_API_URL=https://example.go.ke
GOVERNMENT_API_KEY=your_secure_api_key_here
```

### 5. Boot Up the Next.js Local Server
```bash
npm run dev
# OR if using pnpm
pnpm dev
```
Open your web browser and navigate to the localhost server instance displayed in your console terminal (typically `http://localhost:3000`).

---

## 🧱 Automated CLI Commands

* **`npm run dev`**: Spins up the hot-reloading Next.js local development workspace environment.
* **`npm run build`**: Compiles the code architectures into production-ready static components and server assets.
* **`npm run start`**: Launches a production server targeting your freshly compiled application directory.
* **`npm run lint`**: Reviews code semantics against built-in Next.js rules to verify compliance and security.
