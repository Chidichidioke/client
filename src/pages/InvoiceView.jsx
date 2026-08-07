import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../api/axios.js';
import InvoicePreview from '../components/InvoicePreview.jsx';
import { downloadElementAsPDF } from '../utils/pdf.js';
import { formatCurrency, formatDate, statusLabel, statusStyles } from '../utils/format.js';

const emptyPayment = { amount: '', date: new Date().toISOString().slice(0, 10), method: 'Bank transfer', note: '' };

export default function InvoiceView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [invoice, setInvoice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [payment, setPayment] = useState(emptyPayment);
  const [paymentError, setPaymentError] = useState('');
  const [savingPayment, setSavingPayment] = useState(false);

  const load = () => api.get(`/invoices/${id}`).then(({ data }) => setInvoice(data));

  useEffect(() => {
    load().finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  useEffect(() => {
    if (invoice) {
      setPayment((p) => ({ ...p, amount: Math.max(invoice.balanceDue, 0) || '' }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [invoice?.balanceDue]);

  const handleDelete = async () => {
    if (!window.confirm('Delete this invoice? This cannot be undone.')) return;
    await api.delete(`/invoices/${id}`);
    navigate('/invoices');
  };

  const handleDownload = async () => {
    setDownloading(true);
    try {
      await downloadElementAsPDF('invoice-print-area', `${invoice.invoiceNumber}.pdf`);
    } finally {
      setDownloading(false);
    }
  };

  const handleAddPayment = async (e) => {
    e.preventDefault();
    setPaymentError('');
    const amt = Number(payment.amount);
    if (!amt || amt <= 0) {
      setPaymentError('Enter an amount greater than zero');
      return;
    }
    setSavingPayment(true);
    try {
      const { data } = await api.post(`/invoices/${id}/payments`, payment);
      setInvoice(data);
      setPayment((p) => ({ ...emptyPayment, method: p.method }));
    } catch (err) {
      setPaymentError(err.response?.data?.message || 'Could not record payment');
    } finally {
      setSavingPayment(false);
    }
  };

  const handleDeletePayment = async (paymentId) => {
    if (!window.confirm('Remove this payment record?')) return;
    const { data } = await api.delete(`/invoices/${id}/payments/${paymentId}`);
    setInvoice(data);
  };

  if (loading) return <p className="p-8 text-sm text-slate-500">Loading...</p>;
  if (!invoice) return <p className="p-8 text-sm text-slate-500">Invoice not found.</p>;

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:py-8">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6 print:hidden">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold text-slate-800">{invoice.invoiceNumber}</h1>
            <span className={`text-xs font-medium px-2 py-1 rounded-full ${statusStyles(invoice.status)}`}>
              {statusLabel(invoice.status)}
            </span>
          </div>
          <p className="text-sm text-slate-500">{invoice.billToName}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            to={`/invoices/${id}/edit`}
            className="text-sm font-medium border border-slate-300 hover:bg-slate-50 px-3 py-2 rounded-md"
          >
            Edit
          </Link>
          <button
            onClick={() => window.print()}
            className="text-sm font-medium border border-slate-300 hover:bg-slate-50 px-3 py-2 rounded-md"
          >
            Print
          </button>
          <button
            onClick={handleDownload}
            disabled={downloading}
            className="text-sm font-medium bg-brand-600 hover:bg-brand-700 disabled:opacity-60 text-white px-3 py-2 rounded-md"
          >
            {downloading ? 'Preparing PDF...' : 'Download PDF'}
          </button>
          <button
            onClick={handleDelete}
            className="text-sm font-medium text-red-500 hover:bg-red-50 px-3 py-2 rounded-md"
          >
            Delete
          </button>
        </div>
      </div>

      <InvoicePreview invoice={invoice} company={invoice.company} />

      {/* Payments */}
      <div className="print:hidden mt-6 bg-white rounded-xl border border-slate-200 shadow-sm p-5 sm:p-6">
        <h2 className="font-semibold text-slate-800 mb-4">Payments</h2>

        <div className="grid grid-cols-3 gap-4 mb-5 text-sm">
          <div>
            <p className="text-slate-500">Total</p>
            <p className="font-semibold text-slate-800">{formatCurrency(invoice.total)}</p>
          </div>
          <div>
            <p className="text-slate-500">Amount paid</p>
            <p className="font-semibold text-emerald-600">{formatCurrency(invoice.amountPaid)}</p>
          </div>
          <div>
            <p className="text-slate-500">Balance due</p>
            <p className={`font-semibold ${invoice.balanceDue > 0 ? 'text-red-600' : 'text-emerald-600'}`}>
              {formatCurrency(Math.max(invoice.balanceDue, 0))}
            </p>
          </div>
        </div>

        {invoice.payments?.length > 0 && (
          <ul className="divide-y divide-slate-100 mb-5 border border-slate-100 rounded-md overflow-hidden">
            {invoice.payments.map((p) => (
              <li key={p._id} className="flex items-center justify-between px-3 py-2 text-sm">
                <div>
                  <p className="font-medium text-slate-700">
                    {formatCurrency(p.amount)}
                    {p.method && <span className="text-slate-400 font-normal"> · {p.method}</span>}
                  </p>
                  <p className="text-xs text-slate-500">
                    {formatDate(p.date)}
                    {p.note && ` · ${p.note}`}
                  </p>
                </div>
                <button
                  onClick={() => handleDeletePayment(p._id)}
                  className="text-xs font-medium text-red-500 hover:underline"
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        )}

        {invoice.balanceDue > 0 ? (
          <form onSubmit={handleAddPayment} className="grid grid-cols-2 sm:grid-cols-5 gap-3 items-end">
            <div className="col-span-1">
              <label className="block text-xs font-medium text-slate-600 mb-1">Amount</label>
              <input
                type="number"
                min="0.01"
                step="0.01"
                value={payment.amount}
                onChange={(e) => setPayment((p) => ({ ...p, amount: e.target.value }))}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
            <div className="col-span-1">
              <label className="block text-xs font-medium text-slate-600 mb-1">Date</label>
              <input
                type="date"
                value={payment.date}
                onChange={(e) => setPayment((p) => ({ ...p, date: e.target.value }))}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
            <div className="col-span-1">
              <label className="block text-xs font-medium text-slate-600 mb-1">Method</label>
              <select
                value={payment.method}
                onChange={(e) => setPayment((p) => ({ ...p, method: e.target.value }))}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              >
                <option>Bank transfer</option>
                <option>Cash</option>
                <option>POS</option>
                <option>Cheque</option>
                <option>Other</option>
              </select>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <label className="block text-xs font-medium text-slate-600 mb-1">Note (optional)</label>
              <input
                type="text"
                value={payment.note}
                onChange={(e) => setPayment((p) => ({ ...p, note: e.target.value }))}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
            <button
              type="submit"
              disabled={savingPayment}
              className="col-span-2 sm:col-span-1 bg-brand-600 hover:bg-brand-700 disabled:opacity-60 text-white text-sm font-medium px-4 py-2 rounded-md"
            >
              {savingPayment ? 'Saving...' : 'Record payment'}
            </button>
            {paymentError && <p className="col-span-2 sm:col-span-5 text-sm text-red-600">{paymentError}</p>}
          </form>
        ) : (
          <p className="text-sm text-emerald-600 font-medium">This invoice is fully paid.</p>
        )}
      </div>
    </div>
  );
}
