import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios.js';
import { formatCurrency, formatDate, statusLabel, statusStyles } from '../utils/format.js';

export default function Invoices() {
  const [invoices, setInvoices] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [company, setCompany] = useState('');
  const [status, setStatus] = useState('');

  const load = async () => {
    setLoading(true);
    const params = {};
    if (q) params.q = q;
    if (company) params.company = company;
    if (status) params.status = status;
    const { data } = await api.get('/invoices', { params });
    setInvoices(data.invoices);
    setLoading(false);
  };

  useEffect(() => {
    api.get('/companies').then(({ data }) => setCompanies(data));
  }, []);

  useEffect(() => {
    const timeout = setTimeout(load, 300);
    return () => clearTimeout(timeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, company, status]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:py-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <h1 className="text-xl sm:text-2xl font-bold text-slate-800">Invoices</h1>
        <Link
          to="/invoices/new"
          className="bg-brand-600 hover:bg-brand-700 text-white text-sm font-medium px-4 py-2 rounded-md text-center"
        >
          + New invoice
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-5">
        <input
          type="text"
          placeholder="Search by invoice # or client..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
        />
        <select
          value={company}
          onChange={(e) => setCompany(e.target.value)}
          className="rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
        >
          <option value="">All companies</option>
          {companies.map((c) => (
            <option key={c._id} value={c._id}>{c.name}</option>
          ))}
        </select>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
        >
          <option value="">All statuses</option>
          <option value="draft">Draft</option>
          <option value="sent">Sent</option>
          <option value="partially_paid">Partially paid</option>
          <option value="paid">Paid</option>
        </select>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <p className="p-6 text-sm text-slate-500">Loading...</p>
        ) : invoices.length === 0 ? (
          <p className="p-6 text-sm text-slate-500">No invoices found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[600px]">
              <thead>
                <tr className="bg-slate-50 text-slate-500 text-xs uppercase">
                  <th className="text-left font-semibold py-3 px-4">Invoice #</th>
                  <th className="text-left font-semibold py-3 px-4">Client</th>
                  <th className="text-left font-semibold py-3 px-4">Company</th>
                  <th className="text-left font-semibold py-3 px-4">Date</th>
                  <th className="text-right font-semibold py-3 px-4">Total</th>
                  <th className="text-right font-semibold py-3 px-4">Balance</th>
                  <th className="text-left font-semibold py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {invoices.map((inv) => (
                  <tr key={inv._id} className="hover:bg-slate-50 cursor-pointer" onClick={() => (window.location.href = `/invoices/${inv._id}`)}>
                    <td className="py-3 px-4 font-medium text-slate-800">
                      <Link to={`/invoices/${inv._id}`}>{inv.invoiceNumber}</Link>
                    </td>
                    <td className="py-3 px-4 text-slate-600">{inv.billToName}</td>
                    <td className="py-3 px-4 text-slate-600">{inv.company?.name}</td>
                    <td className="py-3 px-4 text-slate-500">{formatDate(inv.invoiceDate)}</td>
                    <td className="py-3 px-4 text-right font-semibold text-slate-800">{formatCurrency(inv.total)}</td>
                    <td className="py-3 px-4 text-right text-slate-600">
                      {inv.balanceDue > 0 ? formatCurrency(inv.balanceDue) : <span className="text-emerald-600">—</span>}
                    </td>
                    <td className="py-3 px-4">
                      <span className={`text-xs font-medium px-2 py-1 rounded-full ${statusStyles(inv.status)}`}>
                        {statusLabel(inv.status)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
