import type {Metadata} from "next";
import Link from "next/link";
import type {ReactNode} from "react";
import "./preview.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {robots: {index: false, follow: false, noarchive: true}};

export default function PreviewLayout({children}: {children: ReactNode}) {
  return <>
    <aside className="safari-preview-banner" aria-label="Publication status"><strong>Private website preview</strong><Link href="/preview" prefetch={false}>Safari overview</Link></aside>
    {children}
  </>;
}
