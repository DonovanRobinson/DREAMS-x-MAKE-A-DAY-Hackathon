"use client";

import { useState } from "react";
import { Button } from "../../components/ui/Button";
import { isValidEthAddress } from "../../lib/utils";
import { MIN_GRANT, MAX_GRANT } from "../../lib/constants";

const CATEGORIES = [
  { value: "baby_supplies", label: "Baby Supplies" },
  { value: "rent_utilities", label: "Rent / Utilities" },
  { value: "transportation", label: "Transportation" },
  { value: "work_tools", label: "Work Tools" },
  { value: "medical_health", label: "Medical / Health" },
  { value: "groceries", label: "Groceries" },
];

export default function ApplyPage() {
  const [form, setForm] = useState({
    father_name: "",
    category: "",
    amount_requested: 50,
    wallet_address: "",
    reason: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  function set(field: string, value: string | number) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!form.father_name.trim()) return setError("Please enter your name.");
    if (!form.category) return setError("Please select a category.");
    if (!form.wallet_address || !isValidEthAddress(form.wallet_address))
      return setError("Please enter a valid Ethereum wallet address (0x...).");
    if (!form.reason.trim() || form.reason.length < 20)
      return setError("Please provide at least 20 characters explaining your need.");

    setLoading(true);
    const res = await fetch("/api/v1/applications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setLoading(false);

    if (res.ok) {
      setSubmitted(true);
    } else {
      const data = await res.json();
      setError(data.error || "Submission failed. Please try again.");
    }
  }

  if (submitted) {
    return (
      <div className="max-w-lg mx-auto py-20 px-4 text-center">
        <div className="text-6xl mb-6">✅</div>
        <h1 className="text-4xl text-[#1B4332] mb-4" style={{ fontFamily: "var(--font-serif, serif)" }}>
          Application Received
        </h1>
        <p className="text-gray-600 mb-4">
          Thank you, {form.father_name}. Our team will review your request within 24 hours. If approved, USDC will be sent directly to your wallet.
        </p>
        <p className="text-sm text-gray-400">Wallet: {form.wallet_address}</p>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto py-16 px-4">
      <h1 className="text-4xl text-[#1B4332] mb-2" style={{ fontFamily: "var(--font-serif, serif)" }}>
        Apply for Aid
      </h1>
      <p className="text-gray-500 mb-8">
        First-time fathers in Greensboro, NC can request ${MIN_GRANT}–${MAX_GRANT} USDC for essential needs.
      </p>

      <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border border-[#e2f5e9] p-8 space-y-5">
        <div>
          <label className="block text-sm font-semibold text-[#1B4332] mb-1.5">Full Name *</label>
          <input
            type="text"
            value={form.father_name}
            onChange={(e) => set("father_name", e.target.value)}
            placeholder="Your full name"
            className="w-full border border-[#e2f5e9] rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#52B788]"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-[#1B4332] mb-1.5">Category of Need *</label>
          <select
            value={form.category}
            onChange={(e) => set("category", e.target.value)}
            className="w-full border border-[#e2f5e9] rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#52B788] bg-white"
          >
            <option value="">Select a category...</option>
            {CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>{c.label}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-semibold text-[#1B4332] mb-1.5">
            Amount Requested: <span className="text-[#52B788]">${form.amount_requested} USDC</span>
          </label>
          <input
            type="range"
            min={MIN_GRANT}
            max={MAX_GRANT}
            step={5}
            value={form.amount_requested}
            onChange={(e) => set("amount_requested", parseInt(e.target.value))}
            className="w-full accent-[#52B788]"
          />
          <div className="flex justify-between text-xs text-gray-400 mt-1">
            <span>${MIN_GRANT}</span>
            <span>${MAX_GRANT}</span>
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-[#1B4332] mb-1.5">Wallet Address (0x...) *</label>
          <input
            type="text"
            value={form.wallet_address}
            onChange={(e) => set("wallet_address", e.target.value)}
            placeholder="0x..."
            className="w-full border border-[#e2f5e9] rounded-lg px-3 py-2.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#52B788]"
          />
          <p className="text-xs text-gray-400 mt-1">Funds will be sent here. Must be on Base network.</p>
        </div>

        <div>
          <label className="block text-sm font-semibold text-[#1B4332] mb-1.5">Explain Your Need *</label>
          <textarea
            value={form.reason}
            onChange={(e) => set("reason", e.target.value)}
            rows={4}
            placeholder="Tell us how these funds will help you and your child..."
            className="w-full border border-[#e2f5e9] rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#52B788] resize-none"
          />
          <p className="text-xs text-gray-400 mt-1">{form.reason.length} characters (min 20)</p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

        <Button type="submit" variant="primary" size="lg" className="w-full" loading={loading}>
          Submit Application
        </Button>
      </form>
    </div>
  );
}
