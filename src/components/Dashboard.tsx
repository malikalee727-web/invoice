/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Invoice } from '../types/invoice';
import { calculateInvoice, formatCurrencyValue } from '../utils/calculations';
import { Search, Plus, Calendar, User, FileText, Sparkles, Receipt, Trash2, Copy, Edit3, ArrowUpDown, Filter, DollarSign, CheckCircle, Clock } from 'lucide-react';

interface DashboardProps {
  invoices: Invoice[];
  onCreateNew: () => void;
  onEditInvoice: (invoiceId: string) => void;
  onDuplicateInvoice: (invoice: Invoice) => void;
  onDeleteInvoice: (invoiceId: string) => void;
}

type SortType = 'date-desc' | 'date-asc' | 'num-desc' | 'num-asc' | 'total-desc';
type StatusFilter = 'ALL' | 'Draft' | 'Sent' | 'Paid';

export default function Dashboard({
  invoices,
  onCreateNew,
  onEditInvoice,
  onDuplicateInvoice,
  onDeleteInvoice,
}: DashboardProps) {
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<SortType>('date-desc');
  const [filterStatus, setFilterStatus] = useState<StatusFilter>('ALL');

  // Math totals for dashboard KPI metrics
  const stats = React.useMemo(() => {
    let salesTotalUSD = 0;
    let unpaidTotalUSD = 0;
    let paidCount = 0;
    let sentCount = 0;
    let draftCount = 0;

    invoices.forEach((inv) => {
      const { grandTotal } = calculateInvoice(inv);
      
      // Simplify stats to primary currency or equivalent code
      salesTotalUSD += grandTotal;
      
      if (inv.status === 'Paid') {
        paidCount++;
      } else if (inv.status === 'Sent') {
        unpaidTotalUSD += grandTotal;
        sentCount++;
      } else {
        draftCount++;
      }
    });

    return {
      salesTotalUSD,
      unpaidTotalUSD,
      paidCount,
      sentCount,
      draftCount,
      totalCount: invoices.length,
    };
  }, [invoices]);

  // Filtering invoices based on search & filter selection
  const filteredAndSortedInvoices = React.useMemo(() => {
    let result = invoices.filter((inv) => {
      const company = (inv.businessInfo.companyName || '').toLowerCase();
      const clientName = (inv.clientInfo.name || '').toLowerCase();
      const clientCompany = (inv.clientInfo.companyName || '').toLowerCase();
      const invNum = (inv.invoiceNumber || '').toLowerCase();
      const query = search.toLowerCase();

      // Simple match
      const matchesSearch =
        company.includes(query) ||
        clientName.includes(query) ||
        clientCompany.includes(query) ||
        invNum.includes(query);

      const matchesStatus = filterStatus === 'ALL' || inv.status === filterStatus;

      return matchesSearch && matchesStatus;
    });

    // Sorting rule implementation
    result.sort((a, b) => {
      if (sortBy === 'date-desc') {
        return new Date(b.invoiceDate).getTime() - new Date(a.invoiceDate).getTime();
      }
      if (sortBy === 'date-asc') {
        return new Date(a.invoiceDate).getTime() - new Date(b.invoiceDate).getTime();
      }
      if (sortBy === 'num-desc') {
        return b.invoiceNumber.localeCompare(a.invoiceNumber);
      }
      if (sortBy === 'num-asc') {
        return a.invoiceNumber.localeCompare(b.invoiceNumber);
      }
      if (sortBy === 'total-desc') {
        return calculateInvoice(b).grandTotal - calculateInvoice(a).grandTotal;
      }
      return 0;
    });

    return result;
  }, [invoices, search, sortBy, filterStatus]);

  return (
    <div className="space-y-8 animate-fadeIn font-sans">
      
      {/* Title & Top call to action */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <Receipt className="text-indigo-600 animate-pulse-slow" />
            <span>Invoice Pro Terminal</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Build, adjust, store, and export vector invoice sheets cleanly to HTML & PDF.
          </p>
        </div>
        <button
          id="btn-create-invoice-main"
          type="button"
          onClick={onCreateNew}
          className="w-full sm:w-auto px-5 py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs flex items-center justify-center gap-2 transition-all shadow-md shadow-indigo-100 hover:scale-[1.02] cursor-pointer"
        >
          <Plus size={16} /> Create Invoice Sheet
        </button>
      </div>

      {/* KPI Stats Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4 transition-all hover:shadow-md">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
            <DollarSign size={20} />
          </div>
          <div>
            <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Accumulated Volume</p>
            <p className="text-lg font-black text-slate-900 mt-0.5 font-mono">
              {formatCurrencyValue(stats.salesTotalUSD, 'USD')}
            </p>
            <p className="text-[10px] text-slate-400 mt-0.5">USD value across all invoices</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4 transition-all hover:shadow-md">
          <div className="p-3 bg-rose-50 text-rose-500 rounded-xl">
            <Clock size={20} />
          </div>
          <div>
            <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Unpaid / Sent Total</p>
            <p className="text-lg font-black text-slate-900 mt-0.5 font-mono">
              {formatCurrencyValue(stats.unpaidTotalUSD, 'USD')}
            </p>
            <p className="text-[10px] text-rose-500 mt-0.5 font-medium">{stats.sentCount} items awaiting settlement</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4 transition-all hover:shadow-md">
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
            <CheckCircle size={20} />
          </div>
          <div>
            <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Completed settlements</p>
            <p className="text-lg font-black text-slate-900 mt-0.5">
              {stats.paidCount} / {stats.totalCount}
            </p>
            <p className="text-[10px] text-emerald-600 mt-0.5 font-semibold">Invoices fully paid</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4 transition-all hover:shadow-md">
          <div className="p-3 bg-slate-50 text-slate-600 rounded-xl">
            <FileText size={20} />
          </div>
          <div>
            <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Total records managed</p>
            <p className="text-lg font-black text-slate-900 mt-0.5">
              {stats.totalCount} Invoices
            </p>
            <p className="text-[10px] text-slate-400 mt-0.5">{stats.draftCount} records in drafting state</p>
          </div>
        </div>
      </div>

      {/* Control panel: Search, Sorting and Filters */}
      <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-4">
        <div className="flex flex-col lg:flex-row gap-4 justify-between">
          
          {/* Search container */}
          <div className="relative flex-1">
            <span className="absolute left-3.5 top-3.5 text-slate-400">
              <Search size={16} />
            </span>
            <input
              id="input-dashboard-search"
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search via company name, recipient, client name, invoice index..."
              className="w-full pl-10 pr-4 py-3 bg-slate-50 focus:bg-white border border-slate-200 focus:border-indigo-500 rounded-xl text-xs sm:text-xs text-slate-800 placeholder-slate-400 font-semibold focus:outline-none transition-all"
            />
          </div>

          <div className="flex flex-wrap sm:flex-nowrap gap-3 items-center">
            {/* Sorting trigger */}
            <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs text-slate-600 font-semibold w-full sm:w-auto">
              <ArrowUpDown size={13} className="text-slate-400" />
              <span>Sort:</span>
              <select
                id="select-dashboard-sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortType)}
                className="bg-transparent border-none text-slate-800 font-bold focus:outline-none cursor-pointer"
              >
                <option value="date-desc">Newest First</option>
                <option value="date-asc">Oldest First</option>
                <option value="num-desc">Invoice Ref (Z-A)</option>
                <option value="num-asc">Invoice Ref (A-Z)</option>
                <option value="total-desc">Highest Grand Total</option>
              </select>
            </div>

            {/* Custom status filter list */}
            <div className="flex gap-1.5 p-1 bg-slate-100 rounded-xl w-full sm:w-auto">
              {(['ALL', 'Draft', 'Sent', 'Paid'] as StatusFilter[]).map((status) => (
                <button
                  id={`btn-filter-${status}`}
                  key={status}
                  type="button"
                  onClick={() => setFilterStatus(status)}
                  className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer ${
                    filterStatus === status
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Invoices List Grid */}
      {filteredAndSortedInvoices.length === 0 ? (
        <div id="dashboard-empty-state" className="text-center p-12 bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col items-center justify-center gap-3">
          <div className="w-12 h-12 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 border border-slate-100">
            < receipt-icon className="hidden" />
            <Receipt size={22} />
          </div>
          <div>
            <h3 className="font-bold text-slate-800 text-sm">No Invoice Sheets Found</h3>
            <p className="text-xs text-slate-400 mt-1 max-w-sm">
              Either search strings are not pointing to any records or your ledger is currently empty.
            </p>
          </div>
          <button
            id="btn-create-invoice-empty"
            type="button"
            onClick={onCreateNew}
            className="mt-2 text-xs font-bold text-indigo-600 hover:text-indigo-700 bg-indigo-50 hover:bg-indigo-100 px-4 py-2 rounded-xl transition-all cursor-pointer"
          >
            Create first invoice now
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredAndSortedInvoices.map((inv) => {
            const { grandTotal } = calculateInvoice(inv);
            const isOverdue =
              inv.status !== 'Paid' &&
              inv.dueDate &&
              new Date(inv.dueDate).getTime() < new Date().getTime();

            return (
              <div
                key={inv.id}
                className="bg-white rounded-2xl border border-slate-150/80 shadow-sm hover:shadow-lg hover:border-indigo-100 transition-all flex flex-col justify-between overflow-hidden group"
              >
                {/* Card Header information */}
                <div className="p-5 space-y-4">
                  <div className="flex justify-between items-start gap-2">
                    <div>
                      <p className="font-mono text-xs font-black text-slate-400">{inv.invoiceNumber}</p>
                      <h3 className="text-sm font-black text-slate-900 tracking-tight mt-1 truncate max-w-[180px]">
                        {inv.businessInfo.companyName || 'Business Owner'}
                      </h3>
                    </div>

                    <div className="flex flex-col items-end gap-1.5">
                      <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider
                        ${inv.status === 'Paid' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : ''}
                        ${inv.status === 'Sent' ? 'bg-indigo-50 text-indigo-700 border border-indigo-100' : ''}
                        ${inv.status === 'Draft' ? 'bg-amber-50 text-amber-700 border border-amber-100' : ''}
                      `}>
                        {inv.status}
                      </span>
                      {isOverdue && (
                        <span className="bg-red-50 text-red-600 text-[8px] font-black px-1.5 py-0.5 rounded uppercase tracking-widest border border-red-100 animate-pulse">
                          Overdue
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Dates and client info */}
                  <div className="grid grid-cols-2 gap-4 pt-3.5 border-t border-slate-100 text-xs">
                    <div>
                      <p className="text-[10px] text-slate-400 uppercase font-semibold">Recipient Client</p>
                      <p className="font-bold text-slate-800 truncate mt-0.5">
                        {inv.clientInfo.name || 'Personal Client'}
                      </p>
                      {inv.clientInfo.companyName && (
                        <p className="text-[10px] text-slate-500 truncate">{inv.clientInfo.companyName}</p>
                      )}
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400 uppercase font-semibold">Due deadline</p>
                      <p className="font-bold text-slate-800 mt-0.5">{inv.dueDate}</p>
                      <p className="text-[10px] text-slate-500">Issued: {inv.invoiceDate}</p>
                    </div>
                  </div>
                </div>

                {/* Card Action footer / Money details */}
                <div className="px-5 py-4 bg-slate-50/50 border-t border-slate-100 flex items-center justify-between">
                  <div>
                    <p className="text-[10px] text-slate-400 uppercase font-bold">Total Bill</p>
                    <p className="text-sm font-black text-slate-900 font-mono mt-0.5">
                      {formatCurrencyValue(grandTotal, inv.currency)}
                    </p>
                  </div>

                  {/* Immediate actions */}
                  <div className="flex items-center gap-1">
                    <button
                      id={`btn-edit-invoice-${inv.id}`}
                      type="button"
                      title="Adjust coordinates or items"
                      onClick={() => onEditInvoice(inv.id)}
                      className="p-2 text-indigo-600 hover:text-white hover:bg-indigo-650 bg-indigo-50 hover:bg-indigo-600 rounded-xl transition-all cursor-pointer"
                    >
                      <Edit3 size={13} />
                    </button>
                    <button
                      id={`btn-duplicate-invoice-${inv.id}`}
                      type="button"
                      title="Duplicate ledger contents"
                      onClick={() => onDuplicateInvoice(inv)}
                      className="p-2 text-indigo-600 hover:text-white hover:bg-indigo-650 bg-indigo-50 hover:bg-slate-100 rounded-xl transition-all cursor-pointer"
                    >
                      <Copy size={13} />
                    </button>
                    <button
                      id={`btn-delete-invoice-${inv.id}`}
                      type="button"
                      title="Delete record completely"
                      onClick={() => onDeleteInvoice(inv.id)}
                      className="p-2 text-red-500 hover:text-white hover:bg-red-600 bg-red-50 hover:red-600 rounded-xl transition-all cursor-pointer"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
