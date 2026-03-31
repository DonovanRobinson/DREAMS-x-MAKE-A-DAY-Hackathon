"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "../ui/Button";

export function AdminActions({
  applicationId,
  fatherName,
  amount,
}: {
  applicationId: string;
  fatherName: string;
  amount: number;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState<"approve" | "deny" | null>(null);

  async function approve() {
    if (!confirm(`Approve $${amount} USDC for ${fatherName}? This will send funds immediately.`)) return;
    setLoading("approve");
    const res = await fetch(`/api/v1/admin/applications/${applicationId}/approve`, { method: "POST" });
    setLoading(null);
    if (res.ok) {
      router.refresh();
    } else {
      const data = await res.json();
      alert(data.error || "Failed to approve.");
    }
  }

  async function deny() {
    if (!confirm(`Deny application from ${fatherName}?`)) return;
    setLoading("deny");
    const res = await fetch(`/api/v1/admin/applications/${applicationId}/deny`, { method: "POST" });
    setLoading(null);
    if (res.ok) {
      router.refresh();
    } else {
      alert("Failed to deny.");
    }
  }

  return (
    <div className="flex gap-2">
      <Button variant="primary" size="sm" onClick={approve} loading={loading === "approve"}>
        Approve
      </Button>
      <Button variant="danger" size="sm" onClick={deny} loading={loading === "deny"}>
        Deny
      </Button>
    </div>
  );
}
