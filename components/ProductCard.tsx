import Link from "next/link";
import type { Product } from "@/lib/products";
import { percent, taka } from "@/lib/products";
export default function ProductCard({ product }: { product: Product }) {
  const changeClass = product.change > 0 ? "change-up" : product.change < 0 ? "change-down" : "change-flat";
  const [amount, currency] = taka(product.price).split(" ");
  return <Link href={`/product/${product.id}-${product.slug}`} className="product-card card border border-base-300 bg-base-100">
    <div className="card-body gap-3 p-4">
      <div className="flex items-start gap-3"><span className="product-emoji">{product.emoji}</span><div className="min-w-0"><h3 className="text-base leading-6 font-semibold">{product.name}</h3><p className="product-unit text-xs">{product.unit}</p></div></div>
      <div className="mt-auto"><span className="block text-xs">আজকের দাম</span><div className="flex items-center justify-between gap-2"><span className="price-value text-sm"><strong className="text-xl font-bold">{amount}</strong> {currency}</span><span className={`change-badge badge badge-sm ${changeClass}`}>{product.change > 0 ? "▲" : product.change < 0 ? "▼" : "—"} {percent(product.change)}%</span></div></div>
    </div>
  </Link>;
}
