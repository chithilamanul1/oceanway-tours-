import SiteHeader from '@/components/layout/SiteHeader';
import SiteFooter from '@/components/layout/SiteFooter';
import ChatWidget from '@/components/layout/ChatWidget';
import GoogleTranslateScript from '@/components/i18n/GoogleTranslateScript';

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen w-full bg-white text-ink print:min-h-0 print:bg-white">
      <GoogleTranslateScript />
      <SiteHeader />
      <main className="print:min-h-0">{children}</main>
      <SiteFooter />
      <ChatWidget />
    </div>
  );
}
