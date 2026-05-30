/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Invoice, TemplateType } from '../types/invoice';
import { calculateInvoice, formatCurrencyValue } from '../utils/calculations';
import { Mail, Phone, Globe, Building2, Calendar, FileText, Landmark } from 'lucide-react';

interface InvoicePreviewProps {
  invoice: Invoice;
  template: TemplateType;
}

export default function InvoicePreview({ invoice, template }: InvoicePreviewProps) {
  const { subtotal, discountTotal, taxTotal, grandTotal, items } = calculateInvoice(invoice);

  // Derive simple initials for logo placeholder if logo is empty
  const getInitials = (name: string) => {
    if (!name) return 'IP';
    return name
      .split(' ')
      .slice(0, 2)
      .map((n) => n[0])
      .join('')
      .toUpperCase();
  };

  const hasLogo = !!invoice.businessInfo.logo;
  const companyName = invoice.businessInfo.companyName || 'Your Company Name';

  // Render Logo Block
  const logoNode = (
    <div className="flex items-center gap-3">
      {hasLogo ? (
        <img
          src={invoice.businessInfo.logo}
          alt="Company Logo"
          referrerPolicy="no-referrer"
          className="h-14 w-auto max-w-[200px] object-contain rounded-md"
        />
      ) : (
        <div className={`flex h-14 w-14 items-center justify-center rounded-xl bg-gradient-to-br text-white font-bold text-xl tracking-wider shadow-sm
          ${template === 'modern' ? 'from-indigo-500 to-violet-600' : ''}
          ${template === 'corporate' ? 'from-slate-700 to-slate-900' : ''}
          ${template === 'minimal' ? 'from-zinc-800 to-zinc-900 border border-zinc-700' : ''}
          ${template === 'creative' ? 'from-pink-500 via-purple-500 to-indigo-600' : ''}
        `}>
          {getInitials(companyName)}
        </div>
      )}
      <div>
        <h2 className={`font-bold text-xl tracking-tight leading-none
          ${template === 'minimal' ? 'text-zinc-900 font-mono tracking-tight text-lg' : 'text-slate-900'}
        `}>
          {companyName}
        </h2>
        {invoice.businessInfo.taxId && (
          <p className="text-[10px] text-slate-500 mt-1 uppercase tracking-wider font-medium">
            VAT/TAX: {invoice.businessInfo.taxId}
          </p>
        )}
      </div>
    </div>
  );

  // Standard Template Renderer
  switch (template) {
    case 'corporate':
      return (
        <div
          id="invoice-capture-container"
          className="w-full bg-white text-slate-800 p-8 sm:p-12 shadow-sm rounded-lg border border-slate-100 font-sans transition-all"
          style={{ contentVisibility: 'auto' }}
        >
          {/* Header Block */}
          <div className="border-b-4 border-slate-800 pb-8 flex flex-col md:flex-row justify-between items-start gap-6">
            {logoNode}
            <div className="text-right flex flex-col items-end">
              <span className="bg-slate-100 text-slate-800 px-3 py-1 text-xs font-semibold uppercase tracking-wider rounded">
                {invoice.status}
              </span>
              <h1 className="text-3xl font-extrabold uppercase mt-2 text-slate-800 tracking-wide">
                Invoice
              </h1>
              <p className="font-mono text-sm text-slate-500 mt-1">
                #{invoice.invoiceNumber || 'INV-XXXX'}
              </p>
            </div>
          </div>

          {/* Details Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 py-8 border-b border-slate-200">
            <div>
              <p className="text-xs uppercase tracking-wider text-slate-400 font-bold mb-3 flex items-center gap-1.5">
                <Building2 size={12} /> FROM
              </p>
              <h3 className="font-bold text-slate-800 text-base">
                {invoice.businessInfo.companyName || 'My Business'}
              </h3>
              <p className="text-sm text-slate-600 whitespace-pre-line mt-1">
                {invoice.businessInfo.address || 'Company Address Line\nCity, Country'}
              </p>
              <div className="text-xs text-slate-500 space-y-1 mt-3">
                {invoice.businessInfo.phone && <p>Phone: {invoice.businessInfo.phone}</p>}
                {invoice.businessInfo.email && <p>Email: {invoice.businessInfo.email}</p>}
                {invoice.businessInfo.website && <p>Web: {invoice.businessInfo.website}</p>}
              </div>
            </div>

            <div>
              <p className="text-xs uppercase tracking-wider text-slate-400 font-bold mb-3">
                BILL TO
              </p>
              <h3 className="font-bold text-slate-800 text-base">
                {invoice.clientInfo.name || 'Client Contact Name'}
              </h3>
              {invoice.clientInfo.companyName && (
                <p className="font-semibold text-sm text-slate-700">
                  {invoice.clientInfo.companyName}
                </p>
              )}
              <p className="text-sm text-slate-600 whitespace-pre-line mt-1">
                {invoice.clientInfo.address || 'Client Street Address\nCity, State, Zip'}
              </p>
              <div className="text-xs text-slate-500 space-y-1 mt-3">
                {invoice.clientInfo.email && <p>Email: {invoice.clientInfo.email}</p>}
                {invoice.clientInfo.phone && <p>Phone: {invoice.clientInfo.phone}</p>}
              </div>
            </div>
          </div>

          {/* Metadata Block */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-6 bg-slate-50 px-6 rounded border border-slate-200/60 my-6">
            <div>
              <p className="text-[10px] uppercase font-bold tracking-wider text-slate-400">
                Invoice Date
              </p>
              <p className="text-sm font-bold text-slate-700 mt-0.5">
                {invoice.invoiceDate || 'YYYY-MM-DD'}
              </p>
            </div>
            <div>
              <p className="text-[10px] uppercase font-bold tracking-wider text-slate-400">
                Due Date
              </p>
              <p className="text-sm font-bold text-slate-700 mt-0.5">
                {invoice.dueDate || 'YYYY-MM-DD'}
              </p>
            </div>
            <div>
              <p className="text-[10px] uppercase font-bold tracking-wider text-slate-400">
                Payment Terms
              </p>
              <p className="text-sm font-bold text-slate-700 mt-0.5">
                {invoice.paymentTerms || 'Immediately'}
              </p>
            </div>
            <div>
              <p className="text-[10px] uppercase font-bold tracking-wider text-slate-400">
                Currency
              </p>
              <p className="text-sm font-bold text-slate-700 mt-0.5">
                {invoice.currency}
              </p>
            </div>
          </div>

          {/* Line Items Table */}
          <div className="mt-8 overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="bg-slate-800 text-white uppercase text-xs tracking-wider">
                  <th className="py-3 px-4 font-bold rounded-l">Item & Details</th>
                  <th className="py-3 px-4 text-center font-bold">Qty</th>
                  <th className="py-3 px-4 text-right font-bold">Price</th>
                  <th className="py-3 px-4 text-right font-bold">Disc %</th>
                  <th className="py-3 px-4 text-right font-bold">Tax %</th>
                  <th className="py-3 px-4 text-right font-bold rounded-r">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {invoice.items.map((item, index) => {
                  const calculated = items[index];
                  return (
                    <tr key={item.id} className="hover:bg-slate-50/50">
                      <td className="py-4 px-4">
                        <p className="font-bold text-slate-850">{item.name || 'Untitled item'}</p>
                        {item.description && (
                          <p className="text-xs text-slate-500 mt-1 max-w-sm">
                            {item.description}
                          </p>
                        )}
                      </td>
                      <td className="py-4 px-4 text-center font-mono">{item.quantity}</td>
                      <td className="py-4 px-4 text-right font-mono">
                        {formatCurrencyValue(item.unitPrice, invoice.currency)}
                      </td>
                      <td className="py-4 px-4 text-right text-slate-500 font-mono">
                        {item.discountPercent > 0 ? `${item.discountPercent}%` : '—'}
                      </td>
                      <td className="py-4 px-4 text-right text-slate-550 font-mono">
                        {item.taxPercent > 0 ? `${item.taxPercent}%` : '—'}
                      </td>
                      <td className="py-4 px-4 text-right font-bold font-mono text-slate-900">
                        {formatCurrencyValue(calculated?.lineTotal || 0, invoice.currency)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Bottom Totals */}
          <div className="mt-8 flex flex-col sm:flex-row justify-between items-start gap-8">
            <div className="flex-1 max-w-md">
              {invoice.notes && (
                <div className="mb-4">
                  <p className="text-xs font-bold uppercase text-slate-400 tracking-wider mb-1">
                    Notes
                  </p>
                  <p className="text-xs text-slate-600 whitespace-pre-wrap bg-slate-50/50 p-3 rounded border border-slate-100">
                    {invoice.notes}
                  </p>
                </div>
              )}
              {invoice.terms && (
                <div>
                  <p className="text-xs font-bold uppercase text-slate-400 tracking-wider mb-1">
                    Terms & Conditions
                  </p>
                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    {invoice.terms}
                  </p>
                </div>
              )}
            </div>

            <div className="w-full sm:w-80 bg-slate-50/80 border border-slate-200/80 rounded-lg p-5">
              <div className="space-y-2.5 text-sm">
                <div className="flex justify-between text-slate-500">
                  <span>Subtotal:</span>
                  <span className="font-mono">{formatCurrencyValue(subtotal, invoice.currency)}</span>
                </div>
                {discountTotal > 0 && (
                  <div className="flex justify-between text-emerald-600">
                    <span>Discount:</span>
                    <span className="font-mono">-{formatCurrencyValue(discountTotal, invoice.currency)}</span>
                  </div>
                )}
                {taxTotal > 0 && (
                  <div className="flex justify-between text-slate-500">
                    <span>Tax Total:</span>
                    <span className="font-mono">+{formatCurrencyValue(taxTotal, invoice.currency)}</span>
                  </div>
                )}
                <div className="border-t border-slate-300 pt-3 flex justify-between font-extrabold text-base text-slate-900">
                  <span>Amount Due ({invoice.currency}):</span>
                  <span className="font-mono tracking-tight">{formatCurrencyValue(grandTotal, invoice.currency)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      );

    case 'minimal':
      return (
        <div
          id="invoice-capture-container"
          className="w-full bg-white text-zinc-900 p-8 sm:p-12 shadow-sm rounded-lg border border-zinc-200 font-mono transition-all text-xs"
          style={{ contentVisibility: 'auto' }}
        >
          {/* Header Block */}
          <div className="flex flex-col sm:flex-row justify-between items-start border-b border-zinc-900 pb-8 gap-4">
            {logoNode}
            <div className="sm:text-right">
              <h1 className="text-2xl font-bold uppercase tracking-tight text-zinc-900 leading-none">
                Invoice
              </h1>
              <p className="text-sm font-semibold mt-1">NO. {invoice.invoiceNumber || 'xxxx-xxxx'}</p>
              <div className="mt-2 space-y-1 text-[11px] text-zinc-500">
                <p>DATE: {invoice.invoiceDate}</p>
                <p>DUE DATE: {invoice.dueDate}</p>
                <p>STATUS: {invoice.status.toUpperCase()}</p>
              </div>
            </div>
          </div>

          {/* Details Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 py-8 border-b border-zinc-200">
            <div>
              <p className="font-bold text-zinc-900 uppercase border-b border-zinc-200 pb-1 mb-2">
                // SENDER
              </p>
              <p className="font-bold text-sm text-zinc-900">
                {invoice.businessInfo.companyName || 'Business Owner'}
              </p>
              <p className="text-zinc-600 whitespace-pre-line mt-1 leading-normal">
                {invoice.businessInfo.address}
              </p>
              <div className="mt-2 text-zinc-500 space-y-0.5">
                {invoice.businessInfo.phone && <p>T: {invoice.businessInfo.phone}</p>}
                {invoice.businessInfo.email && <p>E: {invoice.businessInfo.email}</p>}
                {invoice.businessInfo.website && <p>W: {invoice.businessInfo.website}</p>}
              </div>
            </div>

            <div>
              <p className="font-bold text-zinc-900 uppercase border-b border-zinc-200 pb-1 mb-2">
                // RECIPIENT
              </p>
              <p className="font-bold text-sm text-zinc-900">
                {invoice.clientInfo.name || 'Client Name'}
              </p>
              {invoice.clientInfo.companyName && (
                <p className="font-semibold text-zinc-800">{invoice.clientInfo.companyName}</p>
              )}
              <p className="text-zinc-600 whitespace-pre-line mt-1 leading-normal">
                {invoice.clientInfo.address}
              </p>
              <div className="mt-2 text-zinc-500 space-y-0.5">
                {invoice.clientInfo.email && <p>E: {invoice.clientInfo.email}</p>}
                {invoice.clientInfo.phone && <p>T: {invoice.clientInfo.phone}</p>}
              </div>
            </div>
          </div>

          {/* Code/Item Table */}
          <table className="w-full text-left mt-8 border-b border-zinc-900">
            <thead>
              <tr className="border-b border-zinc-400 font-bold text-zinc-900">
                <th className="py-2 text-left pb-2">Description</th>
                <th className="py-2 text-center pb-2">Qty</th>
                <th className="py-2 text-right pb-2">Rate</th>
                <th className="py-2 text-right pb-2">Disc %</th>
                <th className="py-2 text-right pb-2">Tax %</th>
                <th className="py-2 text-right pb-2">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {invoice.items.map((item, index) => {
                const calculated = items[index];
                return (
                  <tr key={item.id} className="text-zinc-700">
                    <td className="py-3">
                      <p className="font-bold text-zinc-900">{item.name || 'Item Name'}</p>
                      {item.description && (
                        <p className="text-zinc-500 text-[11px] mt-0.5 leading-relaxed max-w-md">
                          {item.description}
                        </p>
                      )}
                    </td>
                    <td className="py-3 text-center">{item.quantity}</td>
                    <td className="py-3 text-right">
                      {formatCurrencyValue(item.unitPrice, invoice.currency)}
                    </td>
                    <td className="py-3 text-right text-zinc-400">
                      {item.discountPercent > 0 ? `${item.discountPercent}%` : '0%'}
                    </td>
                    <td className="py-3 text-right text-zinc-400">
                      {item.taxPercent > 0 ? `${item.taxPercent}%` : '0%'}
                    </td>
                    <td className="py-3 text-right font-bold text-zinc-900">
                      {formatCurrencyValue(calculated?.lineTotal || 0, invoice.currency)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {/* Totals Block */}
          <div className="mt-6 flex flex-col sm:flex-row justify-between gap-6">
            <div className="flex-1 max-w-md text-zinc-500 leading-normal">
              {invoice.notes && (
                <div className="mb-4">
                  <p className="font-bold text-zinc-900 text-xs mb-1 uppercase">// Notes</p>
                  <p>{invoice.notes}</p>
                </div>
              )}
              {invoice.terms && (
                <div>
                  <p className="font-bold text-zinc-900 text-xs mb-1 uppercase">// Terms</p>
                  <p className="text-[10px]">{invoice.terms}</p>
                </div>
              )}
            </div>

            <div className="w-full sm:w-64 text-sm font-semibold text-zinc-800 self-start">
              <div className="space-y-1.5">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span>{formatCurrencyValue(subtotal, invoice.currency)}</span>
                </div>
                {discountTotal > 0 && (
                  <div className="flex justify-between text-zinc-550">
                    <span>Discount:</span>
                    <span>-{formatCurrencyValue(discountTotal, invoice.currency)}</span>
                  </div>
                )}
                {taxTotal > 0 && (
                  <div className="flex justify-between">
                    <span>Tax:</span>
                    <span>+{formatCurrencyValue(taxTotal, invoice.currency)}</span>
                  </div>
                )}
                <div className="border-t border-zinc-950 pt-2 font-bold text-zinc-950 flex justify-between">
                  <span>Grand Total:</span>
                  <span>{formatCurrencyValue(grandTotal, invoice.currency)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      );

    case 'creative':
      return (
        <div
          id="invoice-capture-container"
          className="w-full bg-slate-900 text-white p-8 sm:p-12 shadow-sm rounded-lg relative overflow-hidden font-sans transition-all"
          style={{ contentVisibility: 'auto' }}
        >
          {/* Creative visual background decor */}
          <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-br from-indigo-500/10 to-pink-500/10 rounded-full blur-3xl opacity-60 pointer-events-none" />
          <div className="absolute -bottom-20 -left-20 w-80 h-80 bg-gradient-to-tr from-purple-500/10 to-cyan-500/10 rounded-full blur-3xl opacity-60 pointer-events-none" />

          {/* Header banner */}
          <div className="relative z-10 flex flex-col md:flex-row justify-between items-start pb-8 border-b border-slate-800 gap-6">
            <div className="space-y-4">
              {logoNode}
              <div className="text-slate-400 text-xs space-y-1">
                <p className="flex items-center gap-1.5">
                  <Mail size={12} className="text-pink-400" /> {invoice.businessInfo.email || 'billing@pixelcraft.io'}
                </p>
                {invoice.businessInfo.phone && (
                  <p className="flex items-center gap-1.5">
                    <Phone size={12} className="text-purple-400" /> {invoice.businessInfo.phone}
                  </p>
                )}
                {invoice.businessInfo.website && (
                  <p className="flex items-center gap-1.5">
                    <Globe size={12} className="text-cyan-400" /> {invoice.businessInfo.website}
                  </p>
                )}
              </div>
            </div>

            <div className="md:text-right flex flex-col md:items-end">
              <span className="inline-block px-3 py-1 rounded-full bg-gradient-to-r from-pink-500 to-purple-600 text-[10px] font-bold uppercase tracking-wider shadow-sm mb-3">
                {invoice.status}
              </span>
              <h1 className="text-4xl font-black bg-gradient-to-r from-pink-400 via-purple-400 to-indigo-400 bg-clip-text text-transparent uppercase tracking-tight">
                Invoice
              </h1>
              <p className="font-mono text-xs text-indigo-300 font-bold tracking-widest mt-1">
                ID // {invoice.invoiceNumber || 'INV-0000'}
              </p>

              <div className="mt-4 grid grid-cols-2 lg:grid-cols-1 gap-x-6 gap-y-1 text-slate-400 text-[11px] md:text-[11px]">
                <p>
                  DRAFTED: <span className="text-white font-mono">{invoice.invoiceDate}</span>
                </p>
                <p>
                  DEADLINE: <span className="text-pink-400 font-mono font-bold">{invoice.dueDate}</span>
                </p>
              </div>
            </div>
          </div>

          {/* Billing Details layout */}
          <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-8 py-8 items-start">
            <div className="bg-slate-800/40 border border-slate-700/40 p-5 rounded-2xl backdrop-blur-md">
              <h3 className="text-xs uppercase font-extrabold tracking-widest text-transparent bg-gradient-to-r from-pink-400 to-purple-400 bg-clip-text mb-2">
                Sender Profile
              </h3>
              <p className="font-bold text-base text-white">{invoice.businessInfo.companyName || 'Brand Studio'}</p>
              <p className="text-xs text-slate-350 leading-relaxed mt-2 whitespace-pre-line">
                {invoice.businessInfo.address}
              </p>
            </div>

            <div className="bg-slate-800/40 border border-slate-700/40 p-5 rounded-2xl backdrop-blur-md">
              <h3 className="text-xs uppercase font-extrabold tracking-widest text-transparent bg-gradient-to-r from-cyan-400 to-indigo-405 bg-clip-text mb-2">
                Billed Client
              </h3>
              <p className="font-bold text-base text-white">{invoice.clientInfo.name || 'Client Name'}</p>
              {invoice.clientInfo.companyName && (
                <p className="text-xs text-cyan-300 font-semibold">{invoice.clientInfo.companyName}</p>
              )}
              <p className="text-xs text-slate-350 leading-relaxed mt-2 whitespace-pre-line">
                {invoice.clientInfo.address}
              </p>
              <div className="text-[11px] text-slate-400 mt-2 space-y-0.5">
                {invoice.clientInfo.email && <p>E: {invoice.clientInfo.email}</p>}
                {invoice.clientInfo.phone && <p>T: {invoice.clientInfo.phone}</p>}
              </div>
            </div>
          </div>

          {/* Table */}
          <div className="relative z-10 overflow-x-auto mt-4">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-indigo-950/20 bg-slate-800/50 text-indigo-300 font-bold uppercase tracking-widest text-[9px]">
                  <th className="py-3.5 px-4 rounded-l-xl">Creative Component Details</th>
                  <th className="py-3.5 px-4 text-center">Qty</th>
                  <th className="py-3.5 px-4 text-right">Rate</th>
                  <th className="py-3.5 px-4 text-right">Discount</th>
                  <th className="py-3.5 px-4 text-right">Tax</th>
                  <th className="py-3.5 px-4 text-right rounded-r-xl">Subtotal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {invoice.items.map((item, index) => {
                  const calculated = items[index];
                  return (
                    <tr key={item.id} className="hover:bg-slate-800/30 transition-colors">
                      <td className="py-4.5 px-4">
                        <p className="font-extrabold text-sm text-white">{item.name || 'Creative asset'}</p>
                        {item.description && (
                          <p className="text-[11px] text-slate-400 mt-1 max-w-sm leading-relaxed">
                            {item.description}
                          </p>
                        )}
                      </td>
                      <td className="py-4.5 px-4 text-center font-mono text-slate-300 font-semibold">
                        {item.quantity}
                      </td>
                      <td className="py-4.5 px-4 text-right font-mono text-slate-300">
                        {formatCurrencyValue(item.unitPrice, invoice.currency)}
                      </td>
                      <td className="py-4.5 px-4 text-right font-mono text-rose-400 font-bold">
                        {item.discountPercent > 0 ? `${item.discountPercent}%` : '—'}
                      </td>
                      <td className="py-4.5 px-4 text-right font-mono text-indigo-300">
                        {item.taxPercent > 0 ? `${item.taxPercent}%` : '—'}
                      </td>
                      <td className="py-4.5 px-4 text-right font-mono font-black text-white text-sm">
                        {formatCurrencyValue(calculated?.lineTotal || 0, invoice.currency)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Footer and calculations summary */}
          <div className="relative z-10 mt-10 grid grid-cols-1 md:grid-cols-5 gap-8 pt-6 border-t border-slate-800">
            <div className="md:col-span-3 text-slate-400 text-[11px] space-y-4">
              {invoice.notes && (
                <div>
                  <h4 className="font-extrabold text-white uppercase text-xs tracking-wider mb-1 text-purple-400">
                    Notes
                  </h4>
                  <p className="bg-slate-800/20 p-3 rounded-lg border border-slate-800 text-slate-300 whitespace-pre-line leading-relaxed">
                    {invoice.notes}
                  </p>
                </div>
              )}
              {invoice.terms && (
                <div>
                  <h4 className="font-extrabold text-white uppercase text-xs tracking-wider mb-1 text-teal-400">
                    Terms & General Guidance
                  </h4>
                  <p className="text-[10px] leading-relaxed">{invoice.terms}</p>
                </div>
              )}
            </div>

            <div className="md:col-span-2 bg-gradient-to-b from-slate-800/80 to-slate-800/30 border border-slate-700/60 p-6 rounded-2xl self-start">
              <div className="space-y-3.5 text-xs text-slate-350">
                <div className="flex justify-between items-center text-slate-400">
                  <span>Gross Value:</span>
                  <span className="font-mono text-white">{formatCurrencyValue(subtotal, invoice.currency)}</span>
                </div>
                {discountTotal > 0 && (
                  <div className="flex justify-between items-center text-rose-400 font-semibold">
                    <span>Campaign Discount:</span>
                    <span className="font-mono">-{formatCurrencyValue(discountTotal, invoice.currency)}</span>
                  </div>
                )}
                {taxTotal > 0 && (
                  <div className="flex justify-between items-center text-indigo-300">
                    <span>Tax Levy:</span>
                    <span className="font-mono">+{formatCurrencyValue(taxTotal, invoice.currency)}</span>
                  </div>
                )}
                <div className="border-t border-slate-700 pt-3.5 flex justify-between items-center text-white">
                  <span className="font-bold text-xs uppercase tracking-wider text-pink-400">Total Net Cost:</span>
                  <span className="font-mono text-lg font-black bg-gradient-to-r from-pink-400 to-indigo-400 bg-clip-text text-transparent">
                    {formatCurrencyValue(grandTotal, invoice.currency)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      );

    case 'modern':
    default:
      return (
        <div
          id="invoice-capture-container"
          className="w-full bg-white text-slate-800 p-8 sm:p-12 shadow-sm rounded-lg border border-slate-100 font-sans transition-all"
          style={{ contentVisibility: 'auto' }}
        >
          {/* Header layout */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center pb-6 border-b border-indigo-100 gap-6">
            {logoNode}

            <div className="md:text-right">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700">
                <FileText size={12} />
                <span>{invoice.status}</span>
              </div>
              <h1 className="text-3xl font-black text-indigo-900 uppercase mt-2 tracking-tight">
                Invoice
              </h1>
              <p className="font-mono text-xs font-bold text-slate-400 mt-1">
                Ref // {invoice.invoiceNumber || 'INV-0000'}
              </p>
            </div>
          </div>

          {/* Details Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 py-8 border-b border-slate-100">
            <div className="space-y-2">
              <span className="text-[10px] font-bold tracking-widest text-indigo-500 uppercase">
                From Business
              </span>
              <h3 className="text-lg font-black text-slate-900 leading-tight">
                {invoice.businessInfo.companyName || 'My Business Name'}
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed whitespace-pre-line">
                {invoice.businessInfo.address || 'Business address line'}
              </p>
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-400 pt-2">
                {invoice.businessInfo.phone && <span className="flex items-center gap-1"><Phone size={11} /> {invoice.businessInfo.phone}</span>}
                {invoice.businessInfo.email && <span className="flex items-center gap-1"><Mail size={11} /> {invoice.businessInfo.email}</span>}
                {invoice.businessInfo.website && <span className="flex items-center gap-1"><Globe size={11} /> {invoice.businessInfo.website}</span>}
              </div>
            </div>

            <div className="space-y-2">
              <span className="text-[10px] font-bold tracking-widest text-indigo-500 uppercase">
                Client Recipient
              </span>
              <h3 className="text-lg font-black text-slate-900 leading-tight">
                {invoice.clientInfo.name || 'Client Contact Name'}
              </h3>
              {invoice.clientInfo.companyName && (
                <p className="text-xs font-extrabold text-slate-600 block leading-tight">
                  {invoice.clientInfo.companyName}
                </p>
              )}
              <p className="text-xs text-slate-500 leading-relaxed whitespace-pre-line mt-1">
                {invoice.clientInfo.address || 'Client address lines'}
              </p>
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-400 pt-2">
                {invoice.clientInfo.email && <span className="flex items-center gap-1"><Mail size={11} /> {invoice.clientInfo.email}</span>}
                {invoice.clientInfo.phone && <span className="flex items-center gap-1"><Phone size={11} /> {invoice.clientInfo.phone}</span>}
              </div>
            </div>
          </div>

          {/* Key Dates / Context Block */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 py-5 px-6 bg-gradient-to-r from-indigo-50/20 to-sky-50/20 rounded-2xl border border-indigo-50 my-6">
            <div className="space-y-0.5">
              <span className="text-[9px] font-bold uppercase text-indigo-400 tracking-wider">Date Issued</span>
              <p className="text-sm font-extrabold text-slate-800">{invoice.invoiceDate}</p>
            </div>
            <div className="space-y-0.5">
              <span className="text-[9px] font-bold uppercase text-indigo-400 tracking-wider">Due date</span>
              <p className="text-sm font-extrabold text-indigo-600">{invoice.dueDate}</p>
            </div>
            <div className="space-y-0.5">
              <span className="text-[9px] font-bold uppercase text-indigo-400 tracking-wider">Payment Term</span>
              <p className="text-sm font-extrabold text-slate-800">{invoice.paymentTerms}</p>
            </div>
            <div className="space-y-0.5">
              <span className="text-[9px] font-bold uppercase text-indigo-400 tracking-wider">Selected currency</span>
              <p className="text-sm font-extrabold text-slate-800 uppercase">{invoice.currency}</p>
            </div>
          </div>

          {/* Line Items Modern Grid */}
          <div className="mt-8 overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-indigo-100 text-indigo-900 font-bold uppercase text-[10px] tracking-wider bg-slate-50">
                  <th className="py-3 px-4 rounded-l-xl">Service Details</th>
                  <th className="py-3 px-4 text-center">Quantity</th>
                  <th className="py-3 px-4 text-right">Unit Price</th>
                  <th className="py-3 px-4 text-right text-rose-500">Disc (%)</th>
                  <th className="py-3 px-4 text-right text-indigo-600">Tax (%)</th>
                  <th className="py-3 px-4 text-right rounded-r-xl">Net Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-indigo-50/50">
                {invoice.items.map((item, index) => {
                  const calculated = items[index];
                  return (
                    <tr key={item.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="py-4.5 px-4">
                        <p className="font-extrabold text-slate-800 text-sm">{item.name || 'Service Component'}</p>
                        {item.description && (
                          <p className="text-xs text-slate-450 mt-1 max-w-sm leading-relaxed">
                            {item.description}
                          </p>
                        )}
                      </td>
                      <td className="py-4.5 px-4 text-center font-mono font-bold text-slate-700">
                        {item.quantity}
                      </td>
                      <td className="py-4.5 px-4 text-right font-mono text-slate-600">
                        {formatCurrencyValue(item.unitPrice, invoice.currency)}
                      </td>
                      <td className="py-4.5 px-4 text-right font-mono text-rose-500 font-medium">
                        {item.discountPercent > 0 ? `${item.discountPercent}%` : '—'}
                      </td>
                      <td className="py-4.5 px-4 text-right font-mono text-indigo-600 font-medium">
                        {item.taxPercent > 0 ? `${item.taxPercent}%` : '—'}
                      </td>
                      <td className="py-4.5 px-4 text-right font-mono font-black text-slate-900 text-sm">
                        {formatCurrencyValue(calculated?.lineTotal || 0, invoice.currency)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Footer of the Modern design */}
          <div className="mt-8 grid grid-cols-1 md:grid-cols-5 gap-8 items-start">
            <div className="md:col-span-3 text-slate-400 text-xs gap-4 space-y-4">
              {invoice.notes && (
                <div className="bg-slate-50/60 p-4 rounded-xl border border-slate-100">
                  <h4 className="font-bold text-indigo-800 uppercase text-xs tracking-wider mb-1">
                    Notes
                  </h4>
                  <p className="text-slate-600 leading-relaxed whitespace-pre-line">{invoice.notes}</p>
                </div>
              )}
              {invoice.terms && (
                <div className="space-y-1">
                  <h4 className="font-bold text-slate-400 uppercase text-[10px] tracking-wider">
                    Terms & Obligations
                  </h4>
                  <p className="text-[10px] text-slate-500 leading-normal">{invoice.terms}</p>
                </div>
              )}
            </div>

            <div className="md:col-span-2 bg-slate-50 border border-slate-100 rounded-2xl p-6 self-start">
              <div className="space-y-3.5 text-xs text-slate-600">
                <div className="flex justify-between items-center">
                  <span>Gross Services:</span>
                  <span className="font-mono text-slate-800 font-semibold">
                    {formatCurrencyValue(subtotal, invoice.currency)}
                  </span>
                </div>
                {discountTotal > 0 && (
                  <div className="flex justify-between items-center text-rose-600">
                    <span>Discount Benefits:</span>
                    <span className="font-mono font-bold">
                      -{formatCurrencyValue(discountTotal, invoice.currency)}
                    </span>
                  </div>
                )}
                {taxTotal > 0 && (
                  <div className="flex justify-between items-center text-indigo-650">
                    <span>Total Service Tax:</span>
                    <span className="font-mono">
                      +{formatCurrencyValue(taxTotal, invoice.currency)}
                    </span>
                  </div>
                )}
                <div className="border-t border-slate-200/80 pt-3.5 flex justify-between items-center text-slate-900">
                  <div className="flex flex-col">
                    <span className="font-extrabold text-sm text-indigo-900 uppercase tracking-tight">
                      Total Payable
                    </span>
                    <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">
                      Currency: {invoice.currency}
                    </span>
                  </div>
                  <span className="font-mono text-xl font-black text-indigo-700 tracking-tight">
                    {formatCurrencyValue(grandTotal, invoice.currency)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      );
  }
}
