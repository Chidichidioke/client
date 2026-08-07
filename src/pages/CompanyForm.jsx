import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api/axios.js';
import LogoUploader from '../components/LogoUploader.jsx';

const emptyCompany = {
  name: '',
  tagline: '',
  address: '',
  phone: '',
  email: '',
  rcNumber: '',
  logoUrl: '',
  logoPublicId: '',
  accentColor: '#111827',
  bankName: '',
  accountName: '',
  accountNumber: '',
  isDefault: false,
};

export default function CompanyForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState(emptyCompany);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isEdit) return;
    api.get(`/companies/${id}`).then(({ data }) => {
      setForm({ ...emptyCompany, ...data });
      setLoading(false);
    });
  }, [id, isEdit]);

  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));
  const updateChecked = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.checked }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      if (isEdit) {
        await api.put(`/companies/${id}`, form);
      } else {
        await api.post('/companies', form);
      }
      navigate('/companies');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save company profile');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p className="p-8 text-sm text-slate-500">Loading...</p>;

  return (
    <div className="mx-auto max-w-2xl px-4 py-6 sm:py-8">
      <h1 className="text-xl sm:text-2xl font-bold text-slate-800 mb-6">
        {isEdit ? 'Edit company profile' : 'New company profile'}
      </h1>

      <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 sm:p-6 space-y-5">
        <LogoUploader
          value={form.logoUrl}
          onChange={(patch) => setForm((f) => ({ ...f, ...patch }))}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Company name" required value={form.name} onChange={update('name')} />
          <Field label="Tagline" value={form.tagline} onChange={update('tagline')} />
        </div>

        <Field label="Address" value={form.address} onChange={update('address')} textarea />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Phone" value={form.phone} onChange={update('phone')} />
          <Field label="Email" type="email" value={form.email} onChange={update('email')} />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="RC number" value={form.rcNumber} onChange={update('rcNumber')} />
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Accent color</label>
            <input
              type="color"
              value={form.accentColor}
              onChange={update('accentColor')}
              className="h-10 w-full rounded-md border border-slate-300 cursor-pointer"
            />
          </div>
        </div>

        <div className="border-t border-slate-100 pt-5">
          <p className="text-sm font-semibold text-slate-700 mb-3">Default payment details</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Bank name" value={form.bankName} onChange={update('bankName')} />
            <Field label="Account name" value={form.accountName} onChange={update('accountName')} />
          </div>
          <div className="mt-4">
            <Field label="Account number" value={form.accountNumber} onChange={update('accountNumber')} />
          </div>
        </div>

        <label className="flex items-center gap-2 text-sm text-slate-700">
          <input type="checkbox" checked={form.isDefault} onChange={updateChecked('isDefault')} />
          Set as default company profile
        </label>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            disabled={saving}
            className="bg-brand-600 hover:bg-brand-700 disabled:opacity-60 text-white text-sm font-medium px-5 py-2.5 rounded-md"
          >
            {saving ? 'Saving...' : 'Save profile'}
          </button>
          <button
            type="button"
            onClick={() => navigate('/companies')}
            className="text-sm font-medium text-slate-600 px-5 py-2.5 rounded-md hover:bg-slate-50"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

function Field({ label, value, onChange, type = 'text', required = false, textarea = false }) {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-700 mb-1">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      {textarea ? (
        <textarea
          value={value}
          onChange={onChange}
          rows={2}
          className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
        />
      ) : (
        <input
          type={type}
          required={required}
          value={value}
          onChange={onChange}
          className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
        />
      )}
    </div>
  );
}
