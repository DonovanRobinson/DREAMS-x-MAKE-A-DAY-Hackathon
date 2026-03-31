# Present Fathers Fund 🌱

A transparent crypto micro-grants platform for first-time fathers in Greensboro, NC.  
Built for the Day X DREAMS Collective Hackathon 2026. Deployed on Base network.

## Setup

### 1. Prerequisites
- Node.js 20+
- A Railway PostgreSQL database
- An Alchemy account (Base app)
- A pool wallet (create with `cast wallet new`)

### 2. Environment
```bash
cp .env.local .env.local  # Already created — fill in your values
```

Fill in all values in `.env.local`. See comments in that file.

### 3. Install & Generate
```bash
npm install
```

### 4. Database Setup
Once `DATABASE_URL` is set in `.env.local`:
```bash
npm run db:push    # Push schema to Railway (quick, no migration history)
# OR
npm run db:migrate # Create migration files
```

### 5. Create Admin Account
```bash
ADMIN_EMAIL=you@example.com ADMIN_PASSWORD=yourpassword ADMIN_NAME="Your Name" npm run create-admin
```

### 6. Run Dev Server
```bash
npm run dev
```

Visit:
- http://localhost:3000 — Public site
- http://localhost:3000/admin — Admin dashboard

## Deployment (Vercel)

```bash
vercel --prod
```

Set all env vars from `.env.local` in the Vercel dashboard.

## Switching to Base Mainnet

In `.env.local`, swap:
```
USDC_CONTRACT_ADDRESS=0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913
NEXT_PUBLIC_CHAIN_ID=8453
NEXT_PUBLIC_BASESCAN_URL=https://basescan.org
```

Fund the pool wallet with USDC + ~0.005 ETH for gas.

## Architecture

```
app/              — Next.js App Router pages + API routes
├── api/v1/       — REST API (donations, applications, admin, webhooks)
├── admin/        — Admin dashboard (JWT-protected)
├── donate/       — Donor wallet connect + USDC transfer
├── apply/        — Father aid application form
├── feed/         — Public impact feed
└── receipt/[id]/ — Individual payout receipt

lib/              — Shared utilities
├── blockchain.ts — viem pool wallet functions
├── prisma.ts     — Prisma client singleton
├── auth.ts       — JWT sign/verify
└── constants.ts  — Chain config, USDC ABI

prisma/schema.prisma — Database models (Donor, Donation, Application, Payout, Admin)
```
