import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios.js';
import { formatCurrency, formatDate } from '../utils/format.js';

export default function Dashboard() {
  const [stats, setStats] = useState({ invoiceCount: 0, companyCount: 0, totalValue: 0, outstandingBalance: 0 });
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [invoicesRes, companiesRes] = await Promise.all([
          api.get('/invoices', { params: { limit: 5 } }),
          api.get('/companies'),
        ]);
        setRecent(invoicesRes.data.invoices);
        const totalValue = invoicesRes.data.invoices.reduce((s, i) => s + (i.total || 0), 0);
        const outstandingBalance = invoicesRes.data.invoices.reduce((s, i) => s + Math.max(i.balanceDue || 0, 0), 0);
        setStats({
          invoiceCount: invoicesRes.data.total,
          companyCount: companiesRes.data.length,
          totalValue,
          outstandingBalance,
        });
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:py-8">
      <h1 className="text-xl sm:text-2xl font-bold text-slate-800 mb-6">Dashboard</h1>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        <StatCard label="Total invoices" value={stats.invoiceCount} />
        <StatCard label="Company profiles" value={stats.companyCount} />
        <StatCard label="Recent invoice value" value={formatCurrency(stats.totalValue)} />
        <StatCard label="Recent outstanding balance" value={formatCurrency(stats.outstandingBalance)} />
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-8">
        <Link
          to="/invoices/new"
          className="bg-brand-600 hover:bg-brand-700 text-white text-sm font-medium px-4 py-2.5 rounded-md text-center"
        >
          + Create new invoice
        </Link>
        <Link
          to="/companies/new"
          className="border border-slate-300 hover:bg-slate-50 text-slate-700 text-sm font-medium px-4 py-2.5 rounded-md text-center"
        >
          + Add company profile
        </Link>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200">
        <div className="px-4 sm:px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="font-semibold text-slate-800">Recent invoices</h2>
          <Link to="/invoices" className="text-sm text-brand-600 hover:text-brand-700 font-medium">
            View all
          </Link>
        </div>
        {loading ? (
          <p className="p-6 text-sm text-slate-500">Loading...</p>
        ) : recent.length === 0 ? (
          <p className="p-6 text-sm text-slate-500">No invoices yet.</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {recent.map((inv) => (
              <li key={inv._id}>
                <Link
                  to={`/invoices/${inv._id}`}
                  className="flex items-center justify-between px-4 sm:px-6 py-3 hover:bg-slate-50"
                >
                  <div>
                    <p className="text-sm font-medium text-slate-800">{inv.invoiceNumber} · {inv.billToName}</p>
                    <p className="text-xs text-slate-500">{inv.company?.name} · {formatDate(inv.invoiceDate)}</p>
                  </div>
                  <span className="text-sm font-semibold text-slate-800">{formatCurrency(inv.total)}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function StatCard({ label, value }) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5">
      <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">{label}</p>
      <p className="text-2xl font-bold text-slate-800 mt-1">{value}</p>
    </div>
  );
}
