import FloatingNav from '@/components/layout/FloatingNav';

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="h-screen bg-[#0a0a0a] overflow-hidden">
      <main className="h-full p-4 sm:p-6 overflow-y-auto">{children}</main>
      <FloatingNav />
    </div>
  );
}
