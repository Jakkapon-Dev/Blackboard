import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Blackboard | Enterprise Jira & Trello Clone with Activity Audit Log",
  description:
    "High-performance Project Management & Kanban Platform with Relational Database Architecture, Drag-and-Drop Optimistic UI, and Immutable Audit Event Streaming.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark h-full">
      <body className={`${inter.className} min-h-full flex flex-col bg-[#080d1a] text-slate-100 antialiased selection:bg-blue-600 selection:text-white`}>
        {children}
      </body>
    </html>
  );
}
