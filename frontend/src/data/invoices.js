export const blankInvoice = {
  from: { name: "", email: "", phone: "", address: "", city: "", pincode: "" },
  billedTo: {
    name: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    pincode: "",
  },
  number: "",
  invoiceDate: "",
  dueDate: "",
  status: "",
  items: [{ description: "", unitPrice: "", quantity: "", tax: "" }],
};

/**
 * Scans a list of invoice records to discover the highest invoice sequence number for a given year.
 * Checks ID and number patterns matching formats like "INV-2026-001", "INV-001", or raw digits.
 *
 * @param {Array<Object>} [invoices=[]] - List of invoice records to scan
 * @param {string|number} [targetYear] - The calendar year to filter for (defaults to current year)
 * @returns {number} The maximum numeric sequence found among the invoices
 */
export function getMaxInvoiceSequence(invoices = [], targetYear) {
  const year = targetYear
    ? String(targetYear)
    : String(new Date().getFullYear());
  let maxFromInvoices = 0;

  if (Array.isArray(invoices)) {
    invoices.forEach((inv) => {
      const candidates = [inv?.number, inv?.id]
        .filter(Boolean)
        .map((s) => String(s).trim().toUpperCase());

      for (const str of candidates) {
        // Matches standard format: INV-2026-001, INV-2026-1
        const matchYear = str.match(new RegExp(`^INV-${year}-(\\d+)$`));
        if (matchYear) {
          const num = parseInt(matchYear[1], 10);
          if (!isNaN(num) && num > maxFromInvoices) maxFromInvoices = num;
          continue;
        }

        // Matches short prefix format: INV-001, INV-1
        const matchShort = str.match(/^INV-(\\d+)$/);
        if (matchShort) {
          const num = parseInt(matchShort[1], 10);
          if (!isNaN(num) && num > maxFromInvoices) maxFromInvoices = num;
          continue;
        }

        // Matches trailing digits
        const matchEnd = str.match(/(\\d+)$/);
        if (matchEnd) {
          const num = parseInt(matchEnd[1], 10);
          if (!isNaN(num) && num > maxFromInvoices) maxFromInvoices = num;
        }
      }
    });

    if (invoices.length > 0 && maxFromInvoices < invoices.length) {
      maxFromInvoices = invoices.length;
    }
  }

  return maxFromInvoices;
}

/**
 * Calculates next available sequence number based directly on current invoices
 */
export function getNextInvoiceSequence(invoices = [], targetYear) {
  const year = targetYear
    ? String(targetYear)
    : String(new Date().getFullYear());
  const maxFromInvoices = getMaxInvoiceSequence(invoices, year);
  return maxFromInvoices + 1;
}

/**
 * Generates a formatted invoice number string for the next invoice (e.g. "INV-2026-001").
 */
export function generateNextInvoiceNumber(invoices = [], targetYear) {
  const year = targetYear
    ? String(targetYear)
    : String(new Date().getFullYear());
  const nextSeq = getNextInvoiceSequence(invoices, year);
  return `INV-${year}-${String(nextSeq).padStart(3, "0")}`;
}
