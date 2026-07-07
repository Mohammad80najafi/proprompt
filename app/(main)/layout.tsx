import Header from '@/components/layout/Header';

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      <Header />
      <main className="min-h-[calc(100vh-4rem)] p-6">{children}</main>
    </div>
  );
}
