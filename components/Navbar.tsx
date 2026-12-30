import Link from "next/link";
import { getCategories, getProducts, taka, percent } from "@/lib/products";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { banglaDate } from "@/lib/bangla-date";
import UserMenu from "@/components/UserMenu";
import CategoryLinks from "@/components/CategoryLinks";

// The navbar is in the root layout, so an API failure here must not take down every page.
function logApiError<T>(fallback: T) {
  return (error: unknown) => { console.error("Navbar could not load market data:", error); return fallback; };
}
export default async function Navbar() {
  const [categories, products, session] = await Promise.all([
    getCategories().catch(logApiError([])),
    getProducts().catch(logApiError([])),
    auth.api.getSession({ headers: await headers() }).catch(() => null),
  ]);
  const tickerItems = [...products].sort((a, b) => Math.abs(b.change) - Math.abs(a.change)).slice(0, 8);
  return <>
    <header className="site-header">
      <div className="container nav-main">
        <Link className="brand" href="/" aria-label="বাজার দর হোম পেজ"><span className="brand-icon">🛒</span><span><strong>বাজার দর</strong><small>{banglaDate()}</small></span></Link>
        <nav className="top-actions" aria-label="প্রধান নেভিগেশন">{session?.user ? <UserMenu name={session.user.name || "আমার প্রোফাইল"} email={session.user.email} /> : <><Link href="/signin" className="btn btn-ghost btn-sm sm:btn-md">সাইন ইন</Link><Link href="/signup" className="btn btn-primary btn-sm sm:btn-md">সাইন আপ</Link></>}</nav>
      </div>
      <div className="nav-categories-wrap"><CategoryLinks categories={categories} /></div>
    </header>
    <div className="ticker" aria-label="আজকের বাজারদর ticker">{tickerItems.length === 0 ? <span className="ticker-item">এই মুহূর্তে বাজারদরের তথ্য পাওয়া যাচ্ছে না।</span> : <div className="ticker-track">{[...tickerItems, ...tickerItems].map((p, i) => <span className="ticker-item" key={`${p.id}-${i}`}><span>{p.emoji}</span><b>{p.name}</b><span>{taka(p.price)}/{p.unit.replace("প্রতি ", "")}</span><span className={p.change > 0 ? "change-up" : p.change < 0 ? "change-down" : "change-flat"}>{p.change > 0 ? "▲" : p.change < 0 ? "▼" : "—"} {percent(p.change)}%</span></span>)}</div>}</div>
  </>;
}
