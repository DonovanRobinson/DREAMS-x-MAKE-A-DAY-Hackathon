import { baseSepolia, base } from "wagmi/chains";

export const CHAIN_ID = parseInt(process.env.NEXT_PUBLIC_CHAIN_ID || "84532");
export const IS_MAINNET = CHAIN_ID === 8453;
export const CHAIN = IS_MAINNET ? base : baseSepolia;

export const USDC_CONTRACT_ADDRESS =
  (process.env.USDC_CONTRACT_ADDRESS as `0x${string}`) ||
  "0x036CbD53842c5426634e7929541eC2318f3dCF7e";

export const BASESCAN_URL =
  process.env.NEXT_PUBLIC_BASESCAN_URL || "https://sepolia.basescan.org";

export const POOL_WALLET_ADDRESS =
  (process.env.POOL_WALLET_ADDRESS as `0x${string}`) || "0x0000000000000000000000000000000000000000";

export const USDC_ABI = [
  {
    name: "transfer",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [
      { name: "to", type: "address" },
      { name: "value", type: "uint256" },
    ],
    outputs: [{ name: "", type: "bool" }],
  },
  {
    name: "balanceOf",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "account", type: "address" }],
    outputs: [{ name: "", type: "uint256" }],
  },
  {
    name: "decimals",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "uint8" }],
  },
] as const;

// USDC has 6 decimals
export const USDC_DECIMALS = 6;

export const DONATION_PRESETS = [25, 50, 100, 150, 250, 500];
export const MIN_GRANT = 25;
export const MAX_GRANT = 150;

export const CATEGORY_LABELS: Record<string, string> = {
  baby_supplies: "Baby Supplies",
  rent_utilities: "Rent / Utilities",
  transportation: "Transportation",
  work_tools: "Work Tools",
  medical_health: "Medical / Health",
  groceries: "Groceries",
};
