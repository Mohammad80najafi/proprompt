import FloatingNav from '@/components/layout/FloatingNav';

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      <main className="min-h-screen p-4 sm:p-6 pb-24">{children}</main>
      <FloatingNav />
    </div>
  );
}
