"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Category } from "@/lib/products";
export default function CategoryLinks({ categories }: { categories: Category[] }) {
  const pathname = usePathname();
  const linkClass = (href: string) => `category-link btn btn-sm shrink-0 text-xs ${pathname === href ? "btn-primary active" : "btn-ghost"}`;
  return <nav className="container nav-categories" aria-label="পণ্যের ক্যাটাগরি">
    <Link href="/" className={linkClass("/")}>সব পণ্য</Link>
    {categories.map(c => <Link key={c.slug} href={`/category/${encodeURIComponent(c.slug)}`} className={linkClass(`/category/${c.slug}`)}><span>{c.icon}</span> {c.name}</Link>)}
  </nav>;
}
