"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

function isArchiveActive(pathname: string): boolean {
  return pathname === "/" || pathname === "/archive" || pathname.startsWith("/v/");
}

export function SiteHeader() {
  const pathname = usePathname();
  const informationActive = pathname === "/information" || pathname === "/about";
  const adminActive = pathname === "/admin" || pathname.startsWith("/admin/");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setReady(true), 20);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <header className={`editorial-header ${ready ? "is-mounted" : ""}`}>
      <div className="page-frame editorial-header__inner">
        <Link href="/" className="editorial-brand">
          SUBITA VAULT
        </Link>
        <nav className="editorial-nav">
          <Link className={isArchiveActive(pathname) ? "is-active" : ""} href="/">
            Índice
          </Link>
          <Link className={pathname === "/series" ? "is-active" : ""} href="/series">
            Coleções
          </Link>
          <Link className={informationActive ? "is-active" : ""} href="/information">
            Information
          </Link>
          <Link className={`${adminActive ? "is-active" : ""} is-subtle`} href="/admin/login">
            Admin
          </Link>
        </nav>
      </div>
      <div className="hairline" />
    </header>
  );
}
