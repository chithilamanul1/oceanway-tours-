import type { Metadata } from 'next';
import InvoiceGenerator from '@/components/admin/InvoiceGenerator';

export const metadata: Metadata = {
  title: 'Invoice & Quote Generator | OceanWay Tours',
  description: 'Official OceanWay Tours travel invoice and booking quotation generator.',
};

export default function InvoicePage() {
  return (
    <main className="min-h-screen bg-[#f8f9fb] pt-28 pb-16 px-4 sm:px-6 print:min-h-0 print:bg-white print:pt-0 print:pb-0 print:px-0 print:m-0">
      <div className="container mx-auto max-w-5xl print:max-w-none print:p-0 print:m-0">
        <InvoiceGenerator />
      </div>
    </main>
  );
}
