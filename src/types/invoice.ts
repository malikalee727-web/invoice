/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface BusinessInfo {
  companyName: string;
  logo: string; // Base64 data URL or empty
  address: string;
  phone: string;
  email: string;
  website: string;
  taxId: string;
}

export interface ClientInfo {
  name: string;
  companyName: string;
  address: string;
  email: string;
  phone: string;
}

export interface LineItem {
  id: string;
  name: string;
  description: string;
  quantity: number;
  unitPrice: number;
  taxPercent: number;      // e.g., 10 for 10%
  discountPercent: number; // e.g., 5 for 5%
}

export type TemplateType = 'modern' | 'corporate' | 'minimal' | 'creative';

export interface Currency {
  code: string;
  symbol: string;
  name: string;
}

export const CURRENCIES: Currency[] = [
  { code: 'USD', symbol: '$', name: 'US Dollar' },
  { code: 'EUR', symbol: '€', name: 'Euro' },
  { code: 'GBP', symbol: '£', name: 'British Pound' },
  { code: 'JPY', symbol: '¥', name: 'Japanese Yen' },
  { code: 'CAD', symbol: 'CA$', name: 'Canadian Dollar' },
  { code: 'AUD', symbol: 'A$', name: 'Australian Dollar' },
  { code: 'IN_RUPEE', symbol: '₹', name: 'Indian Rupee' }, // Use code INR or IN_RUPEE
  { code: 'INR', symbol: '₹', name: 'Indian Rupee' },
  { code: 'CHF', symbol: 'CHF', name: 'Swiss Franc' },
  { code: 'SGD', symbol: 'S$', name: 'Singapore Dollar' },
  { code: 'AED', symbol: 'AED', name: 'UAE Dirham' },
];

export interface Invoice {
  id: string;
  invoiceNumber: string;
  invoiceDate: string;
  dueDate: string;
  currency: string; // Currency code matching Currency.code
  paymentTerms: string;
  businessInfo: BusinessInfo;
  clientInfo: ClientInfo;
  items: LineItem[];
  notes: string;
  terms: string;
  status: 'Draft' | 'Sent' | 'Paid';
  createdAt: string;
  updatedAt: string;
}
