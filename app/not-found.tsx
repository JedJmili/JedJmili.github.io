import Link from "next/link";
import { Navbar } from "@/components/Navbar";

export default function NotFound() {
  return <>
    <Navbar/>
    <main className="grid min-h-screen place-content-center gap-6 px-6 text-center">
      <div className="mx-auto h-48 w-48 bg-contain mix-blend-screen" style={{backgroundImage:"url(/images/bleach/hollow-mask.jpg)"}}/>
      <p className="font-mono uppercase tracking-[.3em] text-accent">404 / Signal lost</p>
      <h1 className="text-4xl font-bold">You have entered Hueco Mundo.</h1>
      <p className="text-textSecondary">This page is missing. A stray transmission reads <code>echo 13</code>.</p>
      <Link href="/#terminal" className="text-accent">Trace it in the terminal →</Link>
      <Link href="/">Return home</Link>
    </main>
  </>;
}
