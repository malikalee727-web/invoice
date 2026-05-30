# Invoice Generator Pro

Invoice Generator Pro is a modern, responsive, and commercial-grade invoice designer built from scratch using React, TypeScript, and Tailwind CSS. It allows users to quickly draft elegant invoices, see visual modifications real-time under several beautiful designer templates, persist records locally via standard client-side state engines, duplicate entries with a single click, and export outcomes to professional vector PDFs.

---

## 🚀 Features

1. **Dashboard Overview**: Access structured stats (accumulated sales, outstanding sent totals, unpaid items tracking) with full-text search, filters, and dynamic sorting models.
2. **Four Professional Templates**:
   - **Modern**: Refined slate panels, round badges, clear text blocks.
   - **Corporate**: Structured grid segments, classic deep navy palettes, crisp margins.
   - **Minimal**: Plain, spacing-balanced sans-serif/typewriter lines. Perfect high-contrast canvas.
   - **Creative**: Color-fusing radial backgrounds, purple/pink highlights, sleek geometric segments.
3. **Responsive Creation Sheet**: Accordion form containing collapsible business profile blocks, client addresses, logo file drag-and-drop triggers, and currency setups.
4. **Interactive Ledger**: Add/remove lines, enter specific percentages for sales-tax or user discounts, and watch rows and totals compute automatically.
5. **PDF Compiler**: Generate high-density vector PDFs locally (via jsPDF & html2canvas) with original layouts, company symbols, and automated page breaks intact.
6. **Unified Browser Printing**: Implemented smart `@media print` queries so hitting the system "Print" button isolates and aligns the invoice for printing, hiding sidebars, forms, and background utilities.

---

## 🛠️ Technology Stack

- **Framework**: React 19 + TypeScript
- **Bundler**: Vite
- **Styling**: Tailwind CSS v4 (with native Google Fonts pairings)
- **PDF Export**: `jsPDF` + `html2canvas`
- **Iconographies**: `lucide-react`

---

## 📦 Installation & Setup

Ensure you have **Node.js** installed on your operating machine.

1. **Clone or unzip the codebase** to your local workspace.
2. **Install all required dependencies**:
   ```bash
   npm install
   ```
3. **Execute the local development dev server**:
   ```bash
   npm run dev
   ```
4. **Access the application** by visiting `http://localhost:3000` in your browser.

---

## 💾 Local Persistence & Mock Data

- **Automatic Preload**: On initial launch, the application populates your local storage database with high-quality pre-designed invoices (creative branding service invoice & corporate consult invoice) to provide instant visual templates.
- **Persistent Storage**: All changes, new creations, duplicates, and deletions write back to the browser's `localStorage` instantly. Your database remains persistent between sessions and screen reloads.
