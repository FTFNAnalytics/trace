import type { Metadata } from "next";
import Link from "next/link";
import { billLabel } from "@/lib/bills.ts";
import { loadData } from "@/lib/data.ts";
import "./globals.css";

export function generateMetadata(): Metadata {
  const { bill } = loadData();
  return {
    title: `${bill.shortTitle} (${billLabel(bill)}) tracker`,
    description: `Where every member of Congress stands on the ${bill.shortTitle}, with a source for each position.`,
  };
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const { bill } = loadData();
  return (
    <html lang="en">
      <body>
        <header className="site-header">
          <div className="wrap">
            <Link href="/" className="brand">
              <span className="brand-mark">TRACE</span> tracker
            </Link>
            <nav>
              <Link href="/">The bill</Link>
              <Link href="/members">Members</Link>
              <Link href="/ai-bills">Past AI bills</Link>
              <Link href="/camps">Records by side</Link>
              <Link href="/money">Money</Link>
              <Link href="/process">How a bill becomes law</Link>
              <Link href="/methodology">How positions are labelled</Link>
            </nav>
          </div>
        </header>
        <main className="wrap">{children}</main>
        <footer className="wrap site-footer">
          <p>
            Tracking {billLabel(bill)}, {bill.congress}th Congress. Every position links to its source. Positions marked
            &ldquo;inferred&rdquo; are our reading of indirect evidence, not something the member said about this bill.
          </p>
        </footer>
      </body>
    </html>
  );
}
