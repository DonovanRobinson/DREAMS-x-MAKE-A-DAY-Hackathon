import { createPublicClient, createWalletClient, http, parseUnits, formatUnits } from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { CHAIN, USDC_CONTRACT_ADDRESS, USDC_ABI, USDC_DECIMALS, POOL_WALLET_ADDRESS } from "./constants";

const alchemyRpc = `https://base-sepolia.g.alchemy.com/v2/${process.env.ALCHEMY_API_KEY}`;
const mainnetRpc = `https://base-mainnet.g.alchemy.com/v2/${process.env.ALCHEMY_API_KEY}`;
const IS_MAINNET = process.env.NEXT_PUBLIC_CHAIN_ID === "8453";

export const publicClient = createPublicClient({
  chain: CHAIN,
  transport: http(IS_MAINNET ? mainnetRpc : alchemyRpc),
});

function getWalletClient() {
  const privateKey = process.env.POOL_WALLET_PRIVATE_KEY;
  if (!privateKey) throw new Error("POOL_WALLET_PRIVATE_KEY not set");
  const account = privateKeyToAccount(privateKey as `0x${string}`);
  return createWalletClient({
    account,
    chain: CHAIN,
    transport: http(IS_MAINNET ? mainnetRpc : alchemyRpc),
  });
}

export async function getPoolUSDCBalance(): Promise<number> {
  const raw = await publicClient.readContract({
    address: USDC_CONTRACT_ADDRESS,
    abi: USDC_ABI,
    functionName: "balanceOf",
    args: [POOL_WALLET_ADDRESS],
  });
  return parseFloat(formatUnits(raw as bigint, USDC_DECIMALS));
}

export async function getPoolETHBalance(): Promise<number> {
  const raw = await publicClient.getBalance({ address: POOL_WALLET_ADDRESS });
  return parseFloat(formatUnits(raw, 18));
}

export async function sendUSDC(toAddress: `0x${string}`, amountUSDC: number): Promise<`0x${string}`> {
  const walletClient = getWalletClient();
  const amount = parseUnits(amountUSDC.toString(), USDC_DECIMALS);
  const txHash = await walletClient.writeContract({
    address: USDC_CONTRACT_ADDRESS,
    abi: USDC_ABI,
    functionName: "transfer",
    args: [toAddress, amount],
  });
  return txHash;
}

export async function verifyTransaction(txHash: `0x${string}`): Promise<boolean> {
  try {
    const receipt = await publicClient.getTransactionReceipt({ hash: txHash });
    return receipt.status === "success";
  } catch {
    return false;
  }
}

export function checkGasAlert(ethBalance: number) {
  if (ethBalance < 0.002) {
    console.error(
      `[PFF GAS ALERT] Pool wallet ETH balance is ${ethBalance} ETH — below 0.002 threshold. Fund immediately.`
    );
  }
}
