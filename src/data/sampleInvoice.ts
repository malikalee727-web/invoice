/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Invoice } from '../types/invoice';

export const SAMPLE_INVOICES: Invoice[] = [
  {
    id: 'sample-1',
    invoiceNumber: 'INV-2026-001',
    invoiceDate: '2026-05-15',
    dueDate: '2026-06-15',
    currency: 'USD',
    paymentTerms: 'Net 30',
    businessInfo: {
      companyName: 'PixelCraft Studio Inc.',
      logo: '', // empty to let template render nice letters or let them upload
      address: '100 Creative Way, Suite 400\nSan Francisco, CA 94107',
      phone: '+1 (555) 234-5678',
      email: 'billing@pixelcraft.studio',
      website: 'www.pixelcraft.studio',
      taxId: 'US-987654321',
    },
    clientInfo: {
      name: 'Sarah Jenkins',
      companyName: 'Apex Retail Brands Ltd',
      address: '750 Broadway St\nNew York, NY 10003',
      email: 'sjenkins@apexretail.com',
      phone: '+1 (212) 555-8910',
    },
    items: [
      {
        id: 'item-1',
        name: 'Brand Identity Strategy',
        description: 'Comprehensive brand research, style guides, and master logo suites with detailed color specifications.',
        quantity: 1,
        unitPrice: 3500.00,
        taxPercent: 8.5,
        discountPercent: 10, // 10% discount
      },
      {
        id: 'item-2',
        name: 'Responsive UI Design Package',
        description: 'High-fidelity dashboard layouts, mobile prototypes, and design system integration on Figma (12 custom screens).',
        quantity: 1,
        unitPrice: 4200.00,
        taxPercent: 8.5,
        discountPercent: 0,
      },
      {
        id: 'item-3',
        name: 'Design System Documentation',
        description: 'Writing custom markdown specs, tokens mapping, and component state specifications.',
        quantity: 15,
        unitPrice: 85.00,
        taxPercent: 0,
        discountPercent: 0,
      }
    ],
    notes: 'Thank you for choosing PixelCraft! We look forward to partnering with apex retail for future iterations. Please let us know if any terms need discussion.',
    terms: 'Please settle this invoice via bank transfer or credit card using safe payment portal guidelines. Late payments are subject to a 1.5% compilation fee per month.',
    status: 'Paid',
    createdAt: '2026-05-15T12:00:00Z',
    updatedAt: '2026-05-15T14:30:00Z',
  },
  {
    id: 'sample-2',
    invoiceNumber: 'INV-2026-002',
    invoiceDate: '2026-05-28',
    dueDate: '2026-06-11',
    currency: 'EUR',
    paymentTerms: 'Net 14',
    businessInfo: {
      companyName: 'SysCore Consulting Europe',
      logo: '',
      address: 'Kaiserstraße 44\n60311 Frankfurt am Main, Germany',
      phone: '+49 69 1234 5678',
      email: 'finance@syscore.de',
      website: 'www.syscore.consulting',
      taxId: 'DE298374923',
    },
    clientInfo: {
      name: 'Dr. Marcus Hoffmann',
      companyName: 'Euro Logistics AG',
      address: 'Logistikpark Alser 12\n80331 Munich, Germany',
      email: 'm.hoffmann@eurologistics.de',
      phone: '+49 89 9876 543',
    },
    items: [
      {
        id: 'item-4',
        name: 'Cloud Migrations & Architecture Sprints',
        description: 'Migrating legacy logistics system to distributed clusters on cloud nodes. Architectural design.',
        quantity: 40,
        unitPrice: 150.00,
        taxPercent: 19.0, // German VAT
        discountPercent: 5,
      },
      {
        id: 'item-5',
        name: 'Database Cluster Optimization',
        description: 'Performance tuning, vacuum schedules, query caching integration, and indexing refactors.',
        quantity: 12,
        unitPrice: 180.00,
        taxPercent: 19.0,
        discountPercent: 0,
      }
    ],
    notes: 'Please quote invoice number on all banking transmittals.',
    terms: 'Payments must be transferred to DB Frankfurt IBAN DE89 5012 3456 7891 22. Deductions for early payment are not applicable.',
    status: 'Sent',
    createdAt: '2026-05-28T09:12:00Z',
    updatedAt: '2026-05-28T09:12:00Z',
  }
];

export function getNewInvoiceSkeleton(): Invoice {
  const today = new Date().toISOString().split('T')[0];
  const due = new Date();
  due.setDate(due.getDate() + 30);
  const dueDateStr = due.toISOString().split('T')[0];

  return {
    id: `inv-${Date.now()}`,
    invoiceNumber: `INV-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
    invoiceDate: today,
    dueDate: dueDateStr,
    currency: 'USD',
    paymentTerms: 'Net 30',
    businessInfo: {
      companyName: '',
      logo: '',
      address: '',
      phone: '',
      email: '',
      website: '',
      taxId: '',
    },
    clientInfo: {
      name: '',
      companyName: '',
      address: '',
      email: '',
      phone: '',
    },
    items: [
      {
        id: `item-${Date.now()}-1`,
        name: 'Design Service',
        description: 'Consultancy and design creation.',
        quantity: 1,
        unitPrice: 100.00,
        taxPercent: 0,
        discountPercent: 0,
      }
    ],
    notes: 'Thank you for your business!',
    terms: 'Payment is due within 30 days of invoice date.',
    status: 'Draft',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}
