# Muzeek Platform

Crypto-enabled music distribution and subscription platform built with Next.js, RainbowKit/wagmi, Hardhat, and Supabase.

## Features
- Wallet connect (RainbowKit/wagmi)
- Crypto subscription in ETH (Sepolia/Mainnet)
- Free tier: up to 3 distinct tracks playable without subscription (local device)
- Artist uploads to Supabase Storage (audio/covers)
- Stream logging every 15s and minimal per-stream accrual
- Admin endpoint to credit artists on-chain; artists withdraw from contract
- Artist-only dashboards with streams and earnings (RLS enforced)

## 1) Prerequisites
- Node.js 18+
- pnpm (or npm)
- A Web3 wallet (MetaMask recommended)
- Supabase project (free tier works)
- A Sepolia RPC endpoint (Infura/Alchemy)
- WalletConnect Cloud project id

## 2) Install
```bash
pnpm install
```

## 3) Environment variables
Create `.env.local` in the project root using this template:
```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# WalletConnect (RainbowKit)
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=

# RPC URLs
NEXT_PUBLIC_SEPOLIA_RPC_URL=
NEXT_PUBLIC_MAINNET_RPC_URL=
SEPOLIA_RPC_URL=

# Contract
NEXT_PUBLIC_SUBSCRIPTION_ADDRESS=
SUBSCRIPTION_PRICE_ETH=0.01
DEPLOYER_PRIVATE_KEY=
ETHERSCAN_API_KEY=

# Admin API
ADMIN_API_KEY=

# Optional display conversion
NEXT_PUBLIC_ETH_USD=
```
Notes:
- `NEXT_PUBLIC_SUBSCRIPTION_ADDRESS` is set after contract deploy.
- `DEPLOYER_PRIVATE_KEY` must be a funded Sepolia account.
- `NEXT_PUBLIC_ETH_USD` is optional for USD estimates.

## 4) Supabase setup
1. In Supabase Storage, create a public bucket named `muzeek`.
2. In Supabase SQL editor, run:
```sql
-- Profiles
create table if not exists profiles (
  id uuid primary key default gen_random_uuid(),
  wallet_address text unique,
  user_type text check (user_type in ('artist','listener')) not null,
  display_name text,
  created_at timestamp with time zone default now()
);

-- Tracks
create table if not exists tracks (
  id uuid primary key default gen_random_uuid(),
  artist_id uuid references profiles(id) on delete cascade,
  title text not null,
  description text,
  genre text,
  audio_url text not null,
  cover_url text,
  created_at timestamp with time zone default now()
);

-- Streams
create table if not exists streams (
  id uuid primary key default gen_random_uuid(),
  track_id uuid references tracks(id) on delete cascade,
  listener_id uuid references profiles(id) on delete set null,
  played_at timestamp with time zone default now(),
  duration_seconds int
);

-- Artist earnings (off-chain accounting)
create table if not exists artist_earnings (
  id uuid primary key default gen_random_uuid(),
  artist_id uuid references profiles(id) on delete cascade,
  amount_wei numeric not null,
  reason text,
  created_at timestamp with time zone default now()
);

-- RLS
alter table profiles enable row level security;
create policy "profiles self" on profiles for select using (auth.uid()::text = id::text);

alter table tracks enable row level security;
create policy "tracks by artist" on tracks for all using (
  exists(select 1 from profiles p where p.id = artist_id and p.id::text = auth.uid()::text)
);

alter table streams enable row level security;
create policy "streams by listener" on streams for select using (
  listener_id::text = auth.uid()::text
);

alter table artist_earnings enable row level security;
create policy "earnings by artist" on artist_earnings for select using (
  artist_id::text = auth.uid()::text
);
```
3. Copy to `.env.local`:
   - `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`.

## 5) Configure WalletConnect & RPC
- `NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID`: from WalletConnect Cloud.
- `NEXT_PUBLIC_SEPOLIA_RPC_URL` and `SEPOLIA_RPC_URL`: your Sepolia RPC.

## 6) Deploy the smart contract (Sepolia)
```bash
pnpm hardhat compile
pnpm hardhat run scripts/deploy.ts --network sepolia
```
Set the printed address as `NEXT_PUBLIC_SUBSCRIPTION_ADDRESS`.

## 7) Run the app
```bash
pnpm dev
```
- Connect wallet (RainbowKit button).
- Listener: Subscription page → "Pay with Crypto" to purchase access.
- Artist: `artist/wallet` → withdraw earnings.

## 8) Access model and free tier
- Playback gating is enforced in `components/music-player.tsx`:
  - If `hasAccess(address)` from the contract is true, full playback is allowed.
  - If not subscribed, a free tier allows up to 3 distinct tracks to be played on that device (tracked in localStorage as `muzeek_free_plays`). After 3 tracks, playback is blocked until the listener subscribes.

## 9) How payments work
- Currency: ETH on the connected chain (Sepolia/Mainnet). Subscription price is `SUBSCRIPTION_PRICE_ETH` (default 0.01 ETH/month).
- Subscription funds go to the contract balance.
- Off-chain accounting (Supabase) accrues per-stream micro-earnings (default ~1e-7 ETH per 15s chunk; change in `app/api/streams/route.ts`).
- Admin moves accrued amounts on-chain using `/api/admin/credit-artist`, and artists withdraw from the contract.

## 10) Admin crediting earnings
- POST `/api/admin/credit-artist`
- Headers: `x-admin-key: <ADMIN_API_KEY>`
- Body: `{ "artist": "0x...", "amountWei": "100000000000000" }`

## 11) Stream logging
- The player pings `/api/streams` every 15s while playing to store streams and accrue earnings (off-chain).

## 12) Key files
- Providers: `app/providers.tsx`
- Wallet UI: `components/wallet-connect.tsx`
- Music player: `components/music-player.tsx`
- Uploads: `components/upload-music.tsx`
- Subscription: `components/subscription-manager.tsx`
- Artist wallet: `app/artist/wallet/page.tsx`
- Artist dashboard: `app/artist/dashboard/page.tsx`
- Contract: `contracts/Subscription.sol`
- Hardhat: `hardhat.config.ts`, `scripts/deploy.ts`
- Contract client: `lib/contracts.ts`
- Supabase: `lib/supabaseClient.ts`, `lib/server/supabaseAdmin.ts`
- Admin credit: `lib/server/contract-admin.ts`, API: `app/api/admin/credit-artist/route.ts`
- Streams API: `app/api/streams/route.ts`

## 13) Install commands (if needed)
```bash
pnpm add @tanstack/react-query @supabase/supabase-js @supabase/auth-helpers-nextjs viem wagmi @rainbow-me/rainbowkit
pnpm add -D hardhat @nomicfoundation/hardhat-toolbox dotenv ts-node typescript
```

## 14) Production notes
- Keep admin keys and service role keys server-only.
- Add rate limiting/auth for admin endpoints.
- Consider moving ETH price fetching to the server and caching.
