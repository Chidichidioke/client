import React, { useRef, useState } from 'react';
import api from '../api/axios.js';

export default function LogoUploader({ value, onChange }) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('logo', file);
      const { data } = await api.post('/upload/logo', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      onChange({ logoUrl: data.url, logoPublicId: data.publicId });
    } catch (err) {
      setError(err.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const handleRemove = () => {
    onChange({ logoUrl: '', logoPublicId: '' });
  };

  return (
    <div>
      <label className="block text-sm font-medium text-slate-700 mb-1">Company logo</label>
      <div className="flex items-center gap-4">
        <div className="h-16 w-16 shrink-0 rounded-lg border border-dashed border-slate-300 bg-slate-50 flex items-center justify-center overflow-hidden">
          {value ? (
            <img src={value} alt="Logo preview" className="h-full w-full object-contain" />
          ) : (
            <span className="text-[10px] text-slate-400 text-center px-1">No logo</span>
          )}
        </div>
        <div className="flex flex-col gap-2">
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            onChange={handleFile}
            className="hidden"
            id="logo-input"
          />
          <div className="flex gap-2">
            <label
              htmlFor="logo-input"
              className="cursor-pointer text-sm font-medium px-3 py-1.5 rounded-md bg-brand-600 text-white hover:bg-brand-700"
            >
              {uploading ? 'Uploading...' : value ? 'Change logo' : 'Upload logo'}
            </label>
            {value && (
              <button
                type="button"
                onClick={handleRemove}
                className="text-sm font-medium px-3 py-1.5 rounded-md border border-slate-300 hover:bg-slate-50"
              >
                Remove
              </button>
            )}
          </div>
          {error && <p className="text-xs text-red-600">{error}</p>}
        </div>
      </div>
    </div>
  );
}
