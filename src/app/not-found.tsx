import Link from "next/link";
import { TopBar } from "@/components/show/Chrome";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <div className="quick">
      <TopBar plain />
      <main id="main" className="lost"><h1>Wrong turn.</h1><p>There&apos;s no road to this address. The rickshaw is waiting to take you back.</p><p className="linkrow"><Link className="btn btn-big" href="/">Back to the start</Link><Link className="btn btn-line" href="/portfolio">Quick view</Link></p></main>
    </div>
  );
}
