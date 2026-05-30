/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

/**
 * Generates a professional multi-page PDF from a DOM element using html2canvas and jsPDF.
 * Configures optimal resolution limits, scales the output to standard A4, and manages logo quality.
 * 
 * @param elementId The DOM element ID containing the invoice preview
 * @param invoiceNumber Used for the final PDF file name
 */
export async function exportInvoiceToPdf(elementId: string, invoiceNumber: string): Promise<boolean> {
  const element = document.getElementById(elementId);
  if (!element) {
    console.error(`Render target for ID [${elementId}] not found.`);
    return false;
  }

  try {
    // Hide buttons or icons during export (class-based filtering)
    const exportUtilityClasses = element.querySelectorAll('.pdf-exclude');
    exportUtilityClasses.forEach((el) => {
      (el as HTMLElement).style.display = 'none';
    });

    // Create a high-density canvas screenshot
    const canvas = await html2canvas(element, {
      scale: 2.2, // Increase DPI for high-quality, crisp vector text rendering
      useCORS: true,
      logging: false,
      allowTaint: true,
      backgroundColor: '#ffffff',
    });

    // Restore excluded nodes
    exportUtilityClasses.forEach((el) => {
      (el as HTMLElement).style.display = '';
    });

    const imgData = canvas.toDataURL('image/png', 1.0);
    
    // Configure standard A4 dimensions
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
      compress: true,
    });

    const a4Width = 210; // A4 width in mm
    const a4Height = 297; // A4 height in mm
    const pageHeightLimit = a4Height; // page limit
    const imgWidth = a4Width;
    const imgHeight = (canvas.height * a4Width) / canvas.width;

    let heightLeft = imgHeight;
    let position = 0;

    // Render the initial page
    pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight, undefined, 'FAST');
    heightLeft -= pageHeightLimit;

    // Process additional pages dynamically (multi-page clipping layout)
    while (heightLeft > 0) {
      position = heightLeft - imgHeight; // Offset placement upwards
      pdf.addPage();
      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight, undefined, 'FAST');
      heightLeft -= pageHeightLimit;
    }

    const cleanNumber = invoiceNumber.replace(/[^a-zA-Z0-9-_]/g, '');
    pdf.save(`Invoice-${cleanNumber}.pdf`);
    return true;
  } catch (error) {
    console.error('PDF export process failed:', error);
    return false;
  }
}

/**
 * Triggers a native system print action focused solely on the invoice target.
 * Utilizes temporary print isolation styles or browser routines.
 */
export function triggerInvoicePrint(): void {
  window.print();
}
