import React from 'react';
import { formatCurrency, formatDate } from '../utils/format.js';

export default function InvoicePreview({ invoice, company }) {
  if (!invoice || !company) return null;

  const accent = company.accentColor || '#111827';

  return (
    <div
      id="invoice-print-area"
      className="mx-auto w-full max-w-[820px] bg-white shadow-lg print:shadow-none"
      style={{ fontFamily: 'Helvetica, Arial, sans-serif' }}
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-slate-50 p-6 sm:p-8 border-b-4" style={{ borderColor: accent }}>
        <div className="flex items-center gap-3">
          {company.logoUrl ? (
            <img src={company.logoUrl} alt={company.name} className="h-14 w-14 object-contain rounded" />
          ) : (
            <div
              className="h-14 w-14 rounded flex items-center justify-center text-white font-bold text-lg"
              style={{ backgroundColor: accent }}
            >
              {company.name?.[0] || '?'}
            </div>
          )}
          <div>
            <p className="font-bold text-lg leading-tight" style={{ color: accent }}>{company.name}</p>
            {company.tagline && <p className="text-xs text-slate-500">{company.tagline}</p>}
            {company.address && <p className="text-xs text-slate-500 max-w-xs">{company.address}</p>}
            <p className="text-xs text-slate-500">
              {[company.phone, company.email].filter(Boolean).join(' | ')}
            </p>
            {company.rcNumber && <p className="text-xs text-slate-500 font-medium">RC NO {company.rcNumber}</p>}
          </div>
        </div>

        <div className="text-left sm:text-right w-full sm:w-auto">
          <p className="uppercase font-bold text-xl tracking-tight" style={{ color: accent }}>
            {invoice.type || 'Proforma Invoice'}
          </p>
          <p className="text-sm text-slate-600 mt-1">{formatDate(invoice.invoiceDate)}</p>
          <p className="text-sm font-semibold text-slate-700">{invoice.invoiceNumber}</p>
        </div>
      </div>

      <div className="p-6 sm:p-8">
        <p className="text-xs italic text-slate-500 mb-4">Payment terms ({invoice.paymentTerms || 'Full payment'})</p>

        <div className="mb-6">
          <p className="text-xs font-semibold uppercase text-slate-400 border-b border-slate-200 pb-1 mb-1">Bill To</p>
          <p className="font-bold text-slate-800">{invoice.billToName}</p>
          {invoice.billToAddress && <p className="text-sm text-slate-500">{invoice.billToAddress}</p>}
          {invoice.billToEmail && <p className="text-sm text-slate-500">{invoice.billToEmail}</p>}
        </div>

        {/* Items table */}
        <div className="overflow-x-auto -mx-6 sm:mx-0 px-6 sm:px-0">
          <table className="w-full text-sm min-w-[500px]">
            <thead>
              <tr className="text-white" style={{ backgroundColor: accent }}>
                <th className="text-left font-semibold py-2 px-3 rounded-l">Description</th>
                <th className="text-center font-semibold py-2 px-3 w-16">Qty</th>
                <th className="text-right font-semibold py-2 px-3 w-32">Unit Price</th>
                <th className="text-right font-semibold py-2 px-3 w-32 rounded-r">Total (₦)</th>
              </tr>
            </thead>
            <tbody>
              {invoice.items?.map((item, idx) => (
                <tr key={idx} className={idx % 2 === 0 ? 'bg-slate-50' : 'bg-white'}>
                  <td className="py-2 px-3 text-slate-700">{item.description}</td>
                  <td className="py-2 px-3 text-center text-slate-600">{item.qty}</td>
                  <td className="py-2 px-3 text-right text-slate-600">{formatCurrency(item.unitPrice)}</td>
                  <td className="py-2 px-3 text-right font-medium text-slate-800">{formatCurrency(item.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Totals */}
        <div className="flex justify-end mt-4">
          <div className="w-full sm:w-64 text-sm">
            <div className="flex justify-between py-1 text-slate-600">
              <span>Subtotal</span>
              <span>{formatCurrency(invoice.subtotal)}</span>
            </div>
            {invoice.discountAmount > 0 && (
              <div className="flex justify-between py-1 text-slate-600">
                <span>
                  Discount{invoice.discountType === 'percent' ? ` (${invoice.discountValue}%)` : ''}
                </span>
                <span>-{formatCurrency(invoice.discountAmount)}</span>
              </div>
            )}
            <div
              className="flex justify-between py-2 mt-1 font-bold text-white px-3 rounded"
              style={{ backgroundColor: accent }}
            >
              <span>TOTAL</span>
              <span>{formatCurrency(invoice.total)}</span>
            </div>
            {invoice.amountPaid > 0 && (
              <>
                <div className="flex justify-between py-1 mt-1 text-slate-600">
                  <span>Amount Paid</span>
                  <span>{formatCurrency(invoice.amountPaid)}</span>
                </div>
                <div className="flex justify-between py-1 font-semibold text-slate-800">
                  <span>Balance Due</span>
                  <span>{formatCurrency(Math.max(invoice.balanceDue, 0))}</span>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Payment instructions */}
        {(invoice.bankName || invoice.accountName || invoice.accountNumber || invoice.remarks) && (
          <div className="mt-8 pt-4 border-t border-slate-200 text-sm text-slate-600">
            <p className="font-semibold text-slate-700 mb-1">Remarks / Payment Instructions:</p>
            {invoice.accountName && <p>ACCOUNT NAME: {invoice.accountName}</p>}
            {invoice.accountNumber && <p>ACCOUNT NO: {invoice.accountNumber}</p>}
            {invoice.bankName && <p>BANK NAME: {invoice.bankName}</p>}
            {invoice.remarks && <p className="mt-2 whitespace-pre-line">{invoice.remarks}</p>}
          </div>
        )}
      </div>
    </div>
  );
}
