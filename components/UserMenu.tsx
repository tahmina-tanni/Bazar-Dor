"use client";
import { useEffect, useRef } from "react";
import Link from "next/link";
import SignOutButton from "@/components/SignOutButton";
export default function UserMenu({ name, email }: { name: string; email: string }) {
  const menu = useRef<HTMLDetailsElement>(null);
  const close = () => menu.current?.removeAttribute("open");
  useEffect(() => {
    const closeOutside = (e: PointerEvent) => { if (!menu.current?.contains(e.target as Node)) close(); };
    const closeOnEscape = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    document.addEventListener("pointerdown", closeOutside); document.addEventListener("keydown", closeOnEscape);
    return () => { document.removeEventListener("pointerdown", closeOutside); document.removeEventListener("keydown", closeOnEscape); };
  }, []);
  return <details ref={menu} className="dropdown dropdown-end user-menu">
    <summary className="btn btn-ghost px-1"><span className="avatar avatar-placeholder"><span className="grid size-9 place-items-center rounded-[10px] bg-primary text-primary-content">{(name || email).slice(0, 1).toUpperCase()}</span></span><span className="max-w-24 truncate text-sm font-medium">{name}</span><span aria-hidden="true" className="text-xs">▾</span></summary>
    <ul className="dropdown-content menu z-30 mt-2 w-64 rounded-box border border-base-300 bg-base-100 shadow-lg">
      <li className="menu-title font-normal text-base-content"><span className="block max-w-52 truncate text-sm">{name}</span><span className="block max-w-52 truncate text-xs opacity-60">{email}</span></li>
      <li><Link href="/profile" onClick={close}>👤 আমার প্রোফাইল</Link></li>
      <li><SignOutButton /></li>
    </ul>
  </details>;
}
