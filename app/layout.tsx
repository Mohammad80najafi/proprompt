import type { Metadata } from 'next';
import { Vazirmatn } from 'next/font/google';
import './globals.css';
import { AuthProvider } from '@/contexts/AuthContext';
import { SocketProvider } from '@/contexts/SocketContext';

const vazirmatn = Vazirmatn({
  variable: '--font-vazirmatn',
  subsets: ['arabic'],
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'هوش مصنوعی هاب | پلتفرم اشتراک‌گذاری هوش مصنوعی',
  description: 'شبکه هوش مصنوعی متن‌باز جهان - ایجاد، بهبود و اشتراک‌گذاری پرامپت‌ها و مهارت‌های هوش مصنوعی',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fa" dir="rtl" className={`${vazirmatn.variable} h-full`}>
      <body className="min-h-full bg-[#0a0a0a] text-white font-[family-name:var(--font-vazirmatn)]">
        <AuthProvider>
          <SocketProvider>{children}</SocketProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
