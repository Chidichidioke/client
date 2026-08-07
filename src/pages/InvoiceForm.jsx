import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import api from '../api/axios.js';
import ItemsEditor from '../components/ItemsEditor.jsx';
import InvoicePreview from '../components/InvoicePreview.jsx';
import { formatCurrency } from '../utils/format.js';

const emptyInvoice = {
  company: '',
  invoiceDate: new Date().toISOString().slice(0, 10),
  paymentTerms: 'Full payment',
  type: 'Proforma Invoice',
  billToName: '',
  billToAddress: '',
  billToEmail: '',
  items: [{ description: '', qty: 1, unitPrice: 0 }],
  discountType: 'none',
  discountValue: 0,
  bankName: '',
  accountName: '',
  accountNumber: '',
  remarks: '',
  status: 'draft',
};

export default function InvoiceForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [companies, setCompanies] = useState([]);
  const [form, setForm] = useState(emptyInvoice);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [nextNumberPreview, setNextNumberPreview] = useState('');

  useEffect(() => {
    const init = async () => {
      const { data: companyList } = await api.get('/companies');
      setCompanies(companyList);

      if (isEdit) {
        const { data } = await api.get(`/invoices/${id}`);
        setForm({
          ...data,
          company: data.company?._id || data.company,
          invoiceDate: data.invoiceDate?.slice(0, 10),
        });
      } else {
        const preselected = searchParams.get('company');
        const defaultCompany = preselected || companyList.find((c) => c.isDefault)?._id || companyList[0]?._id || '';
        setForm((f) => ({
          ...f,
          company: defaultCompany,
          bankName: companyList.find((c) => c._id === defaultCompany)?.bankName || '',
          accountName: companyList.find((c) => c._id === defaultCompany)?.accountName || '',
          accountNumber: companyList.find((c) => c._id === defaultCompany)?.accountNumber || '',
        }));
      }
      setLoading(false);
    };
    init();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  useEffect(() => {
    if (isEdit || !form.company) return;
    api.get(`/invoices/next-number/${form.company}`).then(({ data }) => setNextNumberPreview(data.invoiceNumber));
  }, [form.company, isEdit]);

  const selectedCompany = useMemo(
    () => companies.find((c) => c._id === form.company),
    [companies, form.company]
  );

  const totals = useMemo(() => {
    const items = form.items.map((i) => ({
      ...i,
      total: Number((Number(i.qty || 0) * Number(i.unitPrice || 0)).toFixed(2)),
    }));
    const subtotal = items.reduce((s, i) => s + i.total, 0);
    let discountAmount = 0;
    if (form.discountType === 'flat') discountAmount = Number(form.discountValue || 0);
    if (form.discountType === 'percent') discountAmount = (subtotal * Number(form.discountValue || 0)) / 100;
    discountAmount = Math.min(discountAmount, subtotal);
    return { items, subtotal, discountAmount, total: subtotal - discountAmount };
  }, [form.items, form.discountType, form.discountValue]);

  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleCompanyChange = (e) => {
    const companyId = e.target.value;
    const c = companies.find((co) => co._id === companyId);
    setForm((f) => ({
      ...f,
      company: companyId,
      bankName: f.bankName || c?.bankName || '',
      accountName: f.accountName || c?.accountName || '',
      accountNumber: f.accountNumber || c?.accountNumber || '',
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const payload = {
        ...form,
        items: form.items.filter((i) => i.description?.trim()),
      };
      if (isEdit) {
        await api.put(`/invoices/${id}`, payload);
        navigate(`/invoices/${id}`);
      } else {
        const { data } = await api.post('/invoices', payload);
        navigate(`/invoices/${data._id}`);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save invoice');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p className="p-8 text-sm text-slate-500">Loading...</p>;

  if (companies.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-10 text-center">
        <p className="text-slate-600 mb-4">You need at least one company profile before creating an invoice.</p>
        <a href="/companies/new" className="text-brand-600 font-medium hover:text-brand-700">Create a company profile →</a>
      </div>
    );
  }

  const previewInvoice = { ...form, ...totals, invoiceNumber: form.invoiceNumber || nextNumberPreview || 'INV-000' };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:py-8">
      <h1 className="text-xl sm:text-2xl font-bold text-slate-800 mb-6">
        {isEdit ? 'Edit invoice' : 'New invoice'}
      </h1>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Form */}
        <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 sm:p-6 space-y-5 order-2 xl:order-1">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Company profile *</label>
              <select
                required
                value={form.company}
                onChange={handleCompanyChange}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              >
                {companies.map((c) => (
                  <option key={c._id} value={c._id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Document type</label>
              <select
                value={form.type}
                onChange={update('type')}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              >
                <option>Proforma Invoice</option>
                <option>Invoice</option>
                <option>Receipt</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Invoice number</label>
              <input
                type="text"
                value={form.invoiceNumber || ''}
                onChange={update('invoiceNumber')}
                placeholder={nextNumberPreview || 'Auto-generated'}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
              {!isEdit && <p className="text-xs text-slate-400 mt-1">Leave blank to auto-generate {nextNumberPreview && `(${nextNumberPreview})`}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Invoice date</label>
              <input
                type="date"
                required
                value={form.invoiceDate}
                onChange={update('invoiceDate')}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Payment terms</label>
            <input
              type="text"
              value={form.paymentTerms}
              onChange={update('paymentTerms')}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>

          <div className="border-t border-slate-100 pt-5">
            <p className="text-sm font-semibold text-slate-700 mb-3">Bill to</p>
            <div className="space-y-3">
              <input
                type="text"
                required
                placeholder="Client / company name *"
                value={form.billToName}
                onChange={update('billToName')}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
              <input
                type="text"
                placeholder="Address"
                value={form.billToAddress}
                onChange={update('billToAddress')}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
              <input
                type="email"
                placeholder="Email"
                value={form.billToEmail}
                onChange={update('billToEmail')}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
          </div>

          <div className="border-t border-slate-100 pt-5">
            <ItemsEditor items={form.items} onChange={(items) => setForm((f) => ({ ...f, items }))} />
          </div>

          <div className="border-t border-slate-100 pt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Discount type</label>
              <select
                value={form.discountType}
                onChange={update('discountType')}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              >
                <option value="none">No discount</option>
                <option value="flat">Flat amount (₦)</option>
                <option value="percent">Percentage (%)</option>
              </select>
            </div>
            {form.discountType !== 'none' && (
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Discount value</label>
                <input
                  type="number"
                  min="0"
                  value={form.discountValue}
                  onChange={update('discountValue')}
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>
            )}
          </div>

          <div className="border-t border-slate-100 pt-5">
            <p className="text-sm font-semibold text-slate-700 mb-3">Payment instructions</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input
                type="text"
                placeholder="Bank name"
                value={form.bankName}
                onChange={update('bankName')}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
              <input
                type="text"
                placeholder="Account name"
                value={form.accountName}
                onChange={update('accountName')}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
            <input
              type="text"
              placeholder="Account number"
              value={form.accountNumber}
              onChange={update('accountNumber')}
              className="w-full mt-4 rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
            <textarea
              placeholder="Additional remarks..."
              value={form.remarks}
              onChange={update('remarks')}
              rows={2}
              className="w-full mt-4 rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Status</label>
            <select
              value={form.status}
              onChange={update('status')}
              className="w-full sm:w-48 rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            >
              <option value="draft">Draft</option>
              <option value="sent">Sent</option>
              <option value="partially_paid">Partially paid</option>
              <option value="paid">Paid</option>
            </select>
          </div>

          <div className="flex justify-between items-center bg-slate-50 rounded-md px-4 py-3">
            <span className="text-sm font-medium text-slate-600">Total</span>
            <span className="text-lg font-bold text-slate-800">{formatCurrency(totals.total)}</span>
          </div>

          {isEdit && (
            <p className="text-xs text-slate-400 -mt-3">
              Part payments are recorded from the invoice view page after saving.
            </p>
          )}

          {error && <p className="text-sm text-red-600">{error}</p>}

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="bg-brand-600 hover:bg-brand-700 disabled:opacity-60 text-white text-sm font-medium px-5 py-2.5 rounded-md"
            >
              {saving ? 'Saving...' : isEdit ? 'Save changes' : 'Create invoice'}
            </button>
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="text-sm font-medium text-slate-600 px-5 py-2.5 rounded-md hover:bg-slate-100"
            >
              Cancel
            </button>
          </div>
        </form>

        {/* Live preview */}
        <div className="order-1 xl:order-2">
          <p className="text-sm font-semibold text-slate-500 mb-3">Live preview</p>
          <div className="overflow-x-auto">
            <div className="scale-[0.85] sm:scale-100 origin-top-left sm:origin-top w-[118%] sm:w-full">
              <InvoicePreview invoice={previewInvoice} company={selectedCompany} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
