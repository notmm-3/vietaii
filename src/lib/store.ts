import { create } from "zustand";
import { persist } from "zustand/middleware";

export type User = {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  password: string;
  role: "user" | "admin";
  suspended: boolean;
  verified: boolean;
  twoFA: boolean;
  referralCode: string;
  referredBy?: string | null;
  createdAt: string;
  avatar?: string;
};

export type Wallet = {
  balance: number;
  totalProfit: number;
  totalDeposit: number;
  totalWithdrawal: number;
  bonus: number;
};

export type Transaction = {
  id: string;
  userId: string;
  type: "deposit" | "withdrawal" | "bonus" | "trade" | "adjustment";
  amount: number;
  status: "pending" | "approved" | "rejected";
  note?: string;
  createdAt: string;
};

export type Trade = {
  id: string;
  userId: string;
  asset: string;
  side: "buy" | "sell";
  amount: number;
  leverage: number;
  pnl: number;
  status: "open" | "win" | "loss";
  createdAt: string;
  expiresAt?: string;
};

export type Bot = {
  id: string;
  name: string;
  description: string;
  roi: number;
  durationDays: number;
  risk: "low" | "medium" | "high";
  minInvestment: number;
  active: boolean;
  users?: number;
};

export type BotActivation = {
  id: string;
  userId: string;
  botId: string;
  invested: number;
  earnings: number;
  active: boolean;
  activatedAt: string;
};

export type Signal = {
  id: string;
  name: string;
  price: number;
  successRate: number;
  features: string[];
  active: boolean;
};

export type SignalSub = {
  id: string;
  userId: string;
  signalId: string;
  active: boolean;
  startedAt: string;
};

export type Trader = {
  id: string;
  name: string;
  strategy: string;
  roi: number;
  pnl: number;
  winRate: number;
  months: number;
  active: boolean;
};

export type CopyPos = {
  id: string;
  userId: string;
  traderId: string;
  invested: number;
  currentValue: number;
  active: boolean;
  startedAt: string;
};

export type Notification = {
  id: string;
  userId: string | null;
  title: string;
  body: string;
  read: boolean;
  createdAt: string;
};

export type MiningPlan = {
  id: string;
  name: string;
  coin: "BTC" | "ETH" | "LTC" | "DOGE" | "XAU";
  hashrate: string;
  pricePerUnit: number;
  dailyRoi: number;
  durationDays: number;
  active: boolean;
  kind?: "crypto" | "gold";
  equipment?: string;
  users?: number;
};

export type MiningContract = {
  id: string;
  userId: string;
  planId: string;
  units: number;
  invested: number;
  mined: number;
  active: boolean;
  startedAt: string;
};

export type Review = {
  id: string;
  userId: string | null;
  name: string;
  rating: number;
  title: string;
  body: string;
  sentiment: "positive" | "negative";
  generated: boolean;
  published: boolean;
  createdAt: string;
};

export type InvestmentPlan = {
  id: string;
  name: string;
  minAmount: number;
  maxAmount: number;
  roi: number; // total % over the term
  durationDays: number;
  features: string[];
  popular?: boolean;
  active: boolean;
  investors?: number;
};

export type Investment = {
  id: string;
  userId: string;
  planId: string;
  amount: number;
  earnings: number;
  active: boolean;
  startedAt: string;
};

type AppState = {
  users: User[];
  currentUserId: string | null;
  wallets: Record<string, Wallet>;
  transactions: Transaction[];
  trades: Trade[];
  bots: Bot[];
  botActivations: BotActivation[];
  signals: Signal[];
  signalSubs: SignalSub[];
  traders: Trader[];
  copyPositions: CopyPos[];
  notifications: Notification[];
  miningPlans: MiningPlan[];
  miningContracts: MiningContract[];
  reviews: Review[];
  investmentPlans: InvestmentPlan[];
  investments: Investment[];
  settings: { transferFeePct: number; transferFeeFlat: number };

  register: (data: { fullName: string; email: string; phone?: string; password: string; twoFA?: boolean; referral?: string }) => { ok: boolean; error?: string };
  login: (email: string, password: string) => { ok: boolean; error?: string };
  logout: () => void;
  currentUser: () => User | null;

  ensureWallet: (userId: string) => Wallet;
  adjustBalance: (userId: string, delta: number, note: string) => void;

  placeTrade: (asset: string, side: "buy" | "sell", amount: number, leverage: number, expirySec?: number) => { ok: boolean; error?: string };
  closeTrade: (id: string) => void;
  activateBot: (botId: string, invest: number) => { ok: boolean; error?: string };
  deactivateBot: (activationId: string) => void;
  subscribeSignal: (signalId: string) => { ok: boolean; error?: string };
  unsubSignal: (subId: string) => void;
  startCopy: (traderId: string, invest: number) => { ok: boolean; error?: string };
  stopCopy: (posId: string) => void;

  requestDeposit: (amount: number) => void;
  requestWithdrawal: (amount: number) => { ok: boolean; error?: string };

  approveTx: (id: string) => void;
  rejectTx: (id: string) => void;
  setSuspended: (userId: string, s: boolean) => void;
  setVerified: (userId: string, v: boolean) => void;

  upsertBot: (bot: Bot) => void;
  deleteBot: (id: string) => void;
  upsertSignal: (s: Signal) => void;
  deleteSignal: (id: string) => void;
  upsertTrader: (t: Trader) => void;
  deleteTrader: (id: string) => void;

  sendNotification: (userId: string | null, title: string, body: string) => void;
  markNotifRead: (id: string) => void;

  startMining: (planId: string, units: number) => { ok: boolean; error?: string };
  stopMining: (contractId: string) => void;
  upsertMiningPlan: (p: MiningPlan) => void;
  deleteMiningPlan: (id: string) => void;

  upsertInvestmentPlan: (p: InvestmentPlan) => void;
  deleteInvestmentPlan: (id: string) => void;
  invest: (planId: string, amount: number) => { ok: boolean; error?: string };
  stopInvestment: (id: string) => void;
  adjustInvestment: (id: string, delta: number) => void;

  setTransferFee: (pct: number, flat: number) => void;
  transferFunds: (email: string, amount: number) => { ok: boolean; error?: string; fee?: number };
  referredUsers: (userId: string) => User[];

  generateBots: (n: number) => number;
  generateSignals: (n: number) => number;
  generateTraders: (n: number) => number;
  generateInvestmentPlans: (n: number) => number;
  generateMiningPlans: (n: number, kind: "crypto" | "gold") => number;

  addReview: (data: { name: string; rating: number; title: string; body: string }) => { ok: boolean; error?: string };
  deleteReview: (id: string) => void;
  toggleReviewPublished: (id: string) => void;
  generateReviews: (count: number, sentiment: "positive" | "negative", fromYear?: number, toYear?: number) => number;

  tick: () => void;
};

const uid = () => Math.random().toString(36).slice(2, 10);
const pick = <T,>(arr: readonly T[]): T => arr[Math.floor(Math.random() * arr.length)]!;
const botPrefix = ["Quantum", "Neural", "Hyper", "Atlas", "Vertex", "Orion", "Nova", "Cipher", "Titan", "Delta", "Helix", "Zenith"] as const;
const botSuffix = ["Alpha", "Scalper", "Grid", "Momentum", "Arbitrage", "Trend", "Sniper", "Yield", "Edge", "Pulse"] as const;
const botDesc = ["Adaptive machine-learning engine", "Latency-optimised execution model", "Volatility-aware allocation strategy", "Statistical arbitrage engine", "Trend-following neural model"] as const;
const botMarkets = ["BTC and ETH majors", "large-cap altcoins", "index and commodity CFDs", "FX and crypto pairs", "24/7 spot markets"] as const;
const signalPrefix = ["Momentum", "Breakout", "Reversal", "Swing", "Scalp", "Trend", "Volume Surge", "RSI Divergence", "Golden Cross", "Liquidity Sweep", "Fibonacci", "Order Block"] as const;
const traderStrategies = ["PRO", "Day Trader", "Swing Expert", "Crypto Specialist", "Forex Expert", "Commodities", "HFT Expert", "Index Macro", "Energy Sector"] as const;
const planPrefix = ["Starter", "Growth", "Pro", "Premier", "Elite", "Sovereign", "Momentum", "Balanced", "Dynamic", "Institutional"] as const;
const planPerks = ["Premium signal access", "AI bot allocation", "Quarterly rebalancing", "Dedicated advisor", "Custom risk mandate"] as const;
const rigNames = ["Starter", "Silver", "Bitcoin", "Ether", "Nitro", "Polar", "Titan", "Hydra", "Institutional"] as const;
const rigKind = ["Rig", "Cluster", "Hash Farm", "ASIC Pod", "Node"] as const;
const goldNames = ["Alluvial", "Reef", "Bullion", "Summit", "Sovereign", "Highland", "Delta"] as const;
const goldKind = ["Vault", "Extractor", "Syndicate", "Refinery", "Claim"] as const;
const cryptoEquipment = ["Antminer S19 XP", "Whatsminer M60S", "Goldshell LT6", "Antminer L3+", "RTX 4090 Cluster", "Avalon A1466"] as const;
const goldEquipment = ["Alluvial Sluice Line", "Hard-Rock Ball Mill", "Rotary Kiln Refinery", "Gravity Concentrator", "Excavator Fleet"] as const;
const now = () => new Date().toISOString();
const refCode = () => Math.random().toString(36).slice(2, 8).toUpperCase();

const seedBots: Bot[] = [
  { id: "b1", name: "Quantum Alpha", description: "AI-driven momentum bot for crypto majors", roi: 12, durationDays: 30, risk: "low", minInvestment: 100, active: true, users: 18420 },
  { id: "b2", name: "Neural Scalper", description: "High-frequency scalping across BTC/ETH", roi: 24, durationDays: 30, risk: "medium", minInvestment: 500, active: true, users: 12735 },
  { id: "b3", name: "DeepGrid Pro", description: "Grid strategy with adaptive spacing", roi: 18, durationDays: 45, risk: "medium", minInvestment: 250, active: true, users: 9648 },
  { id: "b4", name: "Arbitrage Beast", description: "Cross-exchange arbitrage engine", roi: 32, durationDays: 60, risk: "high", minInvestment: 1000, active: true, users: 5312 },
  { id: "b5", name: "Stable Yield", description: "Conservative stablecoin yield strategy", roi: 8, durationDays: 90, risk: "low", minInvestment: 50, active: true, users: 24190 },
];

const seedSignals: Signal[] = [
  { id: "s1", name: "Momentum Signals", price: 1300, successRate: 63, features: ["Real-time notifications", "Expert analysis", "24/7 support"], active: true },
  { id: "s2", name: "Breakout Signals", price: 3000, successRate: 68.7, features: ["Real-time notifications", "Expert analysis", "24/7 support"], active: true },
  { id: "s3", name: "Buying Oversold", price: 3800, successRate: 75, features: ["Real-time notifications", "Expert analysis", "24/7 support"], active: true },
  { id: "s4", name: "Trend Signal", price: 4000, successRate: 78.4, features: ["Real-time notifications", "Expert analysis", "24/7 support"], active: true },
  { id: "s5", name: "MACD Signal", price: 500, successRate: 30, features: ["Real-time notifications", "Expert analysis"], active: true },
  { id: "s6", name: "Bollinger Band Breakout", price: 2200, successRate: 68, features: ["Real-time notifications", "Expert analysis", "24/7 support"], active: true },
];

const seedTraders: Trader[] = [
  { id: "t1", name: "Nexora Quant", strategy: "PRO", roi: 148, pnl: 2957, winRate: 72, months: 6, active: true },
  { id: "t2", name: "James Thompson", strategy: "Commodities", roi: 184, pnl: 35906, winRate: 68, months: 6, active: true },
  { id: "t3", name: "Roberto Silva", strategy: "Pro", roi: 185, pnl: 18572, winRate: 74, months: 6, active: true },
  { id: "t4", name: "Stock Hunter", strategy: "Energy Sector", roi: 189, pnl: 9264, winRate: 65, months: 6, active: true },
  { id: "t5", name: "Emma Wilson", strategy: "Day Trader", roi: 180, pnl: 2703, winRate: 71, months: 6, active: true },
  { id: "t6", name: "Viktor Petrov", strategy: "HFT Expert", roi: 183, pnl: 53020, winRate: 76, months: 6, active: true },
  { id: "t7", name: "Sarah Chen", strategy: "Crypto Specialist", roi: 178, pnl: 4467, winRate: 69, months: 6, active: true },
  { id: "t8", name: "Havic Market", strategy: "Pro", roi: 184, pnl: 1842, winRate: 70, months: 6, active: true },
  { id: "t9", name: "Brandon Stock", strategy: "PRO", roi: 183, pnl: 1831, winRate: 66, months: 6, active: true },
  { id: "t10", name: "Titan X", strategy: "PRO", roi: 184, pnl: 18496, winRate: 73, months: 6, active: true },
  { id: "t11", name: "Lisa Anderson", strategy: "ESG Investing", roi: 180, pnl: 75675, winRate: 77, months: 6, active: true },
  { id: "t12", name: "Alex Thompson", strategy: "Forex Expert", roi: 183, pnl: 1837, winRate: 68, months: 6, active: true },
];

const adminId = "admin-seed";

const seedInvestmentPlans: InvestmentPlan[] = [
  { id: "ip1", name: "Starter Portfolio", minAmount: 100, maxAmount: 999, roi: 8, durationDays: 30, features: ["Auto-diversified basket", "Daily profit accrual", "Basic market signals", "Email support"], active: true, investors: 8420 },
  { id: "ip2", name: "Pro Portfolio", minAmount: 1000, maxAmount: 9999, roi: 18, durationDays: 45, features: ["Everything in Starter", "Premium signal access", "AI bot allocation", "Priority support"], popular: true, active: true, investors: 5133 },
  { id: "ip3", name: "Elite Portfolio", minAmount: 10000, maxAmount: 250000, roi: 32, durationDays: 60, features: ["Everything in Pro", "Dedicated portfolio advisor", "Custom risk mandates", "Early access to new products"], active: true, investors: 1287 },
];

const seedMiningPlans: MiningPlan[] = [
  { id: "m1", name: "Starter Rig", coin: "DOGE", hashrate: "50 MH/s", pricePerUnit: 50, dailyRoi: 1.2, durationDays: 30, active: true, kind: "crypto", equipment: "Antminer L3+", users: 14280 },
  { id: "m2", name: "Silver Miner", coin: "LTC", hashrate: "250 MH/s", pricePerUnit: 250, dailyRoi: 1.6, durationDays: 60, active: true, kind: "crypto", equipment: "Goldshell LT6", users: 8965 },
  { id: "m3", name: "Bitcoin ASIC Hash", coin: "BTC", hashrate: "110 TH/s", pricePerUnit: 1000, dailyRoi: 2.1, durationDays: 90, active: true, kind: "crypto", equipment: "Antminer S19 XP", users: 6421 },
  { id: "m4", name: "Ether Cluster", coin: "ETH", hashrate: "1.2 GH/s", pricePerUnit: 500, dailyRoi: 1.9, durationDays: 60, active: true, kind: "crypto", equipment: "RTX 4090 Cluster", users: 5177 },
  { id: "m5", name: "Institutional Farm", coin: "BTC", hashrate: "500 TH/s", pricePerUnit: 5000, dailyRoi: 2.6, durationDays: 120, active: true, kind: "crypto", equipment: "Whatsminer M60S Array", users: 2043 },
  { id: "g1", name: "Gold Starter Vault", coin: "XAU", hashrate: "0.5 kg/mo", pricePerUnit: 300, dailyRoi: 1.4, durationDays: 45, active: true, kind: "gold", equipment: "Alluvial Sluice Line", users: 7310 },
  { id: "g2", name: "Gold Reef Extractor", coin: "XAU", hashrate: "2.4 kg/mo", pricePerUnit: 1500, dailyRoi: 2.0, durationDays: 90, active: true, kind: "gold", equipment: "Hard-Rock Ball Mill", users: 4188 },
  { id: "g3", name: "Gold Bullion Syndicate", coin: "XAU", hashrate: "9 kg/mo", pricePerUnit: 7500, dailyRoi: 2.8, durationDays: 150, active: true, kind: "gold", equipment: "Rotary Kiln Refinery", users: 1276 },
];

const posFirst = ["Absolutely", "Genuinely", "Honestly", "Consistently", "Really"];
const posBodies = [
  "the withdrawals hit my wallet in under an hour and the AI bots have been profitable every single week.",
  "the copy trading feature alone paid for my subscription. Support answered me at 2am.",
  "best crypto platform I have used. The mining contracts are transparent and the dashboard is beautiful.",
  "signals are accurate, the charts are fast, and my portfolio is up double digits this quarter.",
  "onboarding took two minutes and I was mining Bitcoin the same day. Very impressed.",
];
const negBodies = [
  "verification took longer than advertised and support was slow to respond to my ticket.",
  "the mining returns were lower than I expected in the first week. Interface is good though.",
  "withdrawal fees should be clearer before you confirm the request.",
  "I lost money copying a trader who changed strategy without notice.",
  "the mobile layout still feels cramped on a small phone screen.",
];
const firstNames = [
  "Marcus","Priya","Kenji","Elena","Tobias","Amara","Lucas","Sofia","Daniel","Yuki","Chidi","Nora","Ibrahim","Clara","Mateo","Hana",
  "Olivia","Noah","Zara","Felix","Ingrid","Rafael","Leila","Dmitri","Aiko","Samuel","Fatima","Henrik","Beatriz","Omar","Grace","Tariq",
  "Anika","Julian","Camille","Kwame","Rosa","Viktor","Mei","Andres","Solveig","Bilal","Naomi","Theo","Aditi","Gustav","Yara","Nikolai",
  "Esther","Pablo","Lina","Hugo","Wanjiru","Marta","Sung-ho","Delphine","Rohan","Astrid","Emeka","Paloma","Jonas","Keiko","Sebastian",
];
const lastNames = [
  "Lindqvist","Sharma","Tanaka","Moreau","Rossi","Kovacs","Bennett","Okafor","Delgado","Vasquez","Novak","Aldridge","Bergman","Chukwu",
  "Fontaine","Grimaldi","Halvorsen","Iqbal","Jansen","Kaur","Larsen","Mbeki","Nakamura","Ortega","Petrov","Quintero","Ramirez","Strand",
  "Thorne","Ubaldi","Varga","Whitfield","Xu","Yilmaz","Zielinski","Almeida","Brennan","Castellanos","Dubois","Eriksen","Falconer",
  "Gonzalez","Hartmann","Ivanova","Jokinen","Karlsson","Lombardi","Marchetti","Nwosu","Olsen","Prasad","Rahman","Salinas","Takahashi",
];

const uniqueName = (used: Set<string>) => {
  for (let i = 0; i < 400; i++) {
    const n = `${firstNames[Math.floor(Math.random() * firstNames.length)]} ${lastNames[Math.floor(Math.random() * lastNames.length)]}`;
    if (!used.has(n.toLowerCase())) { used.add(n.toLowerCase()); return n; }
  }
  let n = `${firstNames[Math.floor(Math.random() * firstNames.length)]} ${lastNames[Math.floor(Math.random() * lastNames.length)]}`;
  let k = 2;
  while (used.has(`${n} ${k}`.toLowerCase())) k++;
  n = `${n} ${k}`;
  used.add(n.toLowerCase());
  return n;
};

const dateInYearRange = (from: number, to: number) => {
  const lo = Math.min(from, to), hi = Math.max(from, to);
  const start = new Date(lo, 0, 1).getTime();
  const endCandidate = new Date(hi, 11, 31, 23, 59).getTime();
  const end = Math.min(endCandidate, Date.now());
  const t = start + Math.random() * Math.max(1, end - start);
  return new Date(t).toISOString();
};

const seedReviewData: Array<[string, number, string, string, "positive" | "negative", string]> = [
  ["Marcus Lindqvist", 5, "Been here since 2023", "Joined during the last bear market and the AI bots carried my portfolio through it. Withdrawals have never failed once.", "positive", "2023-03-14T10:12:00.000Z"],
  ["Priya Sharma", 5, "Mining contracts pay out", "My Bitcoin ASIC contract has run for over a year now. Daily rewards land exactly as advertised.", "positive", "2023-06-02T08:45:00.000Z"],
  ["Kenji Tanaka", 4, "Solid copy trading", "Copied two verified traders in 2023 and finished the year up 41%. The dashboard makes tracking simple.", "positive", "2023-09-21T16:30:00.000Z"],
  ["Elena Moreau", 2, "Verification was slow", "Back in 2023 my KYC took nine days. Everything works well now, but that first impression stung.", "negative", "2023-11-08T12:00:00.000Z"],
  ["Tobias Bergman", 5, "Gold mining is a great addition", "Diversifying into the gold vault contracts smoothed out my monthly returns considerably.", "positive", "2024-01-19T09:20:00.000Z"],
  ["Amara Okafor", 5, "Support that actually answers", "Raised a ticket at midnight and got a real human in eleven minutes. Rare these days.", "positive", "2024-04-27T22:05:00.000Z"],
  ["Lucas Delgado", 4, "Signals worth the fee", "The breakout signal package paid for itself in the first fortnight of 2024.", "positive", "2024-07-11T14:40:00.000Z"],
  ["Sofia Rossi", 2, "Fees could be clearer", "Withdrawal fees were not obvious before confirming. Support refunded the difference, but it should be upfront.", "negative", "2024-10-03T11:15:00.000Z"],
  ["Daniel Kovacs", 5, "Best dashboard in the space", "Charts are fast, the mobile layout finally works, and my bots run without babysitting.", "positive", "2025-02-16T18:25:00.000Z"],
  ["Yuki Nakamura", 5, "Two years, zero issues", "Deposits, withdrawals, mining payouts — all consistent since I opened my account.", "positive", "2025-05-30T07:55:00.000Z"],
  ["Chidi Nwosu", 3, "Good, with room to grow", "Returns are real but I would like deeper analytics on individual bot trades.", "negative", "2025-08-12T13:10:00.000Z"],
  ["Nora Bennett", 5, "Gold miner is my favourite", "Set the equipment tier, check the daily earnings, collect. It is genuinely that simple.", "positive", "2025-12-04T15:35:00.000Z"],
];

const seedAdmin: User = {
  id: adminId,
  fullName: "Admin",
  email: "admin@vietai.app",
  password: "admin1234",
  role: "admin",
  suspended: false,
  verified: true,
  twoFA: false,
  referralCode: "ADMIN",
  createdAt: now(),
};

const demoId = "demo-seed";
const demoUser: User = {
  id: demoId,
  fullName: "Sheila Kelly",
  email: "demo@vietai.app",
  phone: "+1 555 0142",
  password: "demo1234",
  role: "user",
  suspended: false,
  verified: true,
  twoFA: false,
  referralCode: "SHEILA",
  createdAt: now(),
};

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      users: [seedAdmin, demoUser],
      currentUserId: null,
      wallets: {
        [demoId]: { balance: 1210850000, totalProfit: 826190000, totalDeposit: 5000, totalWithdrawal: 10100, bonus: 0 },
        [adminId]: { balance: 0, totalProfit: 0, totalDeposit: 0, totalWithdrawal: 0, bonus: 0 },
      },
      transactions: [],
      trades: [],
      bots: seedBots,
      botActivations: [],
      signals: seedSignals,
      signalSubs: [],
      traders: seedTraders,
      copyPositions: [],
      miningPlans: seedMiningPlans,
      miningContracts: [],
      investmentPlans: seedInvestmentPlans,
      investments: [],
      settings: { transferFeePct: 1.5, transferFeeFlat: 2 },
      reviews: [
        { id: uid(), userId: demoId, name: "Sheila Kelly", rating: 5, title: "Reliable and fast", body: "Withdrawals are instant and the AI bots have been consistently profitable for me.", sentiment: "positive", generated: false, published: true, createdAt: now() },
        ...seedReviewData.map(([name, rating, title, body, sentiment, createdAt]) => ({
          id: uid(), userId: null, name, rating, title, body, sentiment, generated: false, published: true, createdAt,
        })),
      ],
      notifications: [
        { id: uid(), userId: demoId, title: "Welcome to VIET AI", body: "Your trading dashboard is ready.", read: false, createdAt: now() },
      ],

      currentUser: () => {
        const s = get();
        return s.users.find((u) => u.id === s.currentUserId) ?? null;
      },
      ensureWallet: (userId) => {
        const s = get();
        if (!s.wallets[userId]) {
          const w: Wallet = { balance: 0, totalProfit: 0, totalDeposit: 0, totalWithdrawal: 0, bonus: 0 };
          set({ wallets: { ...s.wallets, [userId]: w } });
          return w;
        }
        return s.wallets[userId];
      },
      register: ({ fullName, email, phone, password, twoFA, referral }) => {
        const s = get();
        if (s.users.some((u) => u.email.toLowerCase() === email.toLowerCase())) return { ok: false, error: "Email already registered" };
        const id = uid();
        const u: User = {
          id, fullName, email, phone, password,
          role: "user", suspended: false, verified: false, twoFA: !!twoFA,
          referralCode: refCode(), referredBy: referral ?? null, createdAt: now(),
        };
        set({
          users: [...s.users, u],
          wallets: { ...s.wallets, [id]: { balance: 0, totalProfit: 0, totalDeposit: 0, totalWithdrawal: 0, bonus: 50 } },
          currentUserId: id,
          notifications: [...s.notifications, { id: uid(), userId: id, title: "Welcome!", body: "Your account has been created. Enjoy a $50 signup bonus.", read: false, createdAt: now() }],
        });
        return { ok: true };
      },
      login: (email, password) => {
        const s = get();
        const u = s.users.find((x) => x.email.toLowerCase() === email.toLowerCase() && x.password === password);
        if (!u) return { ok: false, error: "Invalid credentials" };
        if (u.suspended) return { ok: false, error: "Account suspended" };
        set({ currentUserId: u.id });
        return { ok: true };
      },
      logout: () => set({ currentUserId: null }),

      adjustBalance: (userId, delta, note) => {
        const s = get();
        const w = s.wallets[userId] ?? { balance: 0, totalProfit: 0, totalDeposit: 0, totalWithdrawal: 0, bonus: 0 };
        const nw = { ...w, balance: w.balance + delta };
        set({
          wallets: { ...s.wallets, [userId]: nw },
          transactions: [{ id: uid(), userId, type: "adjustment", amount: delta, status: "approved", note, createdAt: now() }, ...s.transactions],
        });
      },

      placeTrade: (asset, side, amount, leverage, expirySec = 60) => {
        const s = get();
        const uid2 = s.currentUserId; if (!uid2) return { ok: false, error: "Not signed in" };
        const w = s.wallets[uid2]; if (!w || w.balance < amount) return { ok: false, error: "Insufficient balance" };
        set({
          wallets: { ...s.wallets, [uid2]: { ...w, balance: w.balance - amount } },
          trades: [{
            id: uid(), userId: uid2, asset, side, amount, leverage, pnl: 0, status: "open",
            createdAt: now(), expiresAt: new Date(Date.now() + expirySec * 1000).toISOString(),
          }, ...s.trades],
        });
        return { ok: true };
      },
      closeTrade: (id) => {
        const s = get();
        const t = s.trades.find((x) => x.id === id);
        if (!t || t.status !== "open") return;
        const win = Math.random() > 0.42;
        const pnl = win
          ? t.amount * (0.05 + Math.random() * 0.15) * Math.min(t.leverage, 10)
          : -t.amount * (0.03 + Math.random() * 0.1) * Math.min(t.leverage, 10);
        const w = s.wallets[t.userId] ?? { balance: 0, totalProfit: 0, totalDeposit: 0, totalWithdrawal: 0, bonus: 0 };
        set({
          wallets: { ...s.wallets, [t.userId]: { ...w, balance: w.balance + t.amount + pnl, totalProfit: w.totalProfit + Math.max(0, pnl) } },
          trades: s.trades.map((x) => x.id === id ? { ...x, pnl, status: win ? "win" : "loss" } : x),
        });
      },
      activateBot: (botId, invest) => {
        const s = get();
        const uid2 = s.currentUserId; if (!uid2) return { ok: false, error: "Not signed in" };
        const bot = s.bots.find((b) => b.id === botId); if (!bot) return { ok: false, error: "Bot not found" };
        if (invest < bot.minInvestment) return { ok: false, error: `Min investment $${bot.minInvestment}` };
        const w = s.wallets[uid2]; if (!w || w.balance < invest) return { ok: false, error: "Insufficient balance" };
        set({
          wallets: { ...s.wallets, [uid2]: { ...w, balance: w.balance - invest } },
          botActivations: [...s.botActivations, { id: uid(), userId: uid2, botId, invested: invest, earnings: 0, active: true, activatedAt: now() }],
        });
        return { ok: true };
      },
      deactivateBot: (activationId) => {
        const s = get();
        const a = s.botActivations.find((x) => x.id === activationId); if (!a) return;
        const w = s.wallets[a.userId] ?? { balance: 0, totalProfit: 0, totalDeposit: 0, totalWithdrawal: 0, bonus: 0 };
        set({
          wallets: { ...s.wallets, [a.userId]: { ...w, balance: w.balance + a.invested + a.earnings, totalProfit: w.totalProfit + a.earnings } },
          botActivations: s.botActivations.map((x) => x.id === activationId ? { ...x, active: false } : x),
        });
      },
      subscribeSignal: (signalId) => {
        const s = get();
        const uid2 = s.currentUserId; if (!uid2) return { ok: false, error: "Not signed in" };
        const sig = s.signals.find((x) => x.id === signalId); if (!sig) return { ok: false, error: "Signal not found" };
        const w = s.wallets[uid2]; if (!w || w.balance < sig.price) return { ok: false, error: "Insufficient balance" };
        set({
          wallets: { ...s.wallets, [uid2]: { ...w, balance: w.balance - sig.price } },
          signalSubs: [...s.signalSubs, { id: uid(), userId: uid2, signalId, active: true, startedAt: now() }],
        });
        return { ok: true };
      },
      unsubSignal: (subId) => set({ signalSubs: get().signalSubs.map((x) => x.id === subId ? { ...x, active: false } : x) }),

      startCopy: (traderId, invest) => {
        const s = get();
        const uid2 = s.currentUserId; if (!uid2) return { ok: false, error: "Not signed in" };
        const w = s.wallets[uid2]; if (!w || w.balance < invest) return { ok: false, error: "Insufficient balance" };
        set({
          wallets: { ...s.wallets, [uid2]: { ...w, balance: w.balance - invest } },
          copyPositions: [...s.copyPositions, { id: uid(), userId: uid2, traderId, invested: invest, currentValue: invest, active: true, startedAt: now() }],
        });
        return { ok: true };
      },
      stopCopy: (posId) => {
        const s = get();
        const p = s.copyPositions.find((x) => x.id === posId); if (!p) return;
        const w = s.wallets[p.userId] ?? { balance: 0, totalProfit: 0, totalDeposit: 0, totalWithdrawal: 0, bonus: 0 };
        const gain = p.currentValue - p.invested;
        set({
          wallets: { ...s.wallets, [p.userId]: { ...w, balance: w.balance + p.currentValue, totalProfit: w.totalProfit + Math.max(0, gain) } },
          copyPositions: s.copyPositions.map((x) => x.id === posId ? { ...x, active: false } : x),
        });
      },

      requestDeposit: (amount) => {
        const s = get(); const uid2 = s.currentUserId; if (!uid2) return;
        set({ transactions: [{ id: uid(), userId: uid2, type: "deposit", amount, status: "pending", createdAt: now() }, ...s.transactions] });
      },
      requestWithdrawal: (amount) => {
        const s = get(); const uid2 = s.currentUserId; if (!uid2) return { ok: false, error: "Not signed in" };
        const w = s.wallets[uid2]; if (!w || w.balance < amount) return { ok: false, error: "Insufficient balance" };
        set({
          wallets: { ...s.wallets, [uid2]: { ...w, balance: w.balance - amount } },
          transactions: [{ id: uid(), userId: uid2, type: "withdrawal", amount, status: "pending", createdAt: now() }, ...s.transactions],
        });
        return { ok: true };
      },
      approveTx: (id) => {
        const s = get(); const tx = s.transactions.find((t) => t.id === id); if (!tx || tx.status !== "pending") return;
        const w = s.wallets[tx.userId] ?? { balance: 0, totalProfit: 0, totalDeposit: 0, totalWithdrawal: 0, bonus: 0 };
        let nw = w;
        if (tx.type === "deposit") nw = { ...w, balance: w.balance + tx.amount, totalDeposit: w.totalDeposit + tx.amount };
        if (tx.type === "withdrawal") nw = { ...w, totalWithdrawal: w.totalWithdrawal + tx.amount };
        set({
          wallets: { ...s.wallets, [tx.userId]: nw },
          transactions: s.transactions.map((t) => t.id === id ? { ...t, status: "approved" } : t),
        });
      },
      rejectTx: (id) => {
        const s = get(); const tx = s.transactions.find((t) => t.id === id); if (!tx || tx.status !== "pending") return;
        if (tx.type === "withdrawal") {
          const w = s.wallets[tx.userId]; if (w) set({ wallets: { ...s.wallets, [tx.userId]: { ...w, balance: w.balance + tx.amount } } });
        }
        set({ transactions: get().transactions.map((t) => t.id === id ? { ...t, status: "rejected" } : t) });
      },
      setSuspended: (userId, sus) => set({ users: get().users.map((u) => u.id === userId ? { ...u, suspended: sus } : u) }),
      setVerified: (userId, v) => set({ users: get().users.map((u) => u.id === userId ? { ...u, verified: v } : u) }),

      upsertBot: (b) => {
        const s = get(); const exists = s.bots.some((x) => x.id === b.id);
        set({ bots: exists ? s.bots.map((x) => x.id === b.id ? b : x) : [...s.bots, b] });
      },
      deleteBot: (id) => set({ bots: get().bots.filter((b) => b.id !== id) }),
      upsertSignal: (sig) => {
        const s = get(); const exists = s.signals.some((x) => x.id === sig.id);
        set({ signals: exists ? s.signals.map((x) => x.id === sig.id ? sig : x) : [...s.signals, sig] });
      },
      deleteSignal: (id) => set({ signals: get().signals.filter((x) => x.id !== id) }),
      upsertTrader: (t) => {
        const s = get(); const exists = s.traders.some((x) => x.id === t.id);
        set({ traders: exists ? s.traders.map((x) => x.id === t.id ? t : x) : [...s.traders, t] });
      },
      deleteTrader: (id) => set({ traders: get().traders.filter((x) => x.id !== id) }),

      sendNotification: (userId, title, body) => {
        const s = get();
        if (userId === null) {
          const notifs = s.users.filter((u) => u.role === "user").map((u) => ({ id: uid(), userId: u.id, title, body, read: false, createdAt: now() }));
          set({ notifications: [...notifs, ...s.notifications] });
        } else {
          set({ notifications: [{ id: uid(), userId, title, body, read: false, createdAt: now() }, ...s.notifications] });
        }
      },
      markNotifRead: (id) => set({ notifications: get().notifications.map((n) => n.id === id ? { ...n, read: true } : n) }),

      startMining: (planId, units) => {
        const s = get();
        const uid2 = s.currentUserId; if (!uid2) return { ok: false, error: "Not signed in" };
        const plan = s.miningPlans.find((p) => p.id === planId); if (!plan) return { ok: false, error: "Plan not found" };
        if (units < 1) return { ok: false, error: "Minimum 1 unit" };
        const cost = plan.pricePerUnit * units;
        const w = s.wallets[uid2]; if (!w || w.balance < cost) return { ok: false, error: "Insufficient balance" };
        set({
          wallets: { ...s.wallets, [uid2]: { ...w, balance: w.balance - cost } },
          miningContracts: [...s.miningContracts, { id: uid(), userId: uid2, planId, units, invested: cost, mined: 0, active: true, startedAt: now() }],
        });
        return { ok: true };
      },
      stopMining: (contractId) => {
        const s = get();
        const c = s.miningContracts.find((x) => x.id === contractId); if (!c || !c.active) return;
        const w = s.wallets[c.userId] ?? { balance: 0, totalProfit: 0, totalDeposit: 0, totalWithdrawal: 0, bonus: 0 };
        set({
          wallets: { ...s.wallets, [c.userId]: { ...w, balance: w.balance + c.invested + c.mined, totalProfit: w.totalProfit + c.mined } },
          miningContracts: s.miningContracts.map((x) => x.id === contractId ? { ...x, active: false } : x),
        });
      },
      upsertMiningPlan: (p) => {
        const s = get();
        set({ miningPlans: s.miningPlans.some((x) => x.id === p.id) ? s.miningPlans.map((x) => x.id === p.id ? p : x) : [...s.miningPlans, p] });
      },
      deleteMiningPlan: (id) => set({ miningPlans: get().miningPlans.filter((x) => x.id !== id) }),

      upsertInvestmentPlan: (p) => {
        const s = get();
        set({ investmentPlans: s.investmentPlans.some((x) => x.id === p.id) ? s.investmentPlans.map((x) => x.id === p.id ? p : x) : [...s.investmentPlans, p] });
      },
      deleteInvestmentPlan: (id) => set({ investmentPlans: get().investmentPlans.filter((x) => x.id !== id) }),
      invest: (planId, amount) => {
        const s = get();
        const uid2 = s.currentUserId; if (!uid2) return { ok: false, error: "Not signed in" };
        const plan = s.investmentPlans.find((p) => p.id === planId); if (!plan) return { ok: false, error: "Plan not found" };
        if (amount < plan.minAmount) return { ok: false, error: `Minimum investment is $${plan.minAmount.toLocaleString()}` };
        if (amount > plan.maxAmount) return { ok: false, error: `Maximum investment is $${plan.maxAmount.toLocaleString()}` };
        const w = s.wallets[uid2]; if (!w || w.balance < amount) return { ok: false, error: "Insufficient balance" };
        set({
          wallets: { ...s.wallets, [uid2]: { ...w, balance: w.balance - amount } },
          investments: [{ id: uid(), userId: uid2, planId, amount, earnings: 0, active: true, startedAt: now() }, ...s.investments],
        });
        return { ok: true };
      },
      stopInvestment: (id) => {
        const s = get();
        const inv = s.investments.find((x) => x.id === id); if (!inv || !inv.active) return;
        const w = s.wallets[inv.userId] ?? { balance: 0, totalProfit: 0, totalDeposit: 0, totalWithdrawal: 0, bonus: 0 };
        set({
          wallets: { ...s.wallets, [inv.userId]: { ...w, balance: w.balance + inv.amount + inv.earnings, totalProfit: w.totalProfit + inv.earnings } },
          investments: s.investments.map((x) => x.id === id ? { ...x, active: false } : x),
        });
      },
      adjustInvestment: (id, delta) => set({
        investments: get().investments.map((x) => x.id === id ? { ...x, amount: Math.max(0, x.amount + delta) } : x),
      }),

      setTransferFee: (pct, flat) => set({ settings: { transferFeePct: Math.max(0, pct), transferFeeFlat: Math.max(0, flat) } }),
      referredUsers: (userId) => {
        const s = get();
        const me = s.users.find((u) => u.id === userId);
        if (!me) return [];
        return s.users.filter((u) => u.referredBy && u.referredBy.toUpperCase() === me.referralCode.toUpperCase());
      },
      transferFunds: (email, amount) => {
        const s = get();
        const from = s.currentUserId; if (!from) return { ok: false, error: "Not signed in" };
        if (!(amount > 0)) return { ok: false, error: "Enter an amount greater than zero" };
        const target = s.users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
        if (!target) return { ok: false, error: "No account found with that email" };
        if (target.id === from) return { ok: false, error: "You cannot transfer to yourself" };
        if (target.suspended) return { ok: false, error: "Recipient account is suspended" };
        const fee = amount * (s.settings.transferFeePct / 100) + s.settings.transferFeeFlat;
        const total = amount + fee;
        const wFrom = s.wallets[from];
        if (!wFrom || wFrom.balance < total) return { ok: false, error: `Insufficient balance — you need ${(total).toFixed(2)} USD including the ${fee.toFixed(2)} fee` };
        const wTo = s.wallets[target.id] ?? { balance: 0, totalProfit: 0, totalDeposit: 0, totalWithdrawal: 0, bonus: 0 };
        set({
          wallets: {
            ...s.wallets,
            [from]: { ...wFrom, balance: wFrom.balance - total },
            [target.id]: { ...wTo, balance: wTo.balance + amount },
          },
          transactions: [
            { id: uid(), userId: from, type: "adjustment", amount: -amount, status: "approved", note: `Transfer to ${target.email}`, createdAt: now() },
            { id: uid(), userId: from, type: "adjustment", amount: -fee, status: "approved", note: "Transfer processing fee", createdAt: now() },
            { id: uid(), userId: target.id, type: "adjustment", amount, status: "approved", note: `Transfer from ${s.users.find((u) => u.id === from)?.email ?? "user"}`, createdAt: now() },
            ...s.transactions,
          ],
          notifications: [
            { id: uid(), userId: target.id, title: "Funds received", body: `You received $${amount.toLocaleString()} from ${s.users.find((u) => u.id === from)?.email ?? "a user"}.`, read: false, createdAt: now() },
            ...s.notifications,
          ],
        });
        return { ok: true, fee };
      },

      generateBots: (n) => {
        const s = get();
        const count = Math.min(50, Math.max(1, Math.floor(n)));
        const made: Bot[] = Array.from({ length: count }).map(() => {
          const name = `${pick(botPrefix)} ${pick(botSuffix)}`;
          const risk = pick(["low", "medium", "high"] as const);
          return {
            id: uid(), name, description: `${pick(botDesc)} tuned for ${pick(botMarkets)}`,
            roi: 6 + Math.round(Math.random() * 34), durationDays: pick([30, 45, 60, 90]),
            risk, minInvestment: pick([50, 100, 250, 500, 1000]), active: true,
            users: 800 + Math.floor(Math.random() * 22000),
          };
        });
        set({ bots: [...s.bots, ...made] });
        return count;
      },
      generateSignals: (n) => {
        const s = get();
        const count = Math.min(50, Math.max(1, Math.floor(n)));
        const made: Signal[] = Array.from({ length: count }).map(() => ({
          id: uid(), name: `${pick(signalPrefix)} Signals`,
          price: pick([500, 900, 1300, 2200, 3000, 3800, 4500]),
          successRate: 55 + Math.round(Math.random() * 350) / 10,
          features: ["Real-time notifications", "Expert analysis", "24/7 support"],
          active: true,
        }));
        set({ signals: [...s.signals, ...made] });
        return count;
      },
      generateTraders: (n) => {
        const s = get();
        const count = Math.min(50, Math.max(1, Math.floor(n)));
        const used = new Set(s.traders.map((t) => t.name.toLowerCase()));
        const made: Trader[] = Array.from({ length: count }).map(() => ({
          id: uid(), name: uniqueName(used), strategy: pick(traderStrategies),
          roi: 90 + Math.round(Math.random() * 140), pnl: Math.round(1200 + Math.random() * 80000),
          winRate: 60 + Math.round(Math.random() * 20), months: 3 + Math.floor(Math.random() * 30), active: true,
        }));
        set({ traders: [...s.traders, ...made] });
        return count;
      },
      generateInvestmentPlans: (n) => {
        const s = get();
        const count = Math.min(25, Math.max(1, Math.floor(n)));
        const made: InvestmentPlan[] = Array.from({ length: count }).map(() => {
          const min = pick([100, 500, 1000, 5000, 10000, 25000]);
          return {
            id: uid(), name: `${pick(planPrefix)} Portfolio`, minAmount: min, maxAmount: min * pick([10, 20, 25]),
            roi: 8 + Math.round(Math.random() * 32), durationDays: pick([30, 45, 60, 90, 120]),
            features: ["Auto-diversified basket", "Daily profit accrual", `${pick(planPerks)}`, "Priority support"],
            active: true, investors: 200 + Math.floor(Math.random() * 9000),
          };
        });
        set({ investmentPlans: [...s.investmentPlans, ...made] });
        return count;
      },
      generateMiningPlans: (n, kind) => {
        const s = get();
        const count = Math.min(50, Math.max(1, Math.floor(n)));
        const made: MiningPlan[] = Array.from({ length: count }).map(() => {
          const gold = kind === "gold";
          const price = pick([50, 150, 300, 500, 1000, 2500, 5000, 7500]);
          return {
            id: uid(),
            name: gold ? `${pick(goldNames)} ${pick(goldKind)}` : `${pick(rigNames)} ${pick(rigKind)}`,
            coin: gold ? "XAU" : pick(["BTC", "ETH", "LTC", "DOGE"] as const),
            hashrate: gold ? `${(0.4 + Math.random() * 9).toFixed(1)} kg/mo` : `${(10 + Math.random() * 490).toFixed(0)} TH/s`,
            pricePerUnit: price,
            dailyRoi: Number((1 + Math.random() * 2).toFixed(2)),
            durationDays: pick([30, 45, 60, 90, 120, 150]),
            active: true, kind: gold ? "gold" : "crypto",
            equipment: gold ? pick(goldEquipment) : pick(cryptoEquipment),
            users: 400 + Math.floor(Math.random() * 15000),
          };
        });
        set({ miningPlans: [...s.miningPlans, ...made] });
        return count;
      },

      addReview: ({ name, rating, title, body }) => {
        const s = get();
        if (!name.trim() || !body.trim()) return { ok: false, error: "Name and review are required" };
        set({
          reviews: [{
            id: uid(), userId: s.currentUserId, name: name.trim().slice(0, 60), rating: Math.min(5, Math.max(1, rating)),
            title: title.trim().slice(0, 80), body: body.trim().slice(0, 600),
            sentiment: rating >= 3 ? "positive" : "negative", generated: false, published: true, createdAt: now(),
          }, ...s.reviews],
        });
        return { ok: true };
      },
      deleteReview: (id) => set({ reviews: get().reviews.filter((r) => r.id !== id) }),
      toggleReviewPublished: (id) => set({ reviews: get().reviews.map((r) => r.id === id ? { ...r, published: !r.published } : r) }),
      generateReviews: (count, sentiment, fromYear, toYear) => {
        const s = get();
        const n = Math.min(200, Math.max(1, Math.floor(count)));
        const used = new Set(s.reviews.map((r) => r.name.toLowerCase()));
        const thisYear = new Date().getFullYear();
        const from = fromYear ?? thisYear;
        const to = toYear ?? thisYear;
        const made: Review[] = Array.from({ length: n }).map(() => {
          const name = uniqueName(used);
          const pos = sentiment === "positive";
          const body = pos
            ? `${posFirst[Math.floor(Math.random() * posFirst.length)]} ${posBodies[Math.floor(Math.random() * posBodies.length)]}`
            : negBodies[Math.floor(Math.random() * negBodies.length)];
          return {
            id: uid(), userId: null, name,
            rating: pos ? 4 + Math.round(Math.random()) : 1 + Math.round(Math.random()),
            title: pos ? "Great experience" : "Could be better",
            body, sentiment, generated: true, published: true,
            createdAt: dateInYearRange(from, to),
          };
        });
        set({ reviews: [...made, ...s.reviews] });
        return n;
      },

      tick: () => {
        const s = get();
        // simulate bot earnings + copy position drift
        const newActivations = s.botActivations.map((a) => {
          if (!a.active) return a;
          const bot = s.bots.find((b) => b.id === a.botId); if (!bot) return a;
          const daily = (a.invested * (bot.roi / 100)) / bot.durationDays;
          return { ...a, earnings: a.earnings + daily / 240 };
        });
        const newCopy = s.copyPositions.map((p) => {
          if (!p.active) return p;
          const trader = s.traders.find((t) => t.id === p.traderId); if (!trader) return p;
          const drift = p.currentValue * ((Math.random() - 0.45) * 0.008);
          return { ...p, currentValue: Math.max(0, p.currentValue + drift) };
        });
        const newMining = s.miningContracts.map((c) => {
          if (!c.active) return c;
          const plan = s.miningPlans.find((p) => p.id === c.planId); if (!plan) return c;
          return { ...c, mined: c.mined + (c.invested * (plan.dailyRoi / 100)) / 240 };
        });
        const newInvestments = s.investments.map((iv) => {
          if (!iv.active) return iv;
          const plan = s.investmentPlans.find((p) => p.id === iv.planId); if (!plan) return iv;
          const daily = (iv.amount * (plan.roi / 100)) / Math.max(1, plan.durationDays);
          return { ...iv, earnings: iv.earnings + daily / 240 };
        });
        // settle expired open trades
        const wallets = { ...s.wallets };
        const nowMs = Date.now();
        const newTrades = s.trades.map((t) => {
          if (t.status !== "open" || !t.expiresAt || new Date(t.expiresAt).getTime() > nowMs) return t;
          const win = Math.random() > 0.42;
          const lev = Math.min(t.leverage, 10);
          const pnl = win ? t.amount * (0.05 + Math.random() * 0.15) * lev : -t.amount * (0.03 + Math.random() * 0.1) * lev;
          const w = wallets[t.userId] ?? { balance: 0, totalProfit: 0, totalDeposit: 0, totalWithdrawal: 0, bonus: 0 };
          wallets[t.userId] = { ...w, balance: w.balance + t.amount + pnl, totalProfit: w.totalProfit + Math.max(0, pnl) };
          return { ...t, pnl, status: (win ? "win" : "loss") as Trade["status"] };
        });
        set({ botActivations: newActivations, copyPositions: newCopy, miningContracts: newMining, investments: newInvestments, trades: newTrades, wallets });
      },
    }),
    {
      name: "vietai-store",
      version: 4,
      migrate: (persisted: any, version: number) => {
        if (!persisted) return persisted;
        if (version < 2) {
          const existing: Review[] = Array.isArray(persisted.reviews) ? persisted.reviews : [];
          const seen = new Set<string>();
          const seeded: Review[] = seedReviewData.map(([name, rating, title, body, sentiment, createdAt]) => ({
            id: uid(), userId: null, name, rating, title, body, sentiment, generated: false, published: true, createdAt,
          }));
          const merged = [...seeded, ...existing].filter((r) => {
            const k = r.name.toLowerCase();
            if (seen.has(k)) return false;
            seen.add(k);
            return true;
          });
          const plans: MiningPlan[] = Array.isArray(persisted.miningPlans) ? persisted.miningPlans : [];
          const planIds = new Set(plans.map((p) => p.id));
          persisted.miningPlans = [
            ...plans.map((p) => ({ ...p, kind: p.kind ?? "crypto", users: p.users ?? seedMiningPlans.find((x) => x.id === p.id)?.users ?? 1200 })),
            ...seedMiningPlans.filter((p) => !planIds.has(p.id)),
          ];
          persisted.bots = (Array.isArray(persisted.bots) ? persisted.bots : seedBots).map((b: Bot) => ({
            ...b, users: b.users ?? seedBots.find((x) => x.id === b.id)?.users ?? 3200,
          }));
          persisted.reviews = merged;
        }
        if (version < 3) {
          if (!Array.isArray(persisted.investmentPlans) || persisted.investmentPlans.length === 0) persisted.investmentPlans = seedInvestmentPlans;
          if (!Array.isArray(persisted.investments)) persisted.investments = [];
        }
        if (version < 4) {
          if (!persisted.settings) persisted.settings = { transferFeePct: 1.5, transferFeeFlat: 2 };
        }
        return persisted;
      },
    }
  )
);