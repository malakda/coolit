import React, { useState } from 'react';
import { Check, FileCheck2, ShieldAlert, Sliders, Users, X } from 'lucide-react';
import type { Lang } from '../i18n';
import type { Order, PlatformConfig, ReportRecord, User } from '../types';

interface AdminViewProps {
  lang: Lang;
  users: User[];
  orders: Order[];
  reports: ReportRecord[];
  config: PlatformConfig;
  onRefresh: () => void;
}

export const AdminView: React.FC<AdminViewProps> = ({
  lang,
  users,
  orders,
  reports,
  config,
  onRefresh,
}) => {
  const [commissionPct, setCommissionPct] = useState(Math.round(config.commissionRate * 100));
  const [serviceFee, setServiceFee] = useState(config.serviceFeeEur);
  const [savedMsg, setSavedMsg] = useState('');

  const cooks = users.filter((u) => u.role === 'cook');
  const disputes = orders.filter((o) => o.status === 'disputed' || o.dispute);

  const handleVerifyCook = async (cookId: string, verificationStatus: 'verified' | 'rejected') => {
    await fetch(`/api/admin/cooks/${cookId}/verify`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ verificationStatus }),
    });
    onRefresh();
  };

  const handleToggleUserStatus = async (userId: string, status: 'active' | 'suspended') => {
    await fetch(`/api/admin/users/${userId}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    onRefresh();
  };

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch('/api/admin/config', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        commissionRate: commissionPct / 100,
        serviceFeeEur: serviceFee,
      }),
    });
    setSavedMsg('Commission & service fee updated.');
    setTimeout(() => setSavedMsg(''), 2500);
    onRefresh();
  };

  const handleResolveDispute = async (
    orderId: string,
    paymentStatus: 'refunded' | 'partial_refund' | 'released',
    resolution: string
  ) => {
    await fetch(`/api/admin/disputes/${orderId}/resolve`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ paymentStatus, resolution }),
    });
    onRefresh();
  };

  return (
    <div className="p-4 sm:p-6 max-w-5xl mx-auto space-y-6 pb-24">
      <div>
        <h2 className="font-display text-2xl font-bold text-[#161514]">
          {lang === 'fr' ? 'Console Administrateur COOLIT' : 'COOLIT Admin Operations'}
        </h2>
        <p className="text-xs text-[#161514]/60">
          Approve cooks, review hygiene documents, manage disputes, and configure Stripe commission fees.
        </p>
      </div>

      {/* Commission Configurator */}
      <form
        onSubmit={handleSaveConfig}
        className="p-5 rounded-2xl bg-white border border-[#161514]/12 space-y-4"
      >
        <div className="flex items-center justify-between">
          <h3 className="font-display text-base font-bold flex items-center gap-2">
            <Sliders className="w-4 h-4 text-[#E85D2C]" /> Commission &amp; Service Fee
          </h3>
          {savedMsg && <span className="text-xs font-semibold text-emerald-700">{savedMsg}</span>}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
          <div>
            <label className="block text-xs font-semibold text-[#161514]/70 mb-1">
              Commission % (cooking only)
            </label>
            <input
              type="number"
              min={0}
              max={40}
              value={commissionPct}
              onChange={(e) => setCommissionPct(Number(e.target.value))}
              className="w-full h-11 px-3 rounded-xl border border-[#161514]/15 text-sm font-mono tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#161514]/70 mb-1">
              Service fee (€)
            </label>
            <input
              type="number"
              min={0}
              max={5}
              step={0.05}
              value={serviceFee}
              onChange={(e) => setServiceFee(Number(e.target.value))}
              className="w-full h-11 px-3 rounded-xl border border-[#161514]/15 text-sm font-mono tabular-nums"
            />
          </div>
          <button
            type="submit"
            className="h-11 rounded-xl bg-[#161514] text-white text-xs font-semibold"
          >
            Save Pricing Rules
          </button>
        </div>
      </form>

      {/* Cook Verification Queue */}
      <div className="p-5 rounded-2xl bg-white border border-[#161514]/12 space-y-3">
        <h3 className="font-display text-base font-bold flex items-center gap-2">
          <FileCheck2 className="w-4 h-4 text-[#E85D2C]" /> Cook Applications &amp; Hygiene Verification
        </h3>
        <div className="space-y-2.5">
          {cooks.map((cook) => (
            <div
              key={cook.id}
              className="p-3.5 rounded-xl bg-[#FAFAF8] border border-[#161514]/8 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div>
                <p className="text-sm font-bold text-[#161514]">
                  {cook.name} · <span className="text-xs font-normal text-[#161514]/65">{cook.city}</span>
                </p>
                <p className="text-xs text-[#161514]/65">
                  ID: {cook.idDocumentName || 'Pending'} · HACCP: {cook.hygieneCertName || 'Pending'}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span
                  className={`text-xs font-semibold capitalize px-2.5 py-1 rounded-lg ${
                    cook.verificationStatus === 'verified'
                      ? 'bg-emerald-100 text-emerald-800'
                      : cook.verificationStatus === 'pending'
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-red-100 text-red-800'
                  }`}
                >
                  {cook.verificationStatus}
                </span>
                {cook.verificationStatus !== 'verified' && (
                  <button
                    type="button"
                    onClick={() => handleVerifyCook(cook.id, 'verified')}
                    className="px-3 py-2 rounded-lg bg-[#E85D2C] text-white text-xs font-semibold flex items-center gap-1"
                  >
                    <Check className="w-3.5 h-3.5" /> Approve
                  </button>
                )}
                {cook.verificationStatus === 'pending' && (
                  <button
                    type="button"
                    onClick={() => handleVerifyCook(cook.id, 'rejected')}
                    className="px-3 py-2 rounded-lg border border-red-200 text-red-600 text-xs font-semibold flex items-center gap-1"
                  >
                    <X className="w-3.5 h-3.5" /> Reject
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Disputes & Refunds */}
      <div className="p-5 rounded-2xl bg-white border border-[#161514]/12 space-y-3">
        <h3 className="font-display text-base font-bold flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 text-[#E85D2C]" /> Disputes &amp; Safety Reports ({disputes.length + reports.length})
        </h3>
        {disputes.length === 0 && reports.length === 0 ? (
          <p className="text-xs text-[#161514]/60">No open disputes or safety reports.</p>
        ) : (
          <div className="space-y-2.5">
            {disputes.map((ord) => (
              <div key={ord.id} className="p-3.5 rounded-xl bg-red-50/50 border border-red-200 space-y-2 text-xs">
                <p className="font-bold">
                  Order {ord.id}: {ord.dishName} (€{ord.totalPaid.toFixed(2)}) — {ord.dispute?.reason}
                </p>
                <p className="text-[#161514]/70">{ord.dispute?.details}</p>
                {ord.dispute?.status === 'open' ? (
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => handleResolveDispute(ord.id, 'refunded', 'Full Stripe test refund issued')}
                      className="px-3 py-1.5 rounded-lg bg-red-600 text-white font-semibold"
                    >
                      Full Refund
                    </button>
                    <button
                      type="button"
                      onClick={() => handleResolveDispute(ord.id, 'partial_refund', '50% partial refund issued')}
                      className="px-3 py-1.5 rounded-lg bg-[#161514] text-white font-semibold"
                    >
                      Partial Refund
                    </button>
                    <button
                      type="button"
                      onClick={() => handleResolveDispute(ord.id, 'released', 'Escrow released to cook')}
                      className="px-3 py-1.5 rounded-lg border border-[#161514]/20 font-semibold"
                    >
                      Release Escrow
                    </button>
                  </div>
                ) : (
                  <p className="font-semibold text-emerald-700">Resolved: {ord.dispute?.resolution}</p>
                )}
              </div>
            ))}
            {reports.map((r) => (
              <div key={r.id} className="p-3 rounded-xl bg-[#FAFAF8] border border-[#161514]/10 text-xs">
                Report on {r.targetUserId} by {r.reporterId}: {r.reason}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Users & Orders Summary */}
      <div className="p-5 rounded-2xl bg-white border border-[#161514]/12 space-y-3">
        <h3 className="font-display text-base font-bold flex items-center gap-2">
          <Users className="w-4 h-4 text-[#E85D2C]" /> All Users ({users.length})
        </h3>
        <div className="space-y-2">
          {users.map((u) => (
            <div
              key={u.id}
              className="py-2.5 border-b last:border-b-0 border-[#161514]/8 flex items-center justify-between text-xs"
            >
              <div>
                <p className="font-semibold">
                  {u.name} ({u.role})
                </p>
                <p className="text-[#161514]/60">
                  {u.email} · {u.city}
                </p>
              </div>
              {u.role !== 'admin' && (
                <button
                  type="button"
                  onClick={() =>
                    handleToggleUserStatus(u.id, u.status === 'active' ? 'suspended' : 'active')
                  }
                  className={`px-3 py-1.5 rounded-lg font-semibold ${
                    u.status === 'active'
                      ? 'border border-[#161514]/15 text-[#161514]/75'
                      : 'bg-emerald-600 text-white'
                  }`}
                >
                  {u.status === 'active' ? 'Suspend' : 'Reactivate'}
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
