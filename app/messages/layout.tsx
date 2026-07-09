import type { Metadata } from "next";
import FloatingNav from "@/components/layout/FloatingNav";

export const metadata: Metadata = {
  title: "پیام‌ها | ProPrompt",
};

export default function MessagesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="h-screen bg-[#0a0a0a] overflow-hidden">
      <main className="h-full px-5 py-2 overflow-y-auto">{children}</main>
      <FloatingNav />
    </div>
  );
}
