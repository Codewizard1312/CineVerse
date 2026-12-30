"use client";

import { useEffect, useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import type { AuditLogEntry, ContentReport } from "@/types/cineverse";
import { useCineVerseStore } from "@/store/useCineVerseStore";

interface AdminUserRow { id: string; email: string; fullName: string; role: "user" | "admin"; profileCount: number; createdAt: string; }

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [reports, setReports] = useState<ContentReport[]>([]);
  const [logs, setLogs] = useState<AuditLogEntry[]>([]);
  const pushToast = useCineVerseStore((s) => s.pushToast);

  const load = () => fetch("/api/admin/users").then((r) => (r.ok ? r.json() : null)).then((d) => { if (d) { setUsers(d.users ?? []); setReports(d.reports ?? []); setLogs(d.auditLogs ?? []); } });
  useEffect(() => { load(); }, []);

  const changeRole = async (u: AdminUserRow) => {
    const nextRole = u.role === "admin" ? "user" : "admin";
    if (!window.confirm(`Change ${u.email} role to ${nextRole.toUpperCase()}?`)) return;
    const res = await fetch("/api/admin/users", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ accountId: u.id, role: nextRole }) });
    if (res.ok) { pushToast(`Updated role for ${u.email}`, "success"); load(); }
  };

  const updateReport = async (id: string, status: "resolved" | "dismissed") => {
    const res = await fetch(`/api/admin/reports/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }) });
    if (res.ok) { pushToast(`Report marked ${status}`, "info"); load(); }
  };

  return (
    <AdminShell>
      <div className="space-y-8">
        <h1 className="text-2xl sm:text-4xl font-black text-white border-b border-white/10 pb-5">Users, Reports & Audit Trail</h1>

        <section className="space-y-3">
          <h2 className="text-lg font-bold text-white">Accounts & Roles</h2>
          <div className="overflow-x-auto rounded-lg border border-white/10 bg-[#141414]">
            <table className="w-full text-xs text-left">
              <thead className="bg-[#1C1C1C] text-[#808080] border-b border-white/10"><tr><th className="p-3">Name</th><th className="p-3">Email</th><th className="p-3">Profiles</th><th className="p-3">Role</th><th className="p-3 text-right">Action</th></tr></thead>
              <tbody className="divide-y divide-white/5 text-[#D4D4D4]">
                {users.map((u) => (
                  <tr key={u.id}><td className="p-3 font-semibold text-white">{u.fullName}</td><td className="p-3">{u.email}</td><td className="p-3">{u.profileCount}</td><td className="p-3 uppercase font-bold text-[#E50914]">{u.role}</td><td className="p-3 text-right"><button type="button" onClick={() => changeRole(u)} className="rounded border border-white/20 px-2.5 py-1 hover:border-white">Toggle Role</button></td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-bold text-white">Content Reports Queue</h2>
          <div className="space-y-2">
            {reports.map((r) => (
              <div key={r.id} className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-white/10 bg-[#141414] p-4 text-xs">
                <div><p className="font-bold text-white">{r.reason} — <span className="text-[#B3B3B3] font-normal">{r.titleId}</span></p><p className="text-[#808080] mt-0.5">{r.details}</p></div>
                <div className="flex items-center gap-2">
                  <span className="uppercase rounded bg-white/10 px-2 py-0.5 text-[10px]">{r.status}</span>
                  {r.status === "open" ? (
                    <>
                      <button type="button" onClick={() => updateReport(r.id, "resolved")} className="rounded bg-emerald-600 px-2.5 py-1 font-semibold text-white">Resolve</button>
                      <button type="button" onClick={() => updateReport(r.id, "dismissed")} className="rounded border border-white/20 px-2.5 py-1 text-[#B3B3B3]">Dismiss</button>
                    </>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-bold text-white">Admin Audit Log</h2>
          <div className="rounded-lg border border-white/10 bg-[#141414] divide-y divide-white/5 text-xs">
            {logs.map((l) => (
              <div key={l.id} className="p-3.5 flex flex-wrap justify-between gap-2">
                <span><strong className="text-[#E50914]">{l.action}</strong> • <span className="text-white">{l.summary}</span></span>
                <span className="text-[#808080]">{l.actorEmail} • {new Date(l.createdAt).toLocaleString()}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </AdminShell>
  );
}
