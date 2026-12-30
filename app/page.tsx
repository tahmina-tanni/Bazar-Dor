import Image from "next/image";
import Link from "next/link";
import ProductCard from "@/components/ProductCard";
import { banglaDate } from "@/lib/bangla-date";
import { getProducts } from "@/lib/products";

export default async function HomePage() {
  const products = await getProducts();
  const risers = products.filter(p => p.change > 0).sort((a, b) => b.change - a.change).slice(0, 6);
  const fallers = products.filter(p => p.change < 0).sort((a, b) => a.change - b.change).slice(0, 6);
  return <main>
    <section className="container hero-card">
      <div className="hero-copy"><span className="hero-date">{banglaDate()}</span><h1>আজকের বাজারের দাম এক নজরে</h1><p>চাল, ডাল, তেল, সবজি, মাছ, মাংস, ডিম ও মসলার দাম — বাজারভিত্তিক বিস্তারিত, গড়, সর্বনিম্ন-সর্বাধিক এবং দামের পরিবর্তন এক জায়গায়।</p><div className="hero-actions"><a href="#সব-পণ্য" className="btn btn-primary btn-sm sm:btn-md">সব পণ্য দেখুন</a></div></div>
      <Image src="/bazar-hero.png" alt="তাজা বাজারের সবজি ভর্তি ঝুড়ি" width={315} height={263} priority className="hero-image" />
    </section>
    <section className="container insight-strip"><div className="insight-item"><span className="insight-icon green">↗</span><div><strong>দাম বেড়েছে</strong><small>কোন পণ্যে দাম বাড়ছে জানুন</small></div></div><div className="insight-item"><span className="insight-icon red">↘</span><div><strong>দাম কমেছে</strong><small>সাশ্রয়ী বাজারের খোঁজ রাখুন</small></div></div><div className="insight-item"><span className="insight-icon gold">৳</span><div><strong>বাজার তুলনা</strong><small>বাজারভেদে দাম মিলিয়ে নিন</small></div></div></section>
    <section className="container section-block"><div className="section-heading"><div><span className="eyebrow">PRICE WATCH</span><h2>আজ দাম বেড়েছে <span className="change-up">▲</span></h2><p>যেসব পণ্যের দামে ঊর্ধ্বগতি দেখা যাচ্ছে</p></div><span className="section-count">{risers.length.toLocaleString("bn-BD")} পণ্য</span></div>{risers.length ? <div className="product-grid">{risers.map(p => <ProductCard key={p.id} product={p} />)}</div> : <p className="empty-inline">এই মুহূর্তে দাম বৃদ্ধির তথ্য নেই।</p>}</section>
    <section className="container section-block"><div className="section-heading"><div><span className="eyebrow">SAVE MORE</span><h2>আজ দাম কমেছে <span className="change-down">▼</span></h2><p>দাম কমেছে এমন পণ্যগুলো দেখে নিন</p></div><span className="section-count">{fallers.length.toLocaleString("bn-BD")} পণ্য</span></div>{fallers.length ? <div className="product-grid">{fallers.map(p => <ProductCard key={p.id} product={p} />)}</div> : <p className="empty-inline">এই মুহূর্তে দাম কমার তথ্য নেই।</p>}</section>
    <section id="সব-পণ্য" className="container section-block all-products"><div className="section-heading"><div><span className="eyebrow">DAILY MARKET LIST</span><h2>সব পণ্য</h2><p>নিত্যপ্রয়োজনীয় পণ্যের আজকের আনুমানিক দাম এক জায়গায়</p></div><span className="section-count">মোট {products.length.toLocaleString("bn-BD")} পণ্য</span></div><div className="product-grid">{products.map(p => <ProductCard key={p.id} product={p} />)}</div><p className="price-disclaimer">* প্রদর্শিত দাম তথ্যসূত্র ও বাজারের অবস্থার ভিত্তিতে পরিবর্তিত হতে পারে।</p></section>
    <section className="container cta-banner"><div><span className="eyebrow">SMART SHOPPING STARTS HERE</span><h2>বাজার করুন তথ্য জেনে।</h2><p>বাজারদরের পরিবর্তন দেখুন, তুলনা করুন, তারপর সিদ্ধান্ত নিন।</p></div><Link href="/signup" className="btn btn-primary">এখনই শুরু করুন ↗</Link></section>
  </main>;
}
