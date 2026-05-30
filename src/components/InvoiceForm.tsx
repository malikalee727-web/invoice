/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { Invoice, LineItem, CURRENCIES } from '../types/invoice';
import { Plus, Trash2, Upload, X, ShieldCheck, ChevronDown, ChevronUp, RefreshCw } from 'lucide-react';

interface InvoiceFormProps {
  invoice: Invoice;
  onChange: (updatedInvoice: Invoice) => void;
}

export default function InvoiceForm({ invoice, onChange }: InvoiceFormProps) {
  const [activeTab, setActiveTab] = useState<'business' | 'client' | 'details' | 'items'>('business');
  const [dragActive, setDragActive] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Helper to update specific sub-structures of the invoice
  const updateBusinessInfo = (fields: Partial<Invoice['businessInfo']>) => {
    onChange({
      ...invoice,
      businessInfo: { ...invoice.businessInfo, ...fields },
      updatedAt: new Date().toISOString(),
    });
  };

  const updateClientInfo = (fields: Partial<Invoice['clientInfo']>) => {
    onChange({
      ...invoice,
      clientInfo: { ...invoice.clientInfo, ...fields },
      updatedAt: new Date().toISOString(),
    });
  };

  const updateInvoiceDetails = (fields: Partial<Omit<Invoice, 'businessInfo' | 'clientInfo' | 'items'>>) => {
    onChange({
      ...invoice,
      ...fields,
      updatedAt: new Date().toISOString(),
    });
  };

  // Line Items Operations
  const handleItemChange = (itemId: string, fields: Partial<LineItem>) => {
    const updatedItems = invoice.items.map((item) => {
      if (item.id === itemId) {
        // Enforce basic positive numeric limits
        const updated = { ...item, ...fields };
        if (updated.quantity < 0) updated.quantity = 0;
        if (updated.unitPrice < 0) updated.unitPrice = 0;
        if (updated.taxPercent < 0) updated.taxPercent = 0;
        if (updated.discountPercent < 0) updated.discountPercent = 0;
        if (updated.taxPercent > 100) updated.taxPercent = 100;
        if (updated.discountPercent > 100) updated.discountPercent = 100;
        return updated;
      }
      return item;
    });

    onChange({
      ...invoice,
      items: updatedItems,
      updatedAt: new Date().toISOString(),
    });
  };

  const handleAddItem = () => {
    const newItem: LineItem = {
      id: `item-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      name: '',
      description: '',
      quantity: 1,
      unitPrice: 0,
      taxPercent: 0,
      discountPercent: 0,
    };

    onChange({
      ...invoice,
      items: [...invoice.items, newItem],
      updatedAt: new Date().toISOString(),
    });
  };

  const handleRemoveItem = (itemId: string) => {
    // Keep at least 1 item
    if (invoice.items.length <= 1) {
      alert('Your invoice must contain at least one line item.');
      return;
    }
    const filteredItems = invoice.items.filter((item) => item.id !== itemId);
    onChange({
      ...invoice,
      items: filteredItems,
      updatedAt: new Date().toISOString(),
    });
  };

  // Logo Handler
  const processImageFile = (file: File) => {
    if (!file.type.match('image.*')) {
      alert('Please upload an image file (PNG, JPG, SVG).');
      return;
    }
    if (file.size > 1400000) {
      alert('Your logo image is quite large. Please use a file smaller than 1.4MB to optimize local storage.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      updateBusinessInfo({ logo: e.target?.result as string });
    };
    reader.readAsDataURL(file);
  };

  // Drag and drop event handlers
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processImageFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processImageFile(e.target.files[0]);
    }
  };

  const clearLogo = () => {
    updateBusinessInfo({ logo: '' });
  };

  // Auto-generate invoice number handler
  const handleGenerateInvoiceNumber = () => {
    const rndNum = Math.floor(1000 + Math.random() * 9000);
    const newNo = `INV-${new Date().getFullYear()}-${rndNum}`;
    updateInvoiceDetails({ invoiceNumber: newNo });
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-xl overflow-hidden font-sans">
      {/* Visual Navigation Tabs */}
      <div className="grid grid-cols-4 bg-slate-50 border-b border-slate-100 text-xs sm:text-xs font-semibold text-slate-500 uppercase">
        <button
          id="btn-edit-tab-business"
          type="button"
          onClick={() => setActiveTab('business')}
          className={`py-3.5 px-1 text-center border-b-2 hover:text-indigo-600 transition-colors ${
            activeTab === 'business'
              ? 'border-indigo-600 text-indigo-600 bg-white'
              : 'border-transparent bg-slate-50'
          }`}
        >
          Company
        </button>
        <button
          id="btn-edit-tab-client"
          type="button"
          onClick={() => setActiveTab('client')}
          className={`py-3.5 px-1 text-center border-b-2 hover:text-indigo-600 transition-colors ${
            activeTab === 'client'
              ? 'border-indigo-600 text-indigo-600 bg-white'
              : 'border-transparent bg-slate-50'
          }`}
        >
          Client
        </button>
        <button
          id="btn-edit-tab-details"
          type="button"
          onClick={() => setActiveTab('details')}
          className={`py-3.5 px-1 text-center border-b-2 hover:text-indigo-600 transition-colors ${
            activeTab === 'details'
              ? 'border-indigo-600 text-indigo-600 bg-white'
              : 'border-transparent bg-slate-50'
          }`}
        >
          Details
        </button>
        <button
          id="btn-edit-tab-items"
          type="button"
          onClick={() => setActiveTab('items')}
          className={`py-3.5 px-1 text-center border-b-2 hover:text-indigo-600 transition-colors relative ${
            activeTab === 'items'
              ? 'border-indigo-600 text-indigo-600 bg-white'
              : 'border-transparent bg-slate-50'
          }`}
        >
          Line Items
          <span className="hidden sm:inline-block ml-1 bg-slate-200 text-slate-700 px-1.5 py-0.5 rounded-full text-[10px]">
            {invoice.items.length}
          </span>
        </button>
      </div>

      <div className="p-6 space-y-6">
        {/* Tab 1: Business Information */}
        {activeTab === 'business' && (
          <div className="space-y-5 animate-fadeIn">
            <div>
              <h3 className="text-sm font-extrabold text-slate-950 uppercase tracking-wider mb-1">
                Company Profile
              </h3>
              <p className="text-xs text-slate-400 mb-4">
                Configure your business credentials & sender information displayed on the invoice.
              </p>
            </div>

            {/* Logo Manager */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-600 uppercase">
                Company Logo Asset
              </label>
              
              {invoice.businessInfo.logo ? (
                <div id="logo-preview-active" className="flex items-center gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
                  <img
                    src={invoice.businessInfo.logo}
                    alt="Active logo upload"
                    referrerPolicy="no-referrer"
                    className="h-16 w-auto max-w-[150px] object-contain bg-white p-1 rounded-lg border border-slate-100"
                  />
                  <div className="flex-1">
                    <p className="text-xs font-semibold text-slate-800">Logo active and loaded</p>
                    <p className="text-[10px] text-slate-400">Will automatically scale on templates</p>
                    <button
                      id="btn-clear-logo"
                      type="button"
                      onClick={clearLogo}
                      className="mt-1.5 text-xs font-bold text-rose-500 hover:text-rose-600 flex items-center gap-1 cursor-pointer"
                    >
                      <X size={13} /> Remove logo
                    </button>
                  </div>
                </div>
              ) : (
                <div
                  id="logo-drag-drop-zone"
                  onDragEnter={handleDrag}
                  onDragOver={handleDrag}
                  onDragLeave={handleDrag}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-2
                    ${dragActive ? 'border-indigo-500 bg-indigo-50/50' : 'border-slate-200 hover:border-indigo-400 hover:bg-slate-50/50'}`}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-500">
                    <Upload size={18} />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-700">Drag & drop logo, or browse</p>
                    <p className="text-[10px] text-slate-400 mt-0.5">Supports PNG, JPG, or SVG (Max 1MB)</p>
                  </div>
                </div>
              )}
            </div>

            {/* Fields Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="col-span-1 md:col-span-2">
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Company Name *</label>
                <input
                  id="input-business-name"
                  type="text"
                  required
                  value={invoice.businessInfo.companyName}
                  onChange={(e) => updateBusinessInfo({ companyName: e.target.value })}
                  placeholder="e.g. PixelCraft Solutions"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-xs text-slate-900 focus:outline-none focus:border-indigo-500 focus:bg-white transition-all font-semibold"
                />
              </div>

              <div className="col-span-1 md:col-span-2">
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Address *</label>
                <textarea
                  id="textarea-business-address"
                  rows={3}
                  value={invoice.businessInfo.address}
                  onChange={(e) => updateBusinessInfo({ address: e.target.value })}
                  placeholder="e.g. 100 Innovation Blvd, Suite 21&#10;San Francisco, CA 94107"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-xs text-slate-900 focus:outline-none focus:border-indigo-500 focus:bg-white transition-all font-semibold resize-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Email address</label>
                <input
                  id="input-business-email"
                  type="email"
                  value={invoice.businessInfo.email}
                  onChange={(e) => updateBusinessInfo({ email: e.target.value })}
                  placeholder="billing@company.com"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-xs text-slate-900 focus:outline-none focus:border-indigo-500 focus:bg-white transition-all font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Phone number</label>
                <input
                  id="input-business-phone"
                  type="text"
                  value={invoice.businessInfo.phone}
                  onChange={(e) => updateBusinessInfo({ phone: e.target.value })}
                  placeholder="+1 (555) 123-4567"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-xs text-slate-900 focus:outline-none focus:border-indigo-500 focus:bg-white transition-all font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Website URL</label>
                <input
                  id="input-business-web"
                  type="text"
                  value={invoice.businessInfo.website}
                  onChange={(e) => updateBusinessInfo({ website: e.target.value })}
                  placeholder="e.g. www.pixelsolve.com"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-xs text-slate-900 focus:outline-none focus:border-indigo-500 focus:bg-white transition-all font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">TAX/VAT Register No.</label>
                <input
                  id="input-business-tax"
                  type="text"
                  value={invoice.businessInfo.taxId}
                  onChange={(e) => updateBusinessInfo({ taxId: e.target.value })}
                  placeholder="e.g. US-123456789"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-xs text-slate-900 focus:outline-none focus:border-indigo-500 focus:bg-white transition-all font-semibold"
                />
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Client Information */}
        {activeTab === 'client' && (
          <div className="space-y-5 animate-fadeIn">
            <div>
              <h3 className="text-sm font-extrabold text-slate-950 uppercase tracking-wider mb-1">
                Client Coordinates
              </h3>
              <p className="text-xs text-slate-400 mb-4 font-normal">
                Identify the recipient details for this billing statement or invoice record.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Contact Name *</label>
                <input
                  id="input-client-name"
                  type="text"
                  value={invoice.clientInfo.name}
                  onChange={(e) => updateClientInfo({ name: e.target.value })}
                  placeholder="e.g. Rachel Adams"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-xs text-slate-900 focus:outline-none focus:border-indigo-500 focus:bg-white transition-all font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Client Company Name</label>
                <input
                  id="input-client-company"
                  type="text"
                  value={invoice.clientInfo.companyName}
                  onChange={(e) => updateClientInfo({ companyName: e.target.value })}
                  placeholder="e.g. Apex Global Group"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-xs text-slate-900 focus:outline-none focus:border-indigo-500 focus:bg-white transition-all font-semibold"
                />
              </div>

              <div className="col-span-1 md:col-span-2">
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Billing address *</label>
                <textarea
                  id="textarea-client-address"
                  rows={3}
                  value={invoice.clientInfo.address}
                  onChange={(e) => updateClientInfo({ address: e.target.value })}
                  placeholder="e.g. Suite 500, Sky Tower Plaza&#10;Austin, TX 78701"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-xs text-slate-900 focus:outline-none focus:border-indigo-500 focus:bg-white transition-all font-semibold resize-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Email contact</label>
                <input
                  id="input-client-email"
                  type="email"
                  value={invoice.clientInfo.email}
                  onChange={(e) => updateClientInfo({ email: e.target.value })}
                  placeholder="client@apex.com"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-xs text-slate-900 focus:outline-none focus:border-indigo-500 focus:bg-white transition-all font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Phone connection</label>
                <input
                  id="input-client-phone"
                  type="text"
                  value={invoice.clientInfo.phone}
                  onChange={(e) => updateClientInfo({ phone: e.target.value })}
                  placeholder="e.g. +1 (512) 555-0199"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-xs text-slate-900 focus:outline-none focus:border-indigo-500 focus:bg-white transition-all font-semibold"
                />
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Invoice Dates & Overall Details */}
        {activeTab === 'details' && (
          <div className="space-y-5 animate-fadeIn">
            <div>
              <h3 className="text-sm font-extrabold text-slate-950 uppercase tracking-wider mb-1">
                Invoice Details
              </h3>
              <p className="text-xs text-slate-400 mb-4">
                Define the invoice number, timing policies, currency systems, and terms notes.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                  Invoice Number *
                </label>
                <div className="flex gap-2">
                  <input
                    id="input-invoice-number"
                    type="text"
                    value={invoice.invoiceNumber}
                    onChange={(e) => updateInvoiceDetails({ invoiceNumber: e.target.value })}
                    placeholder="INV-2026-0001"
                    className="flex-1 px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-xs text-slate-900 focus:outline-none focus:border-indigo-500 focus:bg-white transition-all font-semibold font-mono"
                  />
                  <button
                    id="btn-auto-invoice-num"
                    type="button"
                    title="Generate unique invoice number"
                    onClick={handleGenerateInvoiceNumber}
                    className="p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-600 hover:text-slate-800 flex items-center justify-center transition-all cursor-pointer"
                  >
                    <RefreshCw size={14} className="animate-spin-slow" />
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                  Status
                </label>
                <select
                  id="select-invoice-status"
                  value={invoice.status}
                  onChange={(e) => updateInvoiceDetails({ status: e.target.value as any })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-xs text-slate-900 focus:outline-none focus:border-indigo-500 focus:bg-white transition-all font-semibold cursor-pointer"
                >
                  <option value="Draft">Draft</option>
                  <option value="Sent">Sent (Awaiting Payment)</option>
                  <option value="Paid">Paid</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                  Invoice Date *
                </label>
                <input
                  id="input-invoice-date"
                  type="date"
                  value={invoice.invoiceDate}
                  onChange={(e) => updateInvoiceDetails({ invoiceDate: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-xs text-slate-900 focus:outline-none focus:border-indigo-500 focus:bg-white transition-all font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                  Due Date *
                </label>
                <input
                  id="input-invoice-due-date"
                  type="date"
                  value={invoice.dueDate}
                  onChange={(e) => updateInvoiceDetails({ dueDate: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-xs text-slate-900 focus:outline-none focus:border-indigo-500 focus:bg-white transition-all font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                  Payment System Currency *
                </label>
                <select
                  id="select-invoice-currency"
                  value={invoice.currency}
                  onChange={(e) => updateInvoiceDetails({ currency: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-xs text-slate-900 focus:outline-none focus:border-indigo-500 focus:bg-white transition-all font-semibold cursor-pointer"
                >
                  {CURRENCIES.map((curr) => (
                    <option key={curr.code} value={curr.code}>
                      {curr.symbol} ({curr.code}) — {curr.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                  Payment Terms SUGGESTION
                </label>
                <select
                  id="select-invoice-payment-terms"
                  value={invoice.paymentTerms}
                  onChange={(e) => updateInvoiceDetails({ paymentTerms: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-xs text-slate-900 focus:outline-none focus:border-indigo-500 focus:bg-white transition-all font-semibold cursor-pointer"
                >
                  <option value="Due on Receipt">Due on Receipt</option>
                  <option value="Net 15">Net 15 (15 Days)</option>
                  <option value="Net 30">Net 30 (30 Days)</option>
                  <option value="Net 60">Net 60 (60 Days)</option>
                  <option value="COD">Cash on Delivery (COD)</option>
                </select>
              </div>

              <div className="col-span-1 md:col-span-2">
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Memo & Notes</label>
                <textarea
                  id="textarea-invoice-notes"
                  rows={2}
                  value={invoice.notes}
                  onChange={(e) => updateInvoiceDetails({ notes: e.target.value })}
                  placeholder="e.g. Thanks for your business! Reach out with any billing revisions."
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-xs text-slate-900 focus:outline-none focus:border-indigo-500 focus:bg-white transition-all font-semibold resize-none"
                />
              </div>

              <div className="col-span-1 md:col-span-2">
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Terms & Conditions</label>
                <textarea
                  id="textarea-invoice-terms"
                  rows={2}
                  value={invoice.terms}
                  onChange={(e) => updateInvoiceDetails({ terms: e.target.value })}
                  placeholder="e.g. Bank transfer to account No. XXX. Past due fee yields accruals."
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-xs text-slate-900 focus:outline-none focus:border-indigo-500 focus:bg-white transition-all font-semibold resize-none"
                />
              </div>
            </div>
          </div>
        )}

        {/* Tab 4: Dynamic Line Items */}
        {activeTab === 'items' && (
          <div className="space-y-5 animate-fadeIn">
            <div className="flex justify-between items-center bg-slate-50 p-4 rounded-xl border border-slate-150">
              <div>
                <h3 className="text-xs font-black text-slate-800 uppercase tracking-wider">
                  Billed Deliverables Ledger
                </h3>
                <p className="text-[10px] text-slate-400 mt-1 max-w-xs leading-normal">
                  Add custom component names, prices, specific item percentages for sales VAT, or special discounts.
                </p>
              </div>
              <button
                id="btn-form-add-item-top"
                type="button"
                onClick={handleAddItem}
                className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-bold flex items-center gap-1.5 transition-all shadow-sm cursor-pointer"
              >
                <Plus size={13} /> Add Item
              </button>
            </div>

            {/* Line Items Repeaters */}
            <div className="space-y-4 max-h-[380px] overflow-y-auto pr-1">
              {invoice.items.map((item, idx) => (
                <div
                  key={item.id}
                  className="p-4 bg-slate-50/50 rounded-2xl border border-slate-200 relative group transition-all hover:bg-slate-50 hover:border-indigo-150"
                >
                  {/* Floating index and item delete button */}
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest bg-slate-100 px-2 py-0.5 rounded-full">
                      Deliverable #{idx + 1}
                    </span>
                    <button
                      id={`btn-delete-item-${item.id}`}
                      type="button"
                      onClick={() => handleRemoveItem(item.id)}
                      className="text-slate-400 hover:text-rose-600 p-1.5 hover:bg-rose-50 rounded-lg transition-all cursor-pointer"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-6 gap-3">
                    {/* Item Name */}
                    <div className="sm:col-span-3">
                      <label className="block text-[10px] font-bold text-slate-450 uppercase mb-0.5">Item Name *</label>
                      <input
                        id={`input-item-name-${item.id}`}
                        type="text"
                        value={item.name}
                        onChange={(e) => handleItemChange(item.id, { name: e.target.value })}
                        placeholder="e.g. Graphic Brand Suitcase"
                        className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs sm:text-xs text-slate-900 focus:outline-none focus:border-indigo-400 transition-all font-semibold"
                      />
                    </div>

                    {/* Unit Price */}
                    <div className="sm:col-span-2">
                      <label className="block text-[10px] font-bold text-slate-450 uppercase mb-0.5">Unit Price *</label>
                      <div className="relative">
                        <span className="absolute left-2.5 top-1.5 text-xs font-semibold text-slate-400">
                          {CURRENCIES.find((c) => c.code === invoice.currency)?.symbol || '$'}
                        </span>
                        <input
                          id={`input-item-price-${item.id}`}
                          type="number"
                          step="0.01"
                          min="0"
                          value={item.unitPrice || ''}
                          onChange={(e) => handleItemChange(item.id, { unitPrice: parseFloat(e.target.value) || 0 })}
                          placeholder="0.00"
                          className="w-full pl-6.5 pr-2 py-1.5 bg-white border border-slate-200 rounded-lg text-xs sm:text-xs font-semibold font-mono text-slate-900 focus:outline-none focus:border-indigo-400 transition-all"
                        />
                      </div>
                    </div>

                    {/* Quantity */}
                    <div className="sm:col-span-1">
                      <label className="block text-[10px] font-bold text-slate-450 uppercase mb-0.5">Qty *</label>
                      <input
                        id={`input-item-qty-${item.id}`}
                        type="number"
                        min="1"
                        value={item.quantity || ''}
                        onChange={(e) => handleItemChange(item.id, { quantity: parseInt(e.target.value) || 0 })}
                        placeholder="1"
                        className="w-full px-2 py-1.5 bg-white border border-slate-200 rounded-lg text-xs sm:text-xs font-semibold font-mono text-slate-900 text-center focus:outline-none focus:border-indigo-400 transition-all"
                      />
                    </div>

                    {/* Description */}
                    <div className="sm:col-span-4">
                      <label className="block text-[10px] font-bold text-slate-450 uppercase mb-0.5">Detailed Description</label>
                      <input
                        id={`input-item-desc-${item.id}`}
                        type="text"
                        value={item.description}
                        onChange={(e) => handleItemChange(item.id, { description: e.target.value })}
                        placeholder="Brief summary of creative services or deliverables..."
                        className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs sm:text-xs text-slate-900 focus:outline-none focus:border-indigo-400 transition-all font-semibold"
                      />
                    </div>

                    {/* Discount % */}
                    <div className="sm:col-span-1">
                      <label className="block text-[10px] font-bold text-rose-500 uppercase mb-0.5">Disc (%)</label>
                      <input
                        id={`input-item-disc-${item.id}`}
                        type="number"
                        min="0"
                        max="100"
                        value={item.discountPercent || ''}
                        onChange={(e) => handleItemChange(item.id, { discountPercent: parseFloat(e.target.value) || 0 })}
                        placeholder="0"
                        className="w-full px-2 py-1.5 bg-white border border-slate-200 rounded-lg text-xs sm:text-xs font-semibold font-mono text-slate-900 text-center focus:outline-none focus:border-indigo-400 transition-all"
                      />
                    </div>

                    {/* Tax % */}
                    <div className="sm:col-span-1">
                      <label className="block text-[10px] font-bold text-indigo-600 uppercase mb-0.5">Tax (%)</label>
                      <input
                        id={`input-item-tax-${item.id}`}
                        type="number"
                        min="0"
                        max="100"
                        value={item.taxPercent || ''}
                        onChange={(e) => handleItemChange(item.id, { taxPercent: parseFloat(e.target.value) || 0 })}
                        placeholder="0"
                        className="w-full px-2 py-1.5 bg-white border border-slate-200 rounded-lg text-xs sm:text-xs font-semibold font-mono text-slate-900 text-center focus:outline-none focus:border-indigo-400 transition-all"
                      />
                    </div>
                  </div>

                  {/* Summary of current row total */}
                  <div className="mt-3.5 pt-2 border-t border-slate-100 flex justify-between items-center text-[10px]">
                    <span className="font-semibold text-slate-400">Total for this line:</span>
                    <span className="font-bold text-slate-700 font-mono">
                      {CURRENCIES.find((c) => c.code === invoice.currency)?.symbol || '$'} 
                      {((item.quantity * item.unitPrice - (item.quantity * item.unitPrice * (item.discountPercent || 0) / 100)) * (1 + (item.taxPercent || 0) / 100)).toFixed(2)}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-3 flex justify-between items-center text-xs">
              <span className="text-slate-400 font-medium">Auto-calculations active</span>
              <button
                id="btn-form-add-item-bottom"
                type="button"
                onClick={handleAddItem}
                className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 hover:text-slate-900 font-extrabold flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <Plus size={14} /> Add item line
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="bg-slate-50 py-3.5 px-6 border-t border-slate-150 flex items-center gap-2 text-slate-500 text-[10px] font-bold">
        <ShieldCheck size={14} className="text-indigo-600" />
        <span>Enterprise sandbox active. Content auto-saves locally.</span>
      </div>
    </div>
  );
}
