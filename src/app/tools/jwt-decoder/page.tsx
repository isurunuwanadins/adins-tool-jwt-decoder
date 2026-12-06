'use client';

import React, { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import {
  KeyRound,
  ChevronLeft,
  ChevronRight,
  Sun,
  Moon,
  Copy,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  ShieldCheck,
  Clock,
  SlidersHorizontal,
} from 'lucide-react';

const SAMPLE_JWT = `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IklzdXJ1IFNhbWVlcmEiLCJyb2xlIjoiU29mdHdhcmUgQXJjaGl0ZWN0IiwiaWF0IjoxNzAxMDAwMDAwLCJleHAiOjE5MTYyMzkwMjJ9.4V_J38uN3_3XN280-sample-sig`;

function decodeBase64Url(part: string): string {
  let b64 = part.replace(/-/g, '+').replace(/_/g, '/');
  while (b64.length % 4) b64 += '=';
  return decodeURIComponent(escape(atob(b64)));
}

export default function JwtDecoderPage() {
  const [jwt, setJwt] = useState('');
  const [railCollapsed, setRailCollapsed] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    setIsDark(document.documentElement.classList.contains('dark'));
  }, []);

  const toggleTheme = () => {
    const next = !isDark;
    setIsDark(next);
    document.documentElement.classList.toggle('dark', next);
    try {
      localStorage.setItem('theme', next ? 'dark' : 'light');
    } catch {}
  };

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 2000);
  };

  const decoded = useMemo(() => {
    if (!jwt.trim()) {
      return { empty: true, error: null as string | null, header: null as Record<string, unknown> | null, payload: null as Record<string, unknown> | null, signature: '', isExpired: null as boolean | null };
    }
    try {
      const parts = jwt.trim().split('.');
      if (parts.length < 2) {
        return { empty: false, error: 'JWT must have at least Header and Payload separated by "."', header: null, payload: null, signature: '', isExpired: null };
      }
      const header = JSON.parse(decodeBase64Url(parts[0])) as Record<string, unknown>;
      const payload = JSON.parse(decodeBase64Url(parts[1])) as Record<string, unknown>;
      const signature = parts[2] || '';
      const exp = typeof payload.exp === 'number' ? payload.exp : null;
      const isExpired = exp !== null ? exp < Math.floor(Date.now() / 1000) : null;
      return { empty: false, error: null, header, payload, signature, isExpired };
    } catch {
      return { empty: false, error: 'Malformed Base64URL or JSON in JWT token.', header: null, payload: null, signature: '', isExpired: null };
    }
  }, [jwt]);

  const formatEpoch = (val: unknown) => {
    if (typeof val !== 'number') return null;
    return new Date(val * 1000).toLocaleString();
  };

  const handleCopy = async (label: string, obj: unknown) => {
    if (!obj) return;
    await navigator.clipboard.writeText(JSON.stringify(obj, null, 2));
    showToast(`Copied ${label}`);
  };

  return (
    <div className="fixed inset-0 z-[90] w-full h-[100dvh] overflow-hidden flex flex-col bg-[#F3F5F8] dark:bg-[#0B0F17] text-[#0F172A] dark:text-slate-100 transition-colors">
      <header className="h-[52px] shrink-0 bg-white dark:bg-[#111827] border-b border-[#E5E7EB] dark:border-slate-800 px-3 sm:px-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <Link
            href="/tools"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#F8FAFC] dark:bg-slate-800 border border-[#CBD5E1] dark:border-slate-700 hover:bg-[#EFF6FF] dark:hover:bg-slate-700 text-[12px] font-semibold shrink-0"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Back to Tools</span>
            <span className="sm:hidden">Tools</span>
          </Link>
          <div className="min-w-0">
            <div className="text-[14px] font-bold truncate flex items-center gap-1.5">
              <KeyRound className="w-4 h-4 text-[#2563EB] shrink-0" />
              JWT Token Inspector &amp; Decoder
            </div>
            <div className="text-[11px] text-[#94A3B8] truncate">
              Header • Claims Payload • Expiry Check • 100% Client-Side
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {decoded.isExpired !== null && (
            <span className={`hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold ${decoded.isExpired ? 'bg-rose-50 dark:bg-rose-500/15 text-rose-600 dark:text-rose-400' : 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'}`}>
              {decoded.isExpired ? <AlertTriangle className="w-3.5 h-3.5" /> : <ShieldCheck className="w-3.5 h-3.5" />}
              {decoded.isExpired ? 'Expired Token' : 'Active Token'}
            </span>
          )}
          <button
            type="button"
            onClick={() => setJwt('')}
            className="p-2 rounded-lg bg-[#F8FAFC] dark:bg-slate-800 border border-[#CBD5E1] dark:border-slate-700 text-rose-500 cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={toggleTheme}
            className="p-2 rounded-lg bg-[#F8FAFC] dark:bg-slate-800 border border-[#CBD5E1] dark:border-slate-700 cursor-pointer"
          >
            {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
          </button>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        <aside className={`hidden md:flex flex-col shrink-0 bg-white dark:bg-[#111827] border-r border-[#E5E7EB] dark:border-slate-800 transition-all duration-200 ${railCollapsed ? 'w-[52px]' : 'w-[252px]'}`}>
          <div className="p-2.5 border-b border-[#E5E7EB] dark:border-slate-800 flex items-center justify-between">
            {!railCollapsed && (
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-1.5 flex items-center gap-1.5">
                <SlidersHorizontal className="w-3.5 h-3.5 text-[#2563EB]" /> Inspector
              </span>
            )}
            <button type="button" onClick={() => setRailCollapsed((v) => !v)} className="p-1.5 rounded-lg hover:bg-[#F8FAFC] dark:hover:bg-slate-800 text-slate-500 ml-auto cursor-pointer">
              {railCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            </button>
          </div>
          {!railCollapsed && (
            <div className="flex-1 overflow-y-auto p-3 space-y-4 text-xs">
              <div className="space-y-1.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Sample</div>
                <button
                  type="button"
                  onClick={() => {
                    setJwt(SAMPLE_JWT);
                    showToast('Loaded sample JWT');
                  }}
                  className="w-full text-left px-3 py-2 rounded-lg bg-[#EFF6FF] dark:bg-blue-600/15 border border-[#2563EB]/30 text-[#2563EB] dark:text-blue-400 font-bold cursor-pointer"
                >
                  Load Sample Bearer JWT
                </button>
              </div>

              {decoded.payload && (
                <div className="space-y-2 p-3 rounded-xl bg-[#F8FAFC] dark:bg-slate-800/60 border border-[#E5E7EB] dark:border-slate-700">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[#2563EB]" /> Timestamps
                  </div>
                  {formatEpoch(decoded.payload.iat) && (
                    <div>
                      <div className="text-[10px] text-slate-400">Issued At (iat)</div>
                      <div className="font-mono text-[11px] font-semibold">{formatEpoch(decoded.payload.iat)}</div>
                    </div>
                  )}
                  {formatEpoch(decoded.payload.exp) && (
                    <div>
                      <div className="text-[10px] text-slate-400">Expires At (exp)</div>
                      <div className="font-mono text-[11px] font-semibold">{formatEpoch(decoded.payload.exp)}</div>
                    </div>
                  )}
                  {formatEpoch(decoded.payload.nbf) && (
                    <div>
                      <div className="text-[10px] text-slate-400">Not Before (nbf)</div>
                      <div className="font-mono text-[11px] font-semibold">{formatEpoch(decoded.payload.nbf)}</div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </aside>

        <main className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 min-w-0">
          {toastMsg && (
            <div className="fixed top-20 right-6 z-50 px-4 py-2 rounded-xl bg-slate-900 dark:bg-slate-800 text-white text-xs font-semibold shadow-xl flex items-center gap-2 border border-slate-700">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              {toastMsg}
            </div>
          )}

          <section className="rounded-2xl bg-white dark:bg-[#111827] border border-[#E5E7EB] dark:border-slate-800 shadow-sm overflow-hidden">
            <div className="px-4 py-2.5 border-b border-[#E5E7EB] dark:border-slate-800 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Encoded JWT Token</span>
              <span className="text-[11px] font-mono text-slate-400">{jwt.trim() ? `${jwt.trim().split('.').length} segments` : 'Empty'}</span>
            </div>
            <textarea
              rows={4}
              value={jwt}
              onChange={(e) => setJwt(e.target.value)}
              spellCheck={false}
              placeholder="Paste eyJhbGciOi... JWT string here..."
              className="w-full p-4 bg-transparent font-mono text-xs text-[#2563EB] dark:text-cyan-400 outline-none resize-none break-all"
            />
          </section>

          {decoded.error && (
            <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-800/40 text-rose-600 dark:text-rose-400 text-xs font-mono flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              {decoded.error}
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <section className="rounded-2xl bg-white dark:bg-[#111827] border border-[#E5E7EB] dark:border-slate-800 shadow-sm overflow-hidden flex flex-col">
              <div className="px-4 py-2.5 border-b border-[#E5E7EB] dark:border-slate-800 flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-rose-500">1. Header (Algorithm &amp; Type)</span>
                <button type="button" disabled={!decoded.header} onClick={() => handleCopy('Header JSON', decoded.header)} className="text-xs font-bold text-[#2563EB] disabled:opacity-40 flex items-center gap-1 cursor-pointer">
                  <Copy className="w-3 h-3" /> Copy
                </button>
              </div>
              <pre className="p-4 font-mono text-xs text-rose-600 dark:text-rose-400 overflow-auto min-h-[220px]">
                {decoded.header ? JSON.stringify(decoded.header, null, 2) : 'Paste a JWT token above to inspect its header.'}
              </pre>
            </section>

            <section className="rounded-2xl bg-white dark:bg-[#111827] border border-[#E5E7EB] dark:border-slate-800 shadow-sm overflow-hidden flex flex-col">
              <div className="px-4 py-2.5 border-b border-[#E5E7EB] dark:border-slate-800 flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-purple-500">2. Payload (Claims &amp; User Data)</span>
                <button type="button" disabled={!decoded.payload} onClick={() => handleCopy('Payload JSON', decoded.payload)} className="text-xs font-bold text-[#2563EB] disabled:opacity-40 flex items-center gap-1 cursor-pointer">
                  <Copy className="w-3 h-3" /> Copy
                </button>
              </div>
              <pre className="p-4 font-mono text-xs text-purple-600 dark:text-purple-400 overflow-auto min-h-[220px]">
                {decoded.payload ? JSON.stringify(decoded.payload, null, 2) : 'Paste a JWT token above to inspect its claims.'}
              </pre>
            </section>
          </div>

          {decoded.signature && (
            <section className="p-4 rounded-2xl bg-white dark:bg-[#111827] border border-[#E5E7EB] dark:border-slate-800 shadow-sm space-y-1">
              <div className="text-xs font-bold uppercase tracking-wider text-emerald-600">3. Signature (Base64URL)</div>
              <div className="font-mono text-xs break-all text-slate-500 dark:text-slate-400">{decoded.signature}</div>
            </section>
          )}
        </main>
      </div>
    </div>
  );
}

// Copyright (c) 2026 Isuru Sameera (https://adins.lk)
