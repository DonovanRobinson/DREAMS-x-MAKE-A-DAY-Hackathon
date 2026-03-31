"use client";

import { useState } from "react";
import { useAccount, useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { parseUnits } from "viem";
import { Button } from "../../components/ui/Button";
import { USDC_CONTRACT_ADDRESS, USDC_ABI, POOL_WALLET_ADDRESS, DONATION_PRESETS, USDC_DECIMALS, BASESCAN_URL } from "../../lib/constants";

export default function DonatePage() {
  const { isConnected } = useAccount();
  const [amount, setAmount] = useState(50);
  const [custom, setCustom] = useState("");
  const [donorName, setDonorName] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [txHash, setTxHash] = useState<`0x${string}` | undefined>();

  const finalAmount = custom ? parseFloat(custom) : amount;

  const { writeContract, isPending, data: hash } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });

  async function handleDonate() {
    if (!finalAmount || finalAmount < 1) return;
    const parsedAmount = parseUnits(finalAmount.toString(), USDC_DECIMALS);
    writeContract(
      {
        address: USDC_CONTRACT_ADDRESS,
        abi: USDC_ABI,
        functionName: "transfer",
        args: [POOL_WALLET_ADDRESS, parsedAmount],
      },
      {
        onSuccess: async (hash) => {
          setTxHash(hash);
          await fetch("/api/v1/donations", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              tx_hash: hash,
              amount: finalAmount,
              donor_name: donorName || "Anonymous",
            }),
          });
          setSubmitted(true);
        },
      }
    );
  }

  if (submitted && txHash) {
    return (
      <div className="max-w-lg mx-auto py-20 px-4 text-center">
        <div className="text-6xl mb-6">🎉</div>
        <h1 className="text-4xl text-[#1B4332] mb-4" style={{ fontFamily: "var(--font-serif, serif)" }}>
          Thank you{donorName ? `, ${donorName}` : ""}!
        </h1>
        <p className="text-gray-600 mb-6">
          Your donation of <strong>${finalAmount} USDC</strong> is being confirmed on Base.
        </p>
        <a
          href={`${BASESCAN_URL}/tx/${txHash}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-block bg-[#1B4332] text-white px-6 py-3 rounded-lg text-sm font-medium hover:bg-[#0d2b20] transition-colors mb-4"
        >
          View on BaseScan ↗
        </a>
        <p className="text-xs text-gray-400">{isConfirming ? "Waiting for confirmation..." : isSuccess ? "Confirmed!" : ""}</p>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto py-16 px-4">
      <h1 className="text-4xl text-[#1B4332] mb-2" style={{ fontFamily: "var(--font-serif, serif)" }}>
        Donate USDC
      </h1>
      <p className="text-gray-500 mb-8">100% of your donation goes into the pool wallet on Base.</p>

      {!isConnected ? (
        <div className="bg-white rounded-xl shadow-sm border border-[#e2f5e9] p-8 text-center">
          <p className="text-gray-600 mb-6">Connect your wallet to donate USDC on Base.</p>
          <ConnectButton />
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-[#e2f5e9] p-8 space-y-6">
          {/* Amount presets */}
          <div>
            <label className="block text-sm font-semibold text-[#1B4332] mb-3">Select Amount (USDC)</label>
            <div className="grid grid-cols-3 gap-2 mb-3">
              {DONATION_PRESETS.map((p) => (
                <button
                  key={p}
                  onClick={() => { setAmount(p); setCustom(""); }}
                  className={`py-2.5 rounded-lg text-sm font-semibold border transition-all ${
                    amount === p && !custom
                      ? "bg-[#1B4332] text-white border-[#1B4332]"
                      : "border-[#e2f5e9] text-[#1B4332] hover:border-[#52B788]"
                  }`}
                >
                  ${p}
                </button>
              ))}
            </div>
            <input
              type="number"
              placeholder="Custom amount"
              value={custom}
              onChange={(e) => setCustom(e.target.value)}
              className="w-full border border-[#e2f5e9] rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#52B788]"
            />
          </div>

          {/* Donor name */}
          <div>
            <label className="block text-sm font-semibold text-[#1B4332] mb-2">
              Your Name <span className="text-gray-400 font-normal">(optional)</span>
            </label>
            <input
              type="text"
              placeholder="Anonymous"
              value={donorName}
              onChange={(e) => setDonorName(e.target.value)}
              className="w-full border border-[#e2f5e9] rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#52B788]"
            />
          </div>

          <Button
            variant="primary"
            size="lg"
            className="w-full"
            onClick={handleDonate}
            loading={isPending || isConfirming}
            disabled={!finalAmount || finalAmount < 1}
          >
            Send ${finalAmount || "?"} USDC
          </Button>

          <p className="text-xs text-gray-400 text-center">
            You will be prompted to approve the USDC transfer in your wallet.
          </p>
        </div>
      )}
    </div>
  );
}
