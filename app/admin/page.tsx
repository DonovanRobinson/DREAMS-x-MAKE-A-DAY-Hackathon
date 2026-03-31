import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { verifyToken } from "../../lib/auth";
import { prisma } from "../../lib/prisma";
import { getPoolUSDCBalance } from "../../lib/blockchain";
import { formatUSDC, truncateAddress } from "../../lib/utils";
import { CATEGORY_LABELS } from "../../lib/constants";
import { AdminActions } from "../../components/admin/AdminActions";

async function getAdminData() {
  const [applications, pendingCount, approvedToday, poolBalance] = await Promise.all([
    prisma.application.findMany({
      where: { status: { in: ["pending", "approved"] } },
      orderBy: { created_at: "asc" },
    }),
    prisma.application.count({ where: { status: "pending" } }),
    prisma.payout.count({
      where: {
        status: "confirmed",
        created_at: { gte: new Date(new Date().setHours(0, 0, 0, 0)) },
      },
    }),
    getPoolUSDCBalance().catch(() => 0),
  ]);
  return { applications, pendingCount, approvedToday, poolBalance };
}

export default async function AdminPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("admin_token")?.value;
  if (!token || !verifyToken(token)) redirect("/admin/login");

  const { applications, pendingCount, approvedToday, poolBalance } = await getAdminData();

  const priorityColor = { high: "red", medium: "yellow", low: "green" } as const;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Admin header */}
      <div className="bg-[#1B4332] text-white px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-2xl">🌱</span>
          <h1 className="font-bold text-lg">PFF Admin Dashboard</h1>
        </div>
        <a href="/admin/logout" className="text-white/60 text-sm hover:text-white">Sign out</a>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-8">
        {/* Stats bar */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          <StatBox value={String(pendingCount)} label="Pending" />
          <StatBox value={String(approvedToday)} label="Approved Today" />
          <StatBox value={formatUSDC(poolBalance)} label="Pool Balance" />
        </div>

        {/* Applications queue */}
        <h2 className="text-xl font-bold text-[#1B4332] mb-4">Application Queue</h2>
        {applications.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 p-12 text-center text-gray-400">
            No pending applications.
          </div>
        ) : (
          <div className="space-y-3">
            {applications.map((app) => {
              const priority = (app.priority || "medium") as "high" | "medium" | "low";
              const colorMap = { high: "#ef4444", medium: "#f59e0b", low: "#22c55e" };
              return (
                <div key={app.id} className="bg-white rounded-xl border border-gray-200 p-5">
                  <div className="flex items-start justify-between gap-4 flex-wrap">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <span
                          className="inline-block w-2 h-2 rounded-full"
                          style={{ backgroundColor: colorMap[priority] }}
                        />
                        <span className="font-semibold text-[#1B4332]">{app.father_name}</span>
                        <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                          {CATEGORY_LABELS[app.category] || app.category}
                        </span>
                        <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                          app.status === "approved" ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"
                        }`}>
                          {app.status}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 mb-2 line-clamp-2">{app.reason}</p>
                      <p className="text-xs text-gray-400 font-mono">{truncateAddress(app.wallet_address)}</p>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <span className="text-lg font-bold text-[#1B4332]">
                        {formatUSDC(parseFloat(app.amount_requested.toString()))}
                      </span>
                      {app.status === "pending" && (
                        <AdminActions
                          applicationId={app.id}
                          fatherName={app.father_name}
                          amount={parseFloat(app.amount_requested.toString())}
                        />
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function StatBox({ value, label }: { value: string; label: string }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4 text-center">
      <div className="text-2xl font-bold text-[#1B4332]">{value}</div>
      <div className="text-xs text-gray-400 uppercase tracking-wide mt-0.5">{label}</div>
    </div>
  );
}
