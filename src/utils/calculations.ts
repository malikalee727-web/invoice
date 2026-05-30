/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Invoice, LineItem } from '../types/invoice';

export interface CalculatedItem {
  id: string;
  baseTotal: number;
  discountAmount: number;
  taxableAmount: number;
  taxAmount: number;
  lineTotal: number;
}

export interface CalculatedInvoice {
  subtotal: number;
  discountTotal: number;
  taxTotal: number;
  grandTotal: number;
  items: CalculatedItem[];
}

export function calculateInvoice(invoice: Invoice): CalculatedInvoice {
  let subtotal = 0;
  let discountTotal = 0;
  let taxTotal = 0;
  const items: CalculatedItem[] = [];

  invoice.items.forEach((item) => {
    const baseTotal = item.quantity * item.unitPrice;
    const discountAmount = baseTotal * ((item.discountPercent || 0) / 100);
    const taxableAmount = baseTotal - discountAmount;
    const taxAmount = taxableAmount * ((item.taxPercent || 0) / 100);
    const lineTotal = taxableAmount + taxAmount;

    subtotal += baseTotal;
    discountTotal += discountAmount;
    taxTotal += taxAmount;

    items.push({
      id: item.id,
      baseTotal,
      discountAmount,
      taxableAmount,
      taxAmount,
      lineTotal,
    });
  });

  const grandTotal = subtotal - discountTotal + taxTotal;

  return {
    subtotal: Math.max(0, subtotal),
    discountTotal: Math.max(0, discountTotal),
    taxTotal: Math.max(0, taxTotal),
    grandTotal: Math.max(0, grandTotal),
    items,
  };
}

export function formatCurrencyValue(value: number, currencyCode: string): string {
  try {
    // Standard formatters
    const lookup: Record<string, { locale: string; currency: string }> = {
      USD: { locale: 'en-US', currency: 'USD' },
      EUR: { locale: 'de-DE', currency: 'EUR' },
      GBP: { locale: 'en-GB', currency: 'GBP' },
      JPY: { locale: 'ja-JP', currency: 'JPY' },
      CAD: { locale: 'en-CA', currency: 'CAD' },
      AUD: { locale: 'en-AU', currency: 'AUD' },
      INR: { locale: 'en-IN', currency: 'INR' },
      IN_RUPEE: { locale: 'en-IN', currency: 'INR' },
      CHF: { locale: 'de-CH', currency: 'CHF' },
      SGD: { locale: 'en-SG', currency: 'SGD' },
      AED: { locale: 'ar-AE', currency: 'AED' },
    };

    const config = lookup[currencyCode] || { locale: 'en-US', currency: currencyCode };
    return new Intl.NumberFormat(config.locale, {
      style: 'currency',
      currency: config.currency,
      minimumFractionDigits: 2,
    }).format(value);
  } catch (error) {
    // Fallback if local/currency parameters are not recognized
    return `${currencyCode} ${value.toFixed(2)}`;
  }
}
