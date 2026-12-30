'use client';

import React, { useState, useEffect } from 'react';
import {
  Printer,
  Share2,
  Plus,
  Trash2,
  RotateCcw,
  Sparkles,
  Building2,
  User,
  Calendar,
  FileText,
  Mail,
  Globe,
  ShieldCheck,
  Check,
  Key,
  Bot,
  Loader2,
  Settings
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
  additionalNotes: 'Please include Invoice Reference Number as wire transfer narration. Intermediary / wire fees (OUR) to be borne by remitter.',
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
    description: 'Airport Meet & Greet + Private Roundtrip Airport Transfers (CMB Katunayake)',
    paxOrQty: 1,
    rate: 120,
    amount: 120,
  },
  {
    id: '4',
    description: 'Yala National Park 4x4 Wildlife Safari Jeep + Wildlife Department Entry Permits',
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

  // AI Assistant states
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiApiKey, setAiApiKey] = useState('');
  const [aiModel, setAiModel] = useState('google/gemini-2.5-flash');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiKeyModalOpen, setAiKeyModalOpen] = useState(false);
  const [aiMessage, setAiMessage] = useState<string | null>(null);

  // Load saved bank details and OpenRouter key from localStorage
  useEffect(() => {
    try {
      const savedBank = localStorage.getItem('owt_bank_details');
      if (savedBank) setBankDetails(JSON.parse(savedBank));

      const savedKey = localStorage.getItem('owt_openrouter_key');
      if (savedKey) setAiApiKey(savedKey);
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

  const saveApiKeyToLocal = (key: string) => {
    setAiApiKey(key);
    try {
      localStorage.setItem('owt_openrouter_key', key);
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
    setTourTitle('Bespoke Private Tour');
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

  // AI Generation Handler
  const handleGenerateAI = async () => {
    if (!aiPrompt.trim()) {
      setAiMessage('Please enter tour details or paste your ChatGPT notes.');
      return;
    }

    setAiLoading(true);
    setAiMessage(null);

    try {
      const res = await fetch('/api/ai/invoice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: aiPrompt,
          apiKey: aiApiKey,
          model: aiModel,
        }),
      });

      const json = await res.json();
      if (!res.ok || json.error) {
        throw new Error(json.error || 'AI generation failed');
      }

      const data = json.data;
      if (data) {
        if (data.guestName) setGuestName(data.guestName);
        if (data.guestCountry) setGuestCountry(data.guestCountry);
        if (data.guestEmail) setGuestEmail(data.guestEmail);
        if (data.guestPhone) setGuestPhone(data.guestPhone);
        if (data.paxCount) setPaxCount(data.paxCount);
        if (data.tourTitle) setTourTitle(data.tourTitle);
        if (data.travelDates) setTravelDates(data.travelDates);
        if (data.destinations) setDestinations(data.destinations);
        if (Array.isArray(data.items) && data.items.length > 0) {
          setItems(
            data.items.map((it: any, idx: number) => ({
              id: `${Date.now()}-${idx}`,
              description: it.description || 'Tour service',
              paxOrQty: Number(it.paxOrQty) || 1,
              rate: Number(it.rate) || 0,
              amount: Number(it.amount) || (Number(it.paxOrQty) || 1) * (Number(it.rate) || 0),
            }))
          );
        }
        if (typeof data.discount === 'number') setDiscount(data.discount);
        setAiMessage(
          json.isLocal
            ? '✨ Itinerary auto-filled! (Add your OpenRouter key for custom LLM models)'
            : `✨ Generated successfully via ${json.model || 'OpenRouter AI'}!`
        );
      }
    } catch (err: any) {
      setAiMessage(`❌ ${err.message || 'AI request failed'}`);
    } finally {
      setAiLoading(false);
    }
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

🏦 *Payment Bank Wire Details:*
• Beneficiary: ${bankDetails.accountName}
• Bank: ${bankDetails.bankName}
• Account No: ${bankDetails.accountNumber}
• SWIFT / BIC: ${bankDetails.swiftCode}
• Branch: ${bankDetails.branch}
• Currency: ${bankDetails.currency}
• Payment Narration: ${invoiceNumber} - ${guestName}

📞 Hotline / WhatsApp: ${contactInfo.phone}
🌐 www.oceanwaytours.com
📧 ${contactInfo.email} / ${contactInfo.secondaryEmail}`;

    navigator.clipboard.writeText(text);
    setCopiedNotification(true);
    setTimeout(() => setCopiedNotification(false), 3000);
  };

  return (
    <div className="w-full max-w-5xl mx-auto space-y-4 pb-12">
      {/* Top Action & AI Toolbar (Hidden in Print) */}
      <div className="no-print space-y-3">
        {/* Main Buttons Bar */}
        <div className="bg-white border border-line rounded-2xl p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="p-2 rounded-xl bg-[#0a2340] text-white">
              <FileText className="w-5 h-5" />
            </span>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-forest">Invoice &amp; Quote Generator</h2>
              <p className="text-xs text-charcoal/60">
                Single-page A4 executive PDF for USD guest payments &amp; bookings.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setAiKeyModalOpen(!aiKeyModalOpen)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-blue-50 text-blue-800 hover:bg-blue-100 border border-blue-200 transition-all"
            >
              <Key className="w-3.5 h-3.5 text-blue-600" />
              {aiApiKey ? 'OpenRouter Key (Connected ✓)' : 'Set OpenRouter Key'}
            </button>

            <button
              type="button"
              onClick={copyWhatsAppSummary}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 transition-all"
            >
              {copiedNotification ? <Check className="w-3.5 h-3.5" /> : <Share2 className="w-3.5 h-3.5" />}
              {copiedNotification ? 'Copied WhatsApp!' : 'Share WhatsApp'}
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs text-charcoal/60 hover:bg-sand border border-line transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold bg-[#0a4da1] hover:bg-[#083b7c] text-white transition-all shadow-md active:scale-95"
            >
              <Printer className="w-4 h-4" />
              Print / Save as PDF (1 Page)
            </button>
          </div>
        </div>

        {/* OpenRouter Key Setup Modal / Drawer */}
        {aiKeyModalOpen && (
          <div className="bg-[#0a1628] text-white p-4 sm:p-5 rounded-2xl shadow-xl border border-white/10 space-y-3 animate-in fade-in duration-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bot className="w-4 h-4 text-brand-light" />
                <h3 className="text-sm font-bold">OpenRouter AI Configuration</h3>
              </div>
              <button
                type="button"
                onClick={() => setAiKeyModalOpen(false)}
                className="text-xs text-white/50 hover:text-white"
              >
                ✕ Close
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2 space-y-1">
                <label className="text-[11px] text-white/70 block">OpenRouter API Key (sk-or-...)</label>
                <input
                  type="password"
                  placeholder="Paste your OpenRouter API key here"
                  value={aiApiKey}
                  onChange={(e) => saveApiKeyToLocal(e.target.value)}
                  className="w-full text-xs font-mono bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white placeholder:text-white/40 focus:outline-none focus:border-brand-light"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] text-white/70 block">AI Model</label>
                <select
                  value={aiModel}
                  onChange={(e) => setAiModel(e.target.value)}
                  className="w-full text-xs bg-white/10 border border-white/20 rounded-lg px-2.5 py-2 text-white focus:outline-none"
                >
                  <option value="google/gemini-2.5-flash" className="bg-[#0a1628]">Gemini 2.5 Flash (Fast &amp; Cheap)</option>
                  <option value="openai/gpt-4o-mini" className="bg-[#0a1628]">GPT-4o Mini</option>
                  <option value="anthropic/claude-3.5-haiku" className="bg-[#0a1628]">Claude 3.5 Haiku</option>
                  <option value="meta-llama/llama-3.3-70b-instruct" className="bg-[#0a1628]">Llama 3.3 70B</option>
                </select>
              </div>
            </div>

            <div className="flex items-center justify-between text-[11px] text-white/60 pt-1">
              <span>Key is stored securely in your browser's local storage.</span>
              <button
                type="button"
                onClick={() => setAiKeyModalOpen(false)}
                className="bg-brand hover:bg-brand/90 text-white font-semibold px-3 py-1 rounded-md"
              >
                Save &amp; Close
              </button>
            </div>
          </div>
        )}

        {/* AI Quick Generator Box */}
        <div className="bg-gradient-to-r from-blue-50/90 via-indigo-50/70 to-blue-50/90 border border-blue-200/80 rounded-2xl p-3 sm:p-4 shadow-sm">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <div className="flex-1 relative">
              <input
                type="text"
                value={aiPrompt}
                onChange={(e) => setAiPrompt(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleGenerateAI()}
                placeholder="✨ Paste ChatGPT itinerary notes or type tour: e.g. '7 days in Sri Lanka for 2 pax, boutique hotels, Yala safari, budget $2400'"
                className="w-full text-xs sm:text-sm bg-white border border-blue-200 rounded-xl px-3.5 py-2.5 text-forest placeholder:text-charcoal/50 focus:outline-none focus:ring-2 focus:ring-[#0a4da1]"
              />
            </div>

            <button
              type="button"
              disabled={aiLoading}
              onClick={handleGenerateAI}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-[#0a2340] hover:bg-[#0e3a6c] text-white transition-all shadow-md shrink-0 disabled:opacity-50"
            >
              {aiLoading ? <Loader2 className="w-4 h-4 animate-spin text-amber-300" /> : <Sparkles className="w-4 h-4 text-amber-300" />}
              {aiLoading ? 'Generating...' : 'Magic Auto-Fill AI'}
            </button>
          </div>

          {aiMessage && (
            <p className="mt-2 text-xs font-medium text-blue-900 bg-white/80 px-3 py-1.5 rounded-lg border border-blue-200">
              {aiMessage}
            </p>
          )}
        </div>
      </div>

      {/* INVOICE DOCUMENT CARD — Formatted for Strict 1-Page A4 Printing */}
      <div
        id="invoice-document"
        className="bg-white border border-line rounded-2xl shadow-xl overflow-hidden print:border-none print:shadow-none print:rounded-none"
      >
        {/* BLUE THEMED EXECUTIVE LETTERHEAD */}
        <div className="bg-gradient-to-r from-[#0a1f38] via-[#0d3b6f] to-[#0a1f38] text-white px-6 sm:px-8 py-4 sm:py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b-2 border-amber-400">
          {/* Logo & Company Identity */}
          <div className="flex items-center gap-3.5">
            <img
              src="/invoice/logo-white.png"
              alt="OceanWay Tours"
              className="h-10 sm:h-12 w-auto object-contain shrink-0"
            />
            <div className="space-y-0.5">
              <h2 className="text-sm sm:text-base font-black tracking-wider uppercase text-white leading-none">
                OceanWay Tours (Pvt) Ltd
              </h2>
              <p className="text-[10px] sm:text-[11px] text-white/80 font-light">
                Bespoke Tour Operator · Negombo, Western Province, Sri Lanka
              </p>
              <p className="text-[10px] text-white/70 font-mono">
                {contactInfo.phone} · {contactInfo.email} · {contactInfo.secondaryEmail}
              </p>
            </div>
          </div>

          {/* Document Type & Reference Info */}
          <div className="text-left sm:text-right space-y-1">
            <div className="no-print mb-1">
              <select
                value={docType}
                onChange={(e) => setDocType(e.target.value as any)}
                className="bg-white/15 text-white font-bold text-xs px-2.5 py-1 rounded border border-white/30 focus:outline-none"
              >
                <option value="INVOICE" className="bg-[#0a2340]">BOOKING INVOICE</option>
                <option value="QUOTATION" className="bg-[#0a2340]">TOUR QUOTATION</option>
                <option value="RECEIPT" className="bg-[#0a2340]">OFFICIAL RECEIPT</option>
              </select>
            </div>

            <h1 className="text-lg sm:text-xl font-black uppercase tracking-wide text-white">
              {docType === 'INVOICE' && 'Booking Invoice'}
              {docType === 'QUOTATION' && 'Tour Quotation'}
              {docType === 'RECEIPT' && 'Payment Receipt'}
            </h1>

            <div className="flex flex-wrap sm:justify-end gap-x-3 gap-y-1 text-[11px] text-white/90">
              <span>Ref: <strong className="font-mono text-amber-300">{invoiceNumber}</strong></span>
              <span>Date: <strong>{invoiceDate}</strong></span>
              <span>Due: <strong>{dueDate}</strong></span>
            </div>
            
            <div className="flex sm:justify-end">
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                paymentStatus === 'Paid in Full'
                  ? 'bg-emerald-500 text-white'
                  : paymentStatus === 'Deposit Paid'
                  ? 'bg-blue-400 text-white'
                  : paymentStatus === 'Confirmed'
                  ? 'bg-purple-400 text-white'
                  : 'bg-amber-400 text-[#0a2340]'
              }`}>
                {paymentStatus}
              </span>
            </div>
          </div>
        </div>

        {/* INVOICE BODY: Compact & Clean for 1-Page Layout */}
        <div className="p-5 sm:p-6 space-y-4">
          {/* Guest & Trip Details Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-[#f8fafd] rounded-xl p-3 border border-blue-100">
            {/* Bill To */}
            <div className="space-y-1">
              <p className="text-[10px] uppercase font-bold text-[#0a4da1] flex items-center gap-1">
                <User className="w-3 h-3" /> Billed To (Guest Details)
              </p>
              <input
                type="text"
                placeholder="Guest Full Name"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                className="w-full text-xs font-bold text-forest bg-white px-2 py-1 rounded border border-line"
              />
              <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                <input
                  type="text"
                  placeholder="Country / Nationality"
                  value={guestCountry}
                  onChange={(e) => setGuestCountry(e.target.value)}
                  className="bg-white px-2 py-1 rounded border border-line"
                />
                <input
                  type="text"
                  placeholder="Group (e.g. 2 Adults)"
                  value={paxCount}
                  onChange={(e) => setPaxCount(e.target.value)}
                  className="bg-white px-2 py-1 rounded border border-line"
                />
              </div>
              <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                <input
                  type="email"
                  placeholder="Email"
                  value={guestEmail}
                  onChange={(e) => setGuestEmail(e.target.value)}
                  className="bg-white px-2 py-1 rounded border border-line"
                />
                <input
                  type="text"
                  placeholder="Phone / WhatsApp"
                  value={guestPhone}
                  onChange={(e) => setGuestPhone(e.target.value)}
                  className="bg-white px-2 py-1 rounded border border-line"
                />
              </div>
            </div>

            {/* Tour Meta */}
            <div className="space-y-1">
              <p className="text-[10px] uppercase font-bold text-[#0a4da1] flex items-center gap-1">
                <Calendar className="w-3 h-3" /> Tour &amp; Itinerary Overview
              </p>
              <input
                type="text"
                placeholder="Tour Title / Package Name"
                value={tourTitle}
                onChange={(e) => setTourTitle(e.target.value)}
                className="w-full text-xs font-bold text-forest bg-white px-2 py-1 rounded border border-line"
              />
              <input
                type="text"
                placeholder="Travel Dates (e.g. 15 Feb – 25 Feb 2026)"
                value={travelDates}
                onChange={(e) => setTravelDates(e.target.value)}
                className="w-full text-[11px] bg-white px-2 py-1 rounded border border-line"
              />
              <input
                type="text"
                placeholder="Route / Destinations Covered"
                value={destinations}
                onChange={(e) => setDestinations(e.target.value)}
                className="w-full text-[11px] bg-white px-2 py-1 rounded border border-line"
              />
            </div>
          </div>

          {/* Itemized Table */}
          <div>
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#0a2340] text-white text-[11px] font-bold uppercase tracking-wider">
                  <th className="py-1.5 px-2 w-7 text-center rounded-l">#</th>
                  <th className="py-1.5 px-2.5">Description &amp; Services</th>
                  <th className="py-1.5 px-2 w-16 text-center">Pax/Qty</th>
                  <th className="py-1.5 px-2.5 w-24 text-right">Rate (USD)</th>
                  <th className="py-1.5 px-2.5 w-24 text-right rounded-r">Total</th>
                  <th className="py-1.5 px-1.5 w-7 no-print"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line/60 text-xs">
                {items.map((item, index) => (
                  <tr key={item.id} className="hover:bg-sand/30">
                    <td className="py-1.5 px-2 font-mono text-charcoal/50 text-center text-[11px]">{index + 1}</td>
                    <td className="py-1 px-2.5">
                      <input
                        type="text"
                        value={item.description}
                        onChange={(e) => handleItemChange(item.id, 'description', e.target.value)}
                        className="w-full font-medium text-forest bg-transparent border-b border-transparent hover:border-line focus:border-brand focus:outline-none py-0.5 text-xs"
                      />
                    </td>
                    <td className="py-1 px-2 text-center">
                      <input
                        type="number"
                        min="1"
                        value={item.paxOrQty}
                        onChange={(e) => handleItemChange(item.id, 'paxOrQty', Number(e.target.value))}
                        className="w-12 text-center font-semibold text-forest bg-transparent border-b border-transparent hover:border-line focus:border-brand focus:outline-none py-0.5 text-xs"
                      />
                    </td>
                    <td className="py-1 px-2.5 text-right">
                      <div className="flex items-center justify-end">
                        <span className="text-charcoal/40 mr-0.5">$</span>
                        <input
                          type="number"
                          step="0.01"
                          value={item.rate}
                          onChange={(e) => handleItemChange(item.id, 'rate', Number(e.target.value))}
                          className="w-16 text-right font-semibold text-forest bg-transparent border-b border-transparent hover:border-line focus:border-brand focus:outline-none py-0.5 text-xs"
                        />
                      </div>
                    </td>
                    <td className="py-1 px-2.5 text-right font-bold text-forest text-xs">
                      ${Number(item.amount || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </td>
                    <td className="py-1 px-1.5 text-center no-print">
                      <button
                        type="button"
                        onClick={() => removeItem(item.id)}
                        className="p-1 text-charcoal/30 hover:text-red-600 rounded"
                        title="Delete row"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="no-print pt-2 flex items-center justify-between">
              <button
                type="button"
                onClick={addItem}
                className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0a4da1] hover:text-[#083b7c] px-2.5 py-1 rounded border border-[#0a4da1]/30 hover:bg-blue-50 transition-colors"
              >
                <Plus className="w-3 h-3" />
                Add Line Item
              </button>
            </div>
          </div>

          {/* BOTTOM SECTION: Bank Wire Details + Totals (Side by Side) */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 pt-2 border-t border-line">
            {/* Left Column: Bank Payment Wire Details (Personal USD Account) */}
            <div className="sm:col-span-7 bg-[#f8fafd] rounded-xl p-3 border border-blue-100 space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-[10px] uppercase font-bold text-[#0a4da1] flex items-center gap-1">
                  <Building2 className="w-3 h-3" /> Bank Wire Transfer Details (USD Telegraphic Transfer)
                </p>
                <span className="text-[9px] bg-blue-100 text-[#0a4da1] font-bold px-1.5 py-0.2 rounded">
                  Direct Wire
                </span>
              </div>

              <div className="grid grid-cols-2 gap-x-2 gap-y-1 text-[11px]">
                <div>
                  <span className="text-charcoal/50 text-[10px] block">Beneficiary Account Name:</span>
                  <input
                    type="text"
                    value={bankDetails.accountName}
                    onChange={(e) => saveBankDetailsToLocal({ ...bankDetails, accountName: e.target.value })}
                    className="w-full font-bold text-forest bg-transparent border-b border-transparent hover:border-line focus:outline-none p-0 text-[11px]"
                  />
                </div>

                <div>
                  <span className="text-charcoal/50 text-[10px] block">Bank Name:</span>
                  <input
                    type="text"
                    value={bankDetails.bankName}
                    onChange={(e) => saveBankDetailsToLocal({ ...bankDetails, bankName: e.target.value })}
                    className="w-full font-bold text-forest bg-transparent border-b border-transparent hover:border-line focus:outline-none p-0 text-[11px]"
                  />
                </div>

                <div>
                  <span className="text-charcoal/50 text-[10px] block">Account Number / IBAN:</span>
                  <input
                    type="text"
                    value={bankDetails.accountNumber}
                    onChange={(e) => saveBankDetailsToLocal({ ...bankDetails, accountNumber: e.target.value })}
                    className="w-full font-mono font-bold text-[#0a4da1] bg-transparent border-b border-transparent hover:border-line focus:outline-none p-0 text-[11px]"
                  />
                </div>

                <div>
                  <span className="text-charcoal/50 text-[10px] block">SWIFT / BIC Code:</span>
                  <input
                    type="text"
                    value={bankDetails.swiftCode}
                    onChange={(e) => saveBankDetailsToLocal({ ...bankDetails, swiftCode: e.target.value })}
                    className="w-full font-mono font-bold text-forest bg-transparent border-b border-transparent hover:border-line focus:outline-none p-0 text-[11px]"
                  />
                </div>

                <div>
                  <span className="text-charcoal/50 text-[10px] block">Branch &amp; Country:</span>
                  <input
                    type="text"
                    value={bankDetails.branch}
                    onChange={(e) => saveBankDetailsToLocal({ ...bankDetails, branch: e.target.value })}
                    className="w-full text-forest bg-transparent border-b border-transparent hover:border-line focus:outline-none p-0 text-[11px]"
                  />
                </div>

                <div>
                  <span className="text-charcoal/50 text-[10px] block">Currency:</span>
                  <input
                    type="text"
                    value={bankDetails.currency}
                    onChange={(e) => saveBankDetailsToLocal({ ...bankDetails, currency: e.target.value })}
                    className="w-full font-bold text-emerald-700 bg-transparent border-b border-transparent hover:border-line focus:outline-none p-0 text-[11px]"
                  />
                </div>
              </div>

              <p className="text-[10px] text-charcoal/70 bg-white p-1.5 rounded border border-blue-50 leading-tight">
                📌 <strong>Payment Reference:</strong> Quote <strong>{invoiceNumber}</strong> and Guest Name in wire transfer narration.
              </p>
            </div>

            {/* Right Column: Financial Calculation Totals */}
            <div className="sm:col-span-5 space-y-1 text-xs">
              <div className="flex justify-between py-0.5 border-b border-line">
                <span className="text-charcoal/70 text-[11px]">Subtotal:</span>
                <span className="font-semibold text-forest">
                  ${subtotal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              </div>

              <div className="flex justify-between items-center py-0.5 border-b border-line">
                <span className="text-charcoal/70 text-[11px]">Discount / Special Credit:</span>
                <div className="flex items-center gap-0.5">
                  <span className="text-charcoal/40 text-[10px]">-$</span>
                  <input
                    type="number"
                    value={discount}
                    onChange={(e) => setDiscount(Number(e.target.value))}
                    className="w-14 text-right font-medium text-emerald-700 bg-transparent border-b border-transparent hover:border-line focus:outline-none text-xs"
                  />
                </div>
              </div>

              <div className="flex justify-between items-center py-1 font-bold text-forest border-b-2 border-forest">
                <span className="text-xs uppercase">Total Amount:</span>
                <span className="text-sm font-black text-[#0a4da1]">
                  ${totalAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD
                </span>
              </div>

              <div className="flex justify-between items-center py-0.5 border-b border-line text-[11px]">
                <span className="text-charcoal/70">Amount Received:</span>
                <div className="flex items-center gap-0.5">
                  <span className="text-charcoal/40 text-[10px]">-$</span>
                  <input
                    type="number"
                    value={amountPaid}
                    onChange={(e) => setAmountPaid(Number(e.target.value))}
                    className="w-14 text-right font-medium text-blue-700 bg-transparent border-b border-transparent hover:border-line focus:outline-none text-xs"
                  />
                </div>
              </div>

              <div className="flex justify-between items-center py-1.5 bg-[#0a2340] text-white px-2.5 rounded-lg">
                <span className="font-bold text-xs uppercase">Balance Due:</span>
                <span className="text-sm font-black text-amber-300">
                  ${balanceDue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD
                </span>
              </div>
            </div>
          </div>

          {/* FOOTER: Signature Block, Stamp & Verification */}
          <div className="pt-3 border-t border-line flex items-end justify-between gap-4">
            <div className="space-y-0.5 text-[10px] text-charcoal/60 max-w-sm">
              <p className="font-bold text-forest text-[11px]">Thank you for choosing OceanWay Tours!</p>
              <p>Tailor-made private transport, verified boutique hotels &amp; 24/7 dedicated on-ground concierge.</p>
              <p className="text-[9px] text-charcoal/40">
                OceanWay Tours (Pvt) Ltd · Negombo, Sri Lanka · www.oceanwaytours.com
              </p>
            </div>

            {/* Stamp & Authorized Signature */}
            <div className="flex items-center gap-4 shrink-0">
              {/* Official Seal / Stamp */}
              <div className="text-center p-1.5 rounded-lg border border-dashed border-[#0a4da1]/40 bg-blue-50/50">
                <div className="w-12 h-12 mx-auto rounded-full border border-[#0a4da1] flex items-center justify-center text-[8px] font-black uppercase text-[#0a4da1] tracking-widest rotate-[-10deg] leading-tight">
                  OFFICIAL<br />SEAL
                </div>
                <p className="text-[8px] font-bold text-[#0a4da1] uppercase mt-0.5">Verified Booking</p>
              </div>

              {/* User Provided Official Signature */}
              <div className="text-right space-y-0.5 min-w-[130px]">
                <div className="h-11 flex items-end justify-end">
                  <img
                    src="/invoice/signature.png"
                    alt="Authorized Signature"
                    className="h-10 w-auto object-contain"
                  />
                </div>
                <div className="border-t border-forest/40 pt-0.5">
                  <p className="text-[10px] font-bold text-forest leading-none">Authorized Signature</p>
                  <p className="text-[8px] text-charcoal/50 leading-none">Managing Director / Tour Operations</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* STRICT 1-PAGE A4 PRINT CSS */}
      <style jsx global>{`
        @media print {
          @page {
            size: A4 portrait;
            margin: 4mm 6mm !important;
          }
          html, body {
            background: #ffffff !important;
            color: #000000 !important;
            margin: 0 !important;
            padding: 0 !important;
            width: 100% !important;
            height: auto !important;
            min-height: 0 !important;
            overflow: visible !important;
          }
          /* Hide site header, footer, topbars, buttons and navigation */
          header,
          footer,
          nav,
          aside,
          .no-print,
          [role="banner"],
          [role="contentinfo"],
          [class*="SiteHeader"],
          [class*="SiteFooter"] {
            display: none !important;
          }
          main,
          .container {
            padding: 0 !important;
            margin: 0 !important;
            max-width: 100% !important;
            min-height: 0 !important;
          }
          #invoice-document {
            border: none !important;
            box-shadow: none !important;
            margin: 0 !important;
            padding: 0 !important;
            width: 100% !important;
            max-width: 100% !important;
            page-break-inside: avoid !important;
            break-inside: avoid !important;
          }
          input,
          select {
            border: none !important;
            background: transparent !important;
            appearance: none !important;
            -webkit-appearance: none !important;
          }
          * {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
        }
      `}</style>
    </div>
  );
}
