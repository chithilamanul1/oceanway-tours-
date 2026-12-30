'use client';

import React, { useState, useEffect } from 'react';
import {
  Printer,
  Download,
  Share2,
  Plus,
  Trash2,
  RotateCcw,
  Sparkles,
  CheckCircle2,
  Building2,
  User,
  Calendar,
  DollarSign,
  FileText,
  MapPin,
  Phone,
  Mail,
  Globe,
  ShieldCheck,
  Copy,
  Check
} from 'lucide-react';
import { contactInfo } from '@/data/siteContent';

interface InvoiceItem {
  id: string;
  description: string;
  paxOrQty: number;
  rate: number;
  amount: number;
}

interface BankDetails {
  accountName: string;
  bankName: string;
  accountNumber: string;
  swiftCode: string;
  branch: string;
  currency: string;
  additionalNotes: string;
}

const DEFAULT_BANK_DETAILS: BankDetails = {
  accountName: 'Chithila Manul (OceanWay Tours Authorized Operations)',
  bankName: 'Commercial Bank of Ceylon PLC',
  accountNumber: '8008123456',
  swiftCode: 'CCEYLKAX',
  branch: 'Negombo Branch, Sri Lanka',
  currency: 'USD ($)',
  additionalNotes: 'Please include the Invoice Reference Number as your wire transfer narration. Wire transfer processing fees (OUR) to be borne by remitter.',
};

const SAMPLE_ITEMS: InvoiceItem[] = [
  {
    id: '1',
    description: '10-Day Private Tour Package (Luxury A/C Van + Chauffeur Guide + Fuel & Tolls)',
    paxOrQty: 2,
    rate: 950,
    amount: 1900,
  },
  {
    id: '2',
    description: 'Boutique & 5-Star Hotel Accommodation (9 Nights / Half Board - Breakfast & Dinner)',
    paxOrQty: 2,
    rate: 1100,
    amount: 2200,
  },
  {
    id: '3',
    description: 'Airport Meet & Greet + Private Airport Transfers (CMB Katunayake Roundtrip)',
    paxOrQty: 1,
    rate: 120,
    amount: 120,
  },
  {
    id: '4',
    description: 'Yala National Park Private 4x4 Safari Jeep + Wildlife Department Entry Permits',
    paxOrQty: 2,
    rate: 110,
    amount: 220,
  },
];

export default function InvoiceGenerator() {
  // Document meta
  const [docType, setDocType] = useState<'INVOICE' | 'QUOTATION' | 'RECEIPT'>('INVOICE');
  const [invoiceNumber, setInvoiceNumber] = useState(`OWT-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`);
  const [invoiceDate, setInvoiceDate] = useState(new Date().toISOString().split('T')[0]);
  const [dueDate, setDueDate] = useState(
    new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  );
  const [paymentStatus, setPaymentStatus] = useState<'Pending Payment' | 'Deposit Paid' | 'Paid in Full' | 'Confirmed'>('Pending Payment');

  // Client Details
  const [guestName, setGuestName] = useState('Mr. & Mrs. David Harrison');
  const [guestEmail, setGuestEmail] = useState('david.harrison@gmail.com');
  const [guestPhone, setGuestPhone] = useState('+44 7700 900123');
  const [guestCountry, setGuestCountry] = useState('United Kingdom');
  const [paxCount, setPaxCount] = useState('2 Adults');

  // Trip Summary
  const [tourTitle, setTourTitle] = useState('10-Day Ceylon Wonders & Tropical Splendors Private Tour');
  const [travelDates, setTravelDates] = useState('15 Feb 2026 – 25 Feb 2026 (11 Days / 10 Nights)');
  const [destinations, setDestinations] = useState('Negombo → Sigiriya → Kandy → Nuwara Eliya → Yala → Mirissa → Galle');

  // Items & Calculations
  const [items, setItems] = useState<InvoiceItem[]>(SAMPLE_ITEMS);
  const [discount, setDiscount] = useState(150);
  const [taxRate, setTaxRate] = useState(0);
  const [amountPaid, setAmountPaid] = useState(0);

  // Bank wire details
  const [bankDetails, setBankDetails] = useState<BankDetails>(DEFAULT_BANK_DETAILS);
  const [copiedNotification, setCopiedNotification] = useState(false);

  // Load saved bank details from localStorage if available
  useEffect(() => {
    try {
      const saved = localStorage.getItem('owt_bank_details');
      if (saved) {
        setBankDetails(JSON.parse(saved));
      }
    } catch {
      // Ignore
    }
  }, []);

  const saveBankDetailsToLocal = (updated: BankDetails) => {
    setBankDetails(updated);
    try {
      localStorage.setItem('owt_bank_details', JSON.stringify(updated));
    } catch {
      // Ignore
    }
  };

  // Line item helpers
  const handleItemChange = (id: string, field: keyof InvoiceItem, value: any) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const updated = { ...item, [field]: value };
        if (field === 'paxOrQty' || field === 'rate') {
          updated.amount = Number(updated.paxOrQty || 0) * Number(updated.rate || 0);
        }
        return updated;
      })
    );
  };

  const addItem = () => {
    const newItem: InvoiceItem = {
      id: Date.now().toString(),
      description: 'Custom Tour Service / Excursion',
      paxOrQty: 1,
      rate: 100,
      amount: 100,
    };
    setItems((prev) => [...prev, newItem]);
  };

  const removeItem = (id: string) => {
    if (items.length <= 1) return;
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  const loadPreset = (desc: string, rate: number, qty: number = 1) => {
    const newItem: InvoiceItem = {
      id: Date.now().toString(),
      description: desc,
      paxOrQty: qty,
      rate: rate,
      amount: rate * qty,
    };
    setItems((prev) => [...prev, newItem]);
  };

  // Calculations
  const subtotal = items.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
  const discountedSubtotal = Math.max(0, subtotal - Number(discount || 0));
  const taxAmount = (discountedSubtotal * Number(taxRate || 0)) / 100;
  const totalAmount = discountedSubtotal + taxAmount;
  const balanceDue = Math.max(0, totalAmount - Number(amountPaid || 0));

  // Reset or sample data
  const handleReset = () => {
    setInvoiceNumber(`OWT-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`);
    setGuestName('');
    setGuestEmail('');
    setGuestPhone('');
    setGuestCountry('');
    setPaxCount('2 Adults');
    setTourTitle('Custom Bespoke Itinerary');
    setTravelDates('');
    setDestinations('');
    setItems([
      { id: '1', description: 'Tour Package Services', paxOrQty: 1, rate: 1000, amount: 1000 },
    ]);
    setDiscount(0);
    setAmountPaid(0);
  };

  const handlePrint = () => {
    window.print();
  };

  const copyWhatsAppSummary = () => {
    const text = `✈️ *OceanWay Tours (Pvt) Ltd — ${docType}*
📄 *Reference:* ${invoiceNumber}
👤 *Guest:* ${guestName || 'Valued Guest'} (${guestCountry || ''})
🗓️ *Travel Dates:* ${travelDates || 'On Request'}
🌴 *Tour:* ${tourTitle}

💰 *Total Amount:* $${totalAmount.toLocaleString()} USD
💳 *Balance Due:* $${balanceDue.toLocaleString()} USD
📌 *Status:* ${paymentStatus}

🏦 *Payment Bank Details:*
• Beneficiary: ${bankDetails.accountName}
• Bank: ${bankDetails.bankName}
• Account No: ${bankDetails.accountNumber}
• SWIFT / BIC: ${bankDetails.swiftCode}
• Branch: ${bankDetails.branch}
• Currency: ${bankDetails.currency}
• Reference: ${invoiceNumber} - ${guestName}

📞 Hotline / WhatsApp: ${contactInfo.phone}
🌐 www.oceanwaytours.com
📧 ${contactInfo.email} / ${contactInfo.secondaryEmail}`;

    navigator.clipboard.writeText(text);
    setCopiedNotification(true);
    setTimeout(() => setCopiedNotification(false), 3000);
  };

  return (
    <div className="w-full max-w-5xl mx-auto space-y-6 pb-20">
      {/* Top Action Bar - Hidden in Print */}
      <div className="no-print bg-white border border-line rounded-2xl p-4 sm:p-5 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-lg bg-brand/10 text-brand">
              <FileText className="w-5 h-5" />
            </span>
            <div>
              <h2 className="text-lg font-bold text-forest">Invoice &amp; Quote Generator</h2>
              <p className="text-xs text-charcoal/60">
                Create executive PDF invoices for guest payments into your USD account.
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={copyWhatsAppSummary}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 transition-all shadow-sm"
            title="Copy WhatsApp formatted summary with bank details"
          >
            {copiedNotification ? <Check className="w-4 h-4 text-emerald-600" /> : <Share2 className="w-4 h-4" />}
            {copiedNotification ? 'Copied WhatsApp Text!' : 'Share to WhatsApp'}
          </button>

          <button
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-charcoal/70 hover:bg-sand border border-line transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Clear
          </button>

          <button
            onClick={handlePrint}
            className="inline-flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-bold bg-brand hover:bg-brand/90 text-white transition-all shadow-md active:scale-95"
          >
            <Printer className="w-4 h-4" />
            Print / Save as PDF
          </button>
        </div>
      </div>

      {/* Invoice Document Card */}
      <div
        id="invoice-document"
        className="bg-white border border-line/80 rounded-2xl shadow-xl overflow-hidden print:border-none print:shadow-none print:p-0 print:m-0"
      >
        {/* Printable Area */}
        <div className="p-6 sm:p-10 md:p-12 space-y-8">
          {/* Header: Brand + Doc Title */}
          <div className="flex flex-col sm:flex-row items-start justify-between gap-6 pb-8 border-b border-line">
            <div className="space-y-3 max-w-sm">
              <div className="flex items-center gap-3">
                <img src="/logo.png" alt="OceanWay Tours" className="h-12 w-auto object-contain" />
              </div>
              <p className="text-xs font-bold uppercase tracking-wider text-brand">OceanWay Tours (Pvt) Ltd</p>
              <p className="text-xs text-charcoal/70 leading-relaxed">
                Registered Travel Agency &amp; Bespoke Tour Operator<br />
                {contactInfo.address}<br />
                Hotline: {contactInfo.phone}
              </p>
              <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-charcoal/80">
                <span className="flex items-center gap-1 font-medium text-brand">
                  <Mail className="w-3 h-3 text-brand" /> {contactInfo.email}
                </span>
                <span className="text-charcoal/40">|</span>
                <span className="text-charcoal/70">{contactInfo.secondaryEmail}</span>
              </div>
              <p className="text-xs text-charcoal/60 flex items-center gap-1">
                <Globe className="w-3 h-3 text-brand" /> www.oceanwaytours.com
              </p>
            </div>

            <div className="text-left sm:text-right space-y-3 sm:min-w-[240px]">
              <div className="no-print mb-2">
                <label className="text-[10px] uppercase font-bold text-charcoal/50 block mb-1">Document Type</label>
                <select
                  value={docType}
                  onChange={(e) => setDocType(e.target.value as any)}
                  className="bg-sand text-forest font-bold text-sm px-3 py-1.5 rounded-lg border border-line focus:ring-2 focus:ring-brand"
                >
                  <option value="INVOICE">BOOKING INVOICE</option>
                  <option value="QUOTATION">TOUR QUOTATION</option>
                  <option value="RECEIPT">OFFICIAL RECEIPT</option>
                </select>
              </div>

              <h1 className="text-2xl sm:text-3xl font-black text-forest tracking-tight uppercase">
                {docType === 'INVOICE' && 'Booking Invoice'}
                {docType === 'QUOTATION' && 'Tour Quotation'}
                {docType === 'RECEIPT' && 'Official Receipt'}
              </h1>

              <div className="space-y-1 text-xs sm:text-sm">
                <div className="flex justify-between sm:justify-end gap-3">
                  <span className="text-charcoal/60">Reference No:</span>
                  <input
                    type="text"
                    value={invoiceNumber}
                    onChange={(e) => setInvoiceNumber(e.target.value)}
                    className="font-mono font-bold text-ink text-right bg-transparent border-b border-dashed border-line focus:border-brand focus:outline-none"
                  />
                </div>
                <div className="flex justify-between sm:justify-end gap-3">
                  <span className="text-charcoal/60">Issue Date:</span>
                  <input
                    type="date"
                    value={invoiceDate}
                    onChange={(e) => setInvoiceDate(e.target.value)}
                    className="font-medium text-ink text-right bg-transparent border-b border-dashed border-line focus:border-brand focus:outline-none"
                  />
                </div>
                <div className="flex justify-between sm:justify-end gap-3">
                  <span className="text-charcoal/60">Payment Due:</span>
                  <input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="font-medium text-ink text-right bg-transparent border-b border-dashed border-line focus:border-brand focus:outline-none"
                  />
                </div>
                <div className="flex justify-between sm:justify-end items-center gap-3 pt-1">
                  <span className="text-charcoal/60">Status:</span>
                  <select
                    value={paymentStatus}
                    onChange={(e) => setPaymentStatus(e.target.value as any)}
                    className={`text-xs font-bold px-2.5 py-1 rounded-full uppercase tracking-wider border ${
                      paymentStatus === 'Paid in Full'
                        ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                        : paymentStatus === 'Deposit Paid'
                        ? 'bg-blue-100 text-blue-800 border-blue-300'
                        : paymentStatus === 'Confirmed'
                        ? 'bg-purple-100 text-purple-800 border-purple-300'
                        : 'bg-amber-100 text-amber-800 border-amber-300'
                    }`}
                  >
                    <option value="Pending Payment">Pending Payment</option>
                    <option value="Deposit Paid">Deposit Paid</option>
                    <option value="Paid in Full">Paid in Full</option>
                    <option value="Confirmed">Confirmed</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Billed To & Tour Itinerary Overview */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-[#f8fafd] rounded-2xl p-5 sm:p-6 border border-blue-50">
            {/* Bill To */}
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand">
                <User className="w-3.5 h-3.5" /> Billed To (Guest Details)
              </div>
              <input
                type="text"
                placeholder="Guest Full Name (e.g. Mr. David Harrison)"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                className="w-full text-base font-bold text-forest bg-white px-3 py-1.5 rounded-lg border border-line focus:ring-1 focus:ring-brand"
              />
              <div className="grid grid-cols-2 gap-2 text-xs">
                <input
                  type="text"
                  placeholder="Country / Nationality"
                  value={guestCountry}
                  onChange={(e) => setGuestCountry(e.target.value)}
                  className="bg-white px-2.5 py-1.5 rounded-lg border border-line"
                />
                <input
                  type="text"
                  placeholder="Group Size (e.g. 2 Adults)"
                  value={paxCount}
                  onChange={(e) => setPaxCount(e.target.value)}
                  className="bg-white px-2.5 py-1.5 rounded-lg border border-line"
                />
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <input
                  type="email"
                  placeholder="Guest Email"
                  value={guestEmail}
                  onChange={(e) => setGuestEmail(e.target.value)}
                  className="bg-white px-2.5 py-1.5 rounded-lg border border-line"
                />
                <input
                  type="text"
                  placeholder="Phone / WhatsApp"
                  value={guestPhone}
                  onChange={(e) => setGuestPhone(e.target.value)}
                  className="bg-white px-2.5 py-1.5 rounded-lg border border-line"
                />
              </div>
            </div>

            {/* Tour Meta */}
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand">
                <Calendar className="w-3.5 h-3.5" /> Tour &amp; Itinerary Details
              </div>
              <input
                type="text"
                placeholder="Tour Title / Package Name"
                value={tourTitle}
                onChange={(e) => setTourTitle(e.target.value)}
                className="w-full text-base font-bold text-forest bg-white px-3 py-1.5 rounded-lg border border-line focus:ring-1 focus:ring-brand"
              />
              <input
                type="text"
                placeholder="Travel Dates (e.g. 15 Feb 2026 – 25 Feb 2026)"
                value={travelDates}
                onChange={(e) => setTravelDates(e.target.value)}
                className="w-full text-xs bg-white px-2.5 py-1.5 rounded-lg border border-line"
              />
              <input
                type="text"
                placeholder="Route / Destinations Covered"
                value={destinations}
                onChange={(e) => setDestinations(e.target.value)}
                className="w-full text-xs bg-white px-2.5 py-1.5 rounded-lg border border-line"
              />
            </div>
          </div>

          {/* Quick-add item chips (No-Print) */}
          <div className="no-print space-y-1.5">
            <p className="text-[11px] font-semibold text-charcoal/60 uppercase tracking-wide">
              ⚡ Quick Insert Presets:
            </p>
            <div className="flex flex-wrap gap-1.5">
              {[
                { label: '+ Private Tour (Hotels & Van)', rate: 1800, qty: 1 },
                { label: '+ Luxury Hotel Package', rate: 1200, qty: 1 },
                { label: '+ Chauffeur Guide & Fuel', rate: 650, qty: 1 },
                { label: '+ Yala Safari Jeep & Tickets', rate: 110, qty: 2 },
                { label: '+ Roundtrip Airport Transfers', rate: 120, qty: 1 },
                { label: '+ Train Tickets (Ella / Kandy)', rate: 35, qty: 2 },
                { label: '+ Advance Booking Deposit (50%)', rate: 1000, qty: 1 },
              ].map((p, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => loadPreset(p.label.replace('+ ', ''), p.rate, p.qty)}
                  className="text-[11px] bg-sand hover:bg-brand/10 hover:text-brand text-charcoal px-2.5 py-1 rounded-full border border-line transition-colors"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* Itemized Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b-2 border-forest text-forest text-xs font-bold uppercase tracking-wider">
                  <th className="py-3 px-2 w-8">#</th>
                  <th className="py-3 px-3">Description &amp; Services</th>
                  <th className="py-3 px-3 w-20 text-center">Pax / Qty</th>
                  <th className="py-3 px-3 w-28 text-right">Rate (USD)</th>
                  <th className="py-3 px-3 w-28 text-right">Amount</th>
                  <th className="py-3 px-2 w-10 no-print"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line text-xs sm:text-sm">
                {items.map((item, index) => (
                  <tr key={item.id} className="hover:bg-sand/30 transition-colors">
                    <td className="py-3 px-2 font-mono text-charcoal/50 text-center">{index + 1}</td>
                    <td className="py-2.5 px-3">
                      <input
                        type="text"
                        value={item.description}
                        onChange={(e) => handleItemChange(item.id, 'description', e.target.value)}
                        className="w-full font-medium text-ink bg-transparent border-b border-transparent hover:border-line focus:border-brand focus:outline-none py-1"
                        placeholder="Description of tour service or hotel"
                      />
                    </td>
                    <td className="py-2.5 px-3 text-center">
                      <input
                        type="number"
                        min="1"
                        value={item.paxOrQty}
                        onChange={(e) => handleItemChange(item.id, 'paxOrQty', Number(e.target.value))}
                        className="w-16 text-center font-semibold text-ink bg-transparent border-b border-transparent hover:border-line focus:border-brand focus:outline-none py-1"
                      />
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <div className="flex items-center justify-end">
                        <span className="text-charcoal/40 mr-1">$</span>
                        <input
                          type="number"
                          step="0.01"
                          value={item.rate}
                          onChange={(e) => handleItemChange(item.id, 'rate', Number(e.target.value))}
                          className="w-20 text-right font-semibold text-ink bg-transparent border-b border-transparent hover:border-line focus:border-brand focus:outline-none py-1"
                        />
                      </div>
                    </td>
                    <td className="py-2.5 px-3 text-right font-bold text-forest">
                      ${Number(item.amount || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </td>
                    <td className="py-2.5 px-2 text-center no-print">
                      <button
                        onClick={() => removeItem(item.id)}
                        className="p-1 text-charcoal/40 hover:text-red-600 rounded transition-colors"
                        title="Delete line item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="no-print pt-3">
              <button
                type="button"
                onClick={addItem}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-brand hover:text-brand/80 px-3 py-1.5 rounded-lg border border-brand/30 hover:bg-brand/5 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Item / Excursion
              </button>
            </div>
          </div>

          {/* Financial Calculation Summary */}
          <div className="flex flex-col sm:flex-row justify-between items-start gap-8 pt-4 border-t border-line">
            {/* Notes & Guarantees */}
            <div className="text-xs text-charcoal/70 space-y-2 max-w-sm">
              <p className="font-bold text-forest uppercase tracking-wider flex items-center gap-1">
                <ShieldCheck className="w-4 h-4 text-brand" /> Booking Terms &amp; Assurance:
              </p>
              <p>
                • 100% Tailor-made private transport with licensed chauffeur guide &amp; unlimited mileage.
              </p>
              <p>
                • Stays at verified boutique resorts as indicated in confirmed day-by-day itinerary.
              </p>
              <p>
                • 24/7 dedicated on-ground concierge support throughout your vacation.
              </p>
            </div>

            {/* Totals Box */}
            <div className="w-full sm:w-80 space-y-2 text-xs sm:text-sm">
              <div className="flex justify-between py-1 border-b border-line/60">
                <span className="text-charcoal/70">Subtotal:</span>
                <span className="font-semibold text-ink">
                  ${subtotal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              </div>

              <div className="flex justify-between items-center py-1 border-b border-line/60">
                <span className="text-charcoal/70">Discount / Credit:</span>
                <div className="flex items-center gap-1">
                  <span className="text-charcoal/40">-$</span>
                  <input
                    type="number"
                    value={discount}
                    onChange={(e) => setDiscount(Number(e.target.value))}
                    className="w-20 text-right font-medium text-emerald-700 bg-transparent border-b border-transparent hover:border-line focus:border-brand focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-between items-center py-1.5 text-base sm:text-lg font-bold text-forest border-b-2 border-forest">
                <span>Total Amount:</span>
                <span className="text-brand font-black">
                  ${totalAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD
                </span>
              </div>

              <div className="flex justify-between items-center py-1 border-b border-line/60 text-xs">
                <span className="text-charcoal/70">Amount Already Received:</span>
                <div className="flex items-center gap-1">
                  <span className="text-charcoal/40">-$</span>
                  <input
                    type="number"
                    value={amountPaid}
                    onChange={(e) => setAmountPaid(Number(e.target.value))}
                    className="w-20 text-right font-medium text-blue-700 bg-transparent border-b border-transparent hover:border-line focus:border-brand focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-between items-center py-2 bg-brand/10 px-3 rounded-xl border border-brand/20">
                <span className="font-bold text-forest">Balance Due:</span>
                <span className="text-lg font-black text-brand">
                  ${balanceDue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD
                </span>
              </div>
            </div>
          </div>

          {/* Bank Payment Instructions (Personal USD Account Wire Details) */}
          <div className="rounded-2xl p-5 sm:p-6 bg-[#f4f7fa] border border-line space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <Building2 className="w-4 h-4 text-brand" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-forest">
                  Bank Wire Transfer Details (USD Telegraphic Transfer)
                </h3>
              </div>
              <span className="text-[10px] text-brand bg-brand/10 px-2 py-0.5 rounded-full font-semibold">
                Direct Wire / Personal USD Account
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 text-xs">
              <div className="bg-white p-2.5 rounded-xl border border-line/80">
                <p className="text-[10px] uppercase font-bold text-charcoal/50 mb-0.5">Beneficiary / Account Name</p>
                <input
                  type="text"
                  value={bankDetails.accountName}
                  onChange={(e) => saveBankDetailsToLocal({ ...bankDetails, accountName: e.target.value })}
                  className="w-full font-bold text-forest bg-transparent border-none focus:outline-none focus:ring-0 p-0 text-xs"
                />
              </div>

              <div className="bg-white p-2.5 rounded-xl border border-line/80">
                <p className="text-[10px] uppercase font-bold text-charcoal/50 mb-0.5">Bank Name</p>
                <input
                  type="text"
                  value={bankDetails.bankName}
                  onChange={(e) => saveBankDetailsToLocal({ ...bankDetails, bankName: e.target.value })}
                  className="w-full font-bold text-forest bg-transparent border-none focus:outline-none focus:ring-0 p-0 text-xs"
                />
              </div>

              <div className="bg-white p-2.5 rounded-xl border border-line/80">
                <p className="text-[10px] uppercase font-bold text-charcoal/50 mb-0.5">Account Number / IBAN</p>
                <input
                  type="text"
                  value={bankDetails.accountNumber}
                  onChange={(e) => saveBankDetailsToLocal({ ...bankDetails, accountNumber: e.target.value })}
                  className="w-full font-mono font-bold text-brand bg-transparent border-none focus:outline-none focus:ring-0 p-0 text-xs"
                />
              </div>

              <div className="bg-white p-2.5 rounded-xl border border-line/80">
                <p className="text-[10px] uppercase font-bold text-charcoal/50 mb-0.5">SWIFT / BIC Code</p>
                <input
                  type="text"
                  value={bankDetails.swiftCode}
                  onChange={(e) => saveBankDetailsToLocal({ ...bankDetails, swiftCode: e.target.value })}
                  className="w-full font-mono font-bold text-forest bg-transparent border-none focus:outline-none focus:ring-0 p-0 text-xs"
                />
              </div>

              <div className="bg-white p-2.5 rounded-xl border border-line/80">
                <p className="text-[10px] uppercase font-bold text-charcoal/50 mb-0.5">Bank Branch &amp; Country</p>
                <input
                  type="text"
                  value={bankDetails.branch}
                  onChange={(e) => saveBankDetailsToLocal({ ...bankDetails, branch: e.target.value })}
                  className="w-full font-medium text-forest bg-transparent border-none focus:outline-none focus:ring-0 p-0 text-xs"
                />
              </div>

              <div className="bg-white p-2.5 rounded-xl border border-line/80">
                <p className="text-[10px] uppercase font-bold text-charcoal/50 mb-0.5">Currency</p>
                <input
                  type="text"
                  value={bankDetails.currency}
                  onChange={(e) => saveBankDetailsToLocal({ ...bankDetails, currency: e.target.value })}
                  className="w-full font-bold text-emerald-700 bg-transparent border-none focus:outline-none focus:ring-0 p-0 text-xs"
                />
              </div>
            </div>

            <p className="text-[11px] text-charcoal/70 bg-white/70 p-2.5 rounded-xl border border-line/50">
              📌 <strong>Payment Reference Instructions:</strong> Please quote <strong>{invoiceNumber}</strong> and Guest Name in the transfer narration. Remit payment in USD.
            </p>
          </div>

          {/* Footer & Signature */}
          <div className="pt-8 border-t border-line flex flex-col sm:flex-row items-end justify-between gap-6">
            <div className="text-xs text-charcoal/60 space-y-1">
              <p className="font-bold text-forest">Thank you for choosing OceanWay Tours!</p>
              <p>We look forward to hosting you on an unforgettable journey across paradise.</p>
              <p className="text-[11px] text-charcoal/40">
                Official Document · OceanWay Tours (Pvt) Ltd · Negombo, Sri Lanka
              </p>
            </div>

            <div className="text-right space-y-2 min-w-[200px]">
              <div className="inline-block p-3 rounded-xl border-2 border-dashed border-brand/40 bg-brand/5 text-center">
                <div className="w-16 h-16 mx-auto rounded-full border-2 border-brand/60 flex items-center justify-center text-[10px] font-black uppercase text-brand tracking-widest rotate-[-12deg]">
                  VERIFIED<br />STAMP
                </div>
                <p className="text-[10px] font-bold text-brand uppercase mt-1">OceanWay Tours (Pvt) Ltd</p>
              </div>
              <div className="border-t border-forest/30 pt-1 text-xs">
                <p className="font-bold text-forest">Authorized Signature</p>
                <p className="text-[10px] text-charcoal/60">Tour Operations &amp; Accounts</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Print-specific CSS */}
      <style jsx global>{`
        @media print {
          body {
            background: #ffffff !important;
            color: #000000 !important;
            margin: 0 !important;
            padding: 0 !important;
          }
          header, footer, nav, aside, .no-print {
            display: none !important;
          }
          #invoice-document {
            border: none !important;
            box-shadow: none !important;
            padding: 0 !important;
            margin: 0 !important;
            width: 100% !important;
          }
          input, select {
            border: none !important;
            background: transparent !important;
            appearance: none !important;
            -webkit-appearance: none !important;
          }
          @page {
            size: A4 portrait;
            margin: 12mm 10mm;
          }
        }
      `}</style>
    </div>
  );
}
