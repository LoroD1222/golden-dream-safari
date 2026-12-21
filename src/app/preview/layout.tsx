import type {Metadata} from "next";
import Link from "next/link";
import type {ReactNode} from "react";
import {safariCategories} from "@/features/safari/catalog";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {robots: {index: false, follow: false, noarchive: true}};

export default function PreviewLayout({children}: {children: ReactNode}) {
  return <>
    <aside aria-label="Editorial preview navigation" style={{background: "#2d261e", color: "white", padding: "1rem 1.5rem"}}>
      <strong><Link href="/preview">Website draft preview</Link></strong>
      <nav aria-label="Preview categories" style={{display: "flex", flexWrap: "wrap", gap: "0.5rem 1rem", marginTop: ".35rem"}}>
        {safariCategories.map(category => <Link key={category.slug} href={`/preview/${category.slug}`}>{category.title}</Link>)}
      </nav>
    </aside>
    {children}
  </>;
}
