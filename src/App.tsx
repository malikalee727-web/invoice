/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Invoice, TemplateType } from './types/invoice';
import { SAMPLE_INVOICES, getNewInvoiceSkeleton } from './data/sampleInvoice';
import Dashboard from './components/Dashboard';
import InvoiceForm from './components/InvoiceForm';
import InvoicePreview from './components/InvoicePreview';
import { exportInvoiceToPdf, triggerInvoicePrint } from './utils/pdfGenerator';
import { calculateInvoice } from './utils/calculations';
import { Sun, Moon, ArrowLeft, Download, Printer, Copy, Save, Layout, CheckCircle, RotateCcw, Receipt, Plus, Edit3, FileText, Landmark } from 'lucide-react';

export default function App() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [currentView, setCurrentView] = useState<'dashboard' | 'editor'>('dashboard');
  const [activeInvoice, setActiveInvoice] = useState<Invoice | null>(null);
  const [template, setTemplate] = useState<TemplateType>('modern');
  const [darkMode, setDarkMode] = useState<boolean>(false);
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [saveToast, setSaveToast] = useState<string | null>(null);

  // Initialize and load persistent data from local storage
  useEffect(() => {
    try {
      const stored = localStorage.getItem('invoice_pro_records');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setInvoices(parsed);
          return;
        }
      }
      // Fallback preloads standard high-quality samples if store is blank
      setInvoices(SAMPLE_INVOICES);
      localStorage.setItem('invoice_pro_records', JSON.stringify(SAMPLE_INVOICES));
    } catch (e) {
      console.error('Failed to parse invoice records from local storage:', e);
      setInvoices(SAMPLE_INVOICES);
    }
  }, []);

  // Sync dark mode configuration with document tree
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  // Save utility helper
  const syncWithLocalStorage = (updated: Invoice[]) => {
    setInvoices(updated);
    localStorage.setItem('invoice_pro_records', JSON.stringify(updated));
  };

  // Actions
  const handleCreateNewInvoice = () => {
    const skeleton = getNewInvoiceSkeleton();
    setActiveInvoice(skeleton);
    setTemplate('modern');
    setCurrentView('editor');
  };

  const handleEditInvoice = (invoiceId: string) => {
    const found = invoices.find((inv) => inv.id === invoiceId);
    if (found) {
      // Create a copy to prevent mutation pollution
      setActiveInvoice(JSON.parse(JSON.stringify(found)));
      
      // Select appropriate template matching existing state, or modern as standard
      setTemplate('modern');
      setCurrentView('editor');
    }
  };

  const handleDuplicateInvoice = (invoiceToDuplicate: Invoice) => {
    const dupe: Invoice = JSON.parse(JSON.stringify(invoiceToDuplicate));
    dupe.id = `inv-${Date.now()}`;
    
    // Auto increment index or add copy tag
    dupe.invoiceNumber = `${dupe.invoiceNumber}-COPY`;
    dupe.status = 'Draft';
    dupe.createdAt = new Date().toISOString();
    dupe.updatedAt = new Date().toISOString();

    const updated = [dupe, ...invoices];
    syncWithLocalStorage(updated);

    // Prompt nice confirmation toast
    triggerToast('Invoice duplicated successfully!');
  };

  const handleDeleteInvoice = (invoiceId: string) => {
    if (window.confirm('Are you absolutely sure you want to delete this invoice record from local storage?')) {
      const filtered = invoices.filter((inv) => inv.id !== invoiceId);
      syncWithLocalStorage(filtered);
      triggerToast('Invoice deleted.');
    }
  };

  const handleFormChange = (updated: Invoice) => {
    setActiveInvoice(updated);

    // Auto-save edited invoice back to the parent list
    const updatedList = invoices.map((inv) => {
      if (inv.id === updated.id) {
        return updated;
      }
      return inv;
    });

    // If it's a completely new invoice that is not in the list yet, insert it at first rank
    const exists = invoices.some((inv) => inv.id === updated.id);
    if (!exists) {
      syncWithLocalStorage([updated, ...invoices]);
    } else {
      syncWithLocalStorage(updatedList);
    }
  };

  const triggerToast = (msg: string) => {
    setSaveToast(msg);
    setTimeout(() => {
      setSaveToast(null);
    }, 3000);
  };

  const handleManualSave = () => {
    if (!activeInvoice) return;
    
    // Perform manual array replication
    const updatedList = invoices.map((inv) => {
      if (inv.id === activeInvoice.id) {
        return activeInvoice;
      }
      return inv;
    });

    const exists = invoices.some((inv) => inv.id === activeInvoice.id);
    if (!exists) {
      syncWithLocalStorage([activeInvoice, ...invoices]);
    } else {
      syncWithLocalStorage(updatedList);
    }

    triggerToast('All modifications saved successfully!');
  };

  // PDF Export flow
  const handleExportPDF = async () => {
    if (!activeInvoice) return;
    setIsExporting(true);
    triggerToast('Generating high-resolution vector PDF...');

    // Short timeout to guarantee modal/state finishes rendering updates
    setTimeout(async () => {
      const success = await exportInvoiceToPdf('invoice-capture-container', activeInvoice.invoiceNumber);
      setIsExporting(false);
      if (success) {
        triggerToast('PDF downloaded successfully!');
      } else {
        triggerToast('PDF generation failed. Try another format.');
      }
    }, 500);
  };

  return (
    <div className={`min-h-screen flex transition-colors duration-300 ${
      darkMode ? 'bg-slate-950 text-slate-100' : 'bg-[#F8FAFC] text-slate-800'
    }`}>
      
      {/* Toast Alert */}
      {saveToast && (
        <div id="toast-feedback" className="fixed bottom-6 right-6 z-50 bg-slate-900 border border-slate-800 text-white text-xs font-semibold px-4 py-3 rounded-xl shadow-2xl flex items-center gap-2 animate-slideIn">
          <CheckCircle size={14} className="text-emerald-500" />
          <span>{saveToast}</span>
        </div>
      )}

      {/* Persistent Left Sidebar - Desktop Precision */}
      <aside className={`hidden lg:flex w-64 border-r flex-col justify-between shrink-0 h-screen sticky top-0 p-6 no-print transition-colors ${
        darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200/80'
      }`}>
        <div className="space-y-8">
          {/* Logo Identity */}
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-black text-sm tracking-tighter bg-gradient-to-tr from-indigo-500 to-indigo-700 shadow-md shadow-indigo-100 dark:shadow-none">
              IP
            </div>
            <div>
              <h1 className="font-black text-sm tracking-tight text-slate-900 dark:text-white leading-none">
                Invoice Pro
              </h1>
              <span className="text-[10px] text-indigo-600 dark:text-indigo-400 font-bold block mt-1">Vibrant Suite active</span>
            </div>
          </div>

          {/* Quick Navigation Items */}
          <nav className="space-y-1.5">
            <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-2.5 px-3">Main Directory</p>
            
            <button
              id="sidebar-nav-dashboard"
              type="button"
              onClick={() => setCurrentView('dashboard')}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                currentView === 'dashboard'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-100 dark:shadow-none'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <Layout size={15} />
              <span>All Invoices</span>
              <span className={`ml-auto text-[10px] px-2 py-0.5 rounded-full font-black ${
                currentView === 'dashboard' ? 'bg-white/25 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-350'
              }`}>
                {invoices.length}
              </span>
            </button>

            <button
              id="sidebar-nav-create-draft"
              type="button"
              onClick={handleCreateNewInvoice}
              className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold text-slate-500 dark:text-slate-400 hover:text-slate-950 dark:hover:text-slate-250 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all cursor-pointer"
            >
              <Plus size={15} className="text-indigo-600 dark:text-indigo-400" />
              <span>Create Invoice</span>
            </button>

            {activeInvoice && (
              <button
                id="sidebar-nav-editor"
                type="button"
                onClick={() => setCurrentView('editor')}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  currentView === 'editor'
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-100 dark:shadow-none'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 animate-pulse'
                }`}
              >
                <Edit3 size={15} />
                <span>Active Workspace</span>
                <span className="ml-auto text-[8px] bg-amber-500 text-white px-1.5 py-0.5 rounded font-black uppercase tracking-wider">
                  Drafting
                </span>
              </button>
            )}
          </nav>
        </div>

        {/* Pro Plan Card block */}
        <div className="bg-gradient-to-tr from-indigo-500/10 to-indigo-600/10 dark:from-indigo-950/30 dark:to-indigo-900/10 border border-indigo-100/60 dark:border-indigo-905/30 p-4 rounded-2xl space-y-2">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
            <span className="text-[10px] uppercase font-black text-indigo-700 dark:text-indigo-300 tracking-wider">Enterprise Pro active</span>
          </div>
          <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-normal font-medium">
            Standard offline local store active. Vector printing engine & template controls fully loaded.
          </p>
          <div className="pt-1.5 border-t border-slate-200/50 dark:border-slate-800 flex justify-between items-center text-[9px] font-bold text-slate-400">
            <span>Ledger status</span>
            <span className="text-slate-700 dark:text-slate-350">{invoices.length} invoices saved</span>
          </div>
        </div>
      </aside>

      {/* Main Workspace Frame */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        
        {/* Top Navigation Frame */}
        <header className={`sticky top-0 z-40 border-b no-print transition-colors ${
          darkMode ? 'bg-slate-950/80 border-slate-800 backdrop-blur-md' : 'bg-white/80 border-slate-100 backdrop-blur-md'
        }`}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
            
            {/* Logo identity */}
            <div className="flex items-center gap-3">
              {currentView === 'editor' ? (
                <button
                  id="btn-nav-back"
                  type="button"
                  onClick={() => setCurrentView('dashboard')}
                  className={`p-2 rounded-xl transition-all border flex items-center gap-1.5 text-xs font-extrabold cursor-pointer ${
                    darkMode ? 'bg-slate-900 hover:bg-slate-800 border-slate-800 text-slate-200' : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-700'
                  }`}
                >
                  <ArrowLeft size={14} />
                  <span>Back to Dashboard</span>
                </button>
              ) : (
                <div className="flex items-center gap-2 lg:hidden">
                  <div className="w-8 h-8 rounded-lg bg-indigo-650 flex items-center justify-center text-white font-black text-sm tracking-tighter bg-gradient-to-tr from-indigo-500 to-indigo-700">
                    IP
                  </div>
                  <div>
                    <h1 className="font-black text-sm tracking-tight text-slate-900 dark:text-white leading-none">
                      Invoice Pro
                    </h1>
                  </div>
                </div>
              )}
            </div>

            {/* Action Center */}
            <div className="flex items-center gap-2">
              
              {/* Quick Template Switcher - Editable View Only */}
              {currentView === 'editor' && activeInvoice && (
                <div className="hidden md:flex items-center gap-1.5 bg-slate-100 dark:bg-slate-900/50 p-1.5 rounded-xl border border-slate-200/45 dark:border-slate-800">
                  <Layout size={12} className="text-slate-400 ml-1.5" />
                  <span className="text-[10px] uppercase font-bold text-slate-500 mr-1.5">Template:</span>
                  {(['modern', 'corporate', 'minimal', 'creative'] as TemplateType[]).map((tmpl) => (
                    <button
                      id={`btn-tmpl-toggle-${tmpl}`}
                      key={tmpl}
                      type="button"
                      onClick={() => setTemplate(tmpl)}
                      className={`px-2.5 py-1 text-[10px] font-black uppercase tracking-wider rounded-lg transition-all cursor-pointer ${
                        template === tmpl
                          ? 'bg-indigo-650 text-white shadow-xs'
                          : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                      }`}
                    >
                      {tmpl}
                    </button>
                  ))}
                </div>
              )}

              {/* Print & PDF Exports - Editable View Only */}
              {currentView === 'editor' && activeInvoice && (
                <div className="flex items-center gap-1">
                  <button
                    id="btn-print-invoice"
                    type="button"
                    title="Print this invoice record"
                    onClick={triggerInvoicePrint}
                    className={`p-2 rounded-xl transition-all border flex items-center justify-center cursor-pointer ${
                      darkMode ? 'bg-slate-900 hover:bg-slate-800 border-slate-800 text-slate-200' : 'bg-white hover:bg-slate-50 border-slate-205 text-slate-700'
                    }`}
                  >
                    <Printer size={15} />
                  </button>
                  <button
                    id="btn-active-save-manual"
                    type="button"
                    title="Force save modifications"
                    onClick={handleManualSave}
                    className={`p-2 rounded-xl transition-all border flex items-center justify-center cursor-pointer ${
                      darkMode ? 'bg-slate-900 hover:bg-slate-800 border-slate-800 text-slate-200' : 'bg-white hover:bg-slate-50 border-slate-205 text-slate-700'
                    }`}
                  >
                    <Save size={15} />
                  </button>
                  <button
                    id="btn-export-pdf"
                    type="button"
                    onClick={handleExportPDF}
                    disabled={isExporting}
                    className={`px-3 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition-all shadow-sm cursor-pointer ${
                      isExporting 
                        ? 'bg-slate-200 text-slate-500 border border-slate-100 cursor-not-allowed' 
                        : 'bg-indigo-600 hover:bg-indigo-700 text-white hover:scale-[1.01]'
                    }`}
                  >
                    <Download size={14} />
                    <span>{isExporting ? 'Building...' : 'Export'}</span>
                  </button>
                </div>
              )}

              {/* Dark & Light Theme Switcher */}
              <button
                id="btn-dark-light-toggle"
                type="button"
                onClick={() => setDarkMode(!darkMode)}
                className={`p-2.5 rounded-xl border transition-all cursor-pointer ${
                  darkMode ? 'bg-slate-900 hover:bg-slate-800 border-slate-800 text-amber-400' : 'bg-white hover:bg-slate-100 border-slate-200 text-slate-650'
                }`}
                title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
              >
                {darkMode ? <Sun size={15} /> : <Moon size={15} />}
              </button>
            </div>
          </div>
        </header>

        {/* Main Scaffold container */}
        <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1">
          {currentView === 'dashboard' ? (
            <Dashboard
              invoices={invoices}
              onCreateNew={handleCreateNewInvoice}
              onEditInvoice={handleEditInvoice}
              onDuplicateInvoice={handleDuplicateInvoice}
              onDeleteInvoice={handleDeleteInvoice}
            />
          ) : (
            activeInvoice && (
              <div className="space-y-6">
                {/* Responsive Template Switcher - Mobile drawer type element */}
                <div className="block md:hidden bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-150 dark:border-slate-800 shadow-xs">
                  <span className="text-[10px] uppercase font-black text-slate-400 block mb-2">Selected template:</span>
                  <div className="grid grid-cols-4 gap-2">
                    {(['modern', 'corporate', 'minimal', 'creative'] as TemplateType[]).map((tmpl) => (
                      <button
                        id={`btn-tmpl-toggle-mob-${tmpl}`}
                        key={tmpl}
                        type="button"
                        onClick={() => setTemplate(tmpl)}
                        className={`py-2 text-[10px] font-black uppercase rounded-lg transition-all border text-center cursor-pointer ${
                          template === tmpl
                            ? 'bg-indigo-650 p-2 border-indigo-600 text-white'
                            : 'bg-slate-50 dark:bg-slate-950 text-slate-500 border-slate-151 dark:border-slate-800'
                        }`}
                      >
                        {tmpl}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Grid split: Editor Left, Live Preview Right */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                  
                  {/* Left side editor */}
                  <div className="lg:col-span-5 xl:col-span-5 space-y-6">
                    <InvoiceForm
                      invoice={activeInvoice}
                      onChange={handleFormChange}
                    />
                  </div>

                  {/* Right side live rendering */}
                  <div className="lg:col-span-7 xl:col-span-7 space-y-4">
                    <div className="flex justify-between items-center bg-transparent px-1">
                      <div>
                        <h2 className="text-xs font-black uppercase text-slate-400 tracking-wider">
                          Real-time Invoice Canvas Preview
                        </h2>
                        <p className="text-[10px] text-slate-450 dark:text-slate-400 font-normal mt-0.5">
                          Changes are saved instantly. Capture results are optimized for PDF sheets.
                        </p>
                      </div>
                    </div>

                    {/* Isolated capture module component */}
                    <div className="overflow-visible bg-white/20 dark:bg-slate-900/10 p-1.5 rounded-2xl border border-slate-200/50 dark:border-slate-800/40 shadow-xs">
                      <div id="invoice-printable-area">
                        <InvoicePreview
                          invoice={activeInvoice}
                          template={template}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )
          )}
        </main>

        {/* Corporate Footnote */}
        <footer className="py-8 mt-12 text-center text-[10px] text-slate-400 border-t border-slate-100 dark:border-slate-800/60 no-print transition-colors">
          <p>© 2026 Invoice Pro Terminal. All legal rights retained directly.</p>
          <p className="mt-1">Designed with desktop-precision & dynamic sandboxed local schemas.</p>
        </footer>
      </div>
    </div>
  );
}
