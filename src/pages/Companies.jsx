import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios.js';

export default function Companies() {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);

  const load = async () => {
    setLoading(true);
    const { data } = await api.get('/companies');
    setCompanies(data);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this company profile? This cannot be undone.')) return;
    setDeletingId(id);
    try {
      await api.delete(`/companies/${id}`);
      setCompanies((prev) => prev.filter((c) => c._id !== id));
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl sm:text-2xl font-bold text-slate-800">Company Profiles</h1>
        <Link
          to="/companies/new"
          className="bg-brand-600 hover:bg-brand-700 text-white text-sm font-medium px-4 py-2 rounded-md"
        >
          + New profile
        </Link>
      </div>

      {loading ? (
        <p className="text-sm text-slate-500">Loading...</p>
      ) : companies.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-sm text-slate-500">
          No company profiles yet. Create one to start generating invoices.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {companies.map((c) => (
            <div key={c._id} className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 flex flex-col">
              <div className="flex items-center gap-3 mb-3">
                {c.logoUrl ? (
                  <img src={c.logoUrl} alt={c.name} className="h-12 w-12 rounded object-contain border border-slate-100" />
                ) : (
                  <div
                    className="h-12 w-12 rounded flex items-center justify-center text-white font-bold"
                    style={{ backgroundColor: c.accentColor || '#111827' }}
                  >
                    {c.name?.[0]}
                  </div>
                )}
                <div className="min-w-0">
                  <p className="font-semibold text-slate-800 truncate">{c.name}</p>
                  {c.isDefault && (
                    <span className="inline-block text-[10px] font-semibold uppercase text-brand-700 bg-brand-50 px-1.5 py-0.5 rounded">
                      Default
                    </span>
                  )}
                </div>
              </div>
              <p className="text-xs text-slate-500 line-clamp-2 mb-4">{c.address || 'No address set'}</p>
              <div className="mt-auto flex gap-2 pt-2 border-t border-slate-100">
                <Link
                  to={`/companies/${c._id}`}
                  className="flex-1 text-center text-sm font-medium text-brand-600 hover:bg-brand-50 py-1.5 rounded-md"
                >
                  Edit
                </Link>
                <Link
                  to={`/invoices/new?company=${c._id}`}
                  className="flex-1 text-center text-sm font-medium text-slate-600 hover:bg-slate-50 py-1.5 rounded-md"
                >
                  New invoice
                </Link>
                <button
                  onClick={() => handleDelete(c._id)}
                  disabled={deletingId === c._id}
                  className="text-sm font-medium text-red-500 hover:bg-red-50 px-2 py-1.5 rounded-md"
                >
                  {deletingId === c._id ? '...' : 'Delete'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
