"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";
import type { NavItem } from "@/lib/content";
import { gsap, useGSAP, MOTION_OK } from "@/lib/gsap";
import { Button } from "@/components/ui/Button";

/**
 * Transparent over the hero, turns into a frosted bar once the page
 * scrolls, hides while scrolling down and returns on scroll up.
 * `links` comes from `getNavLinks()` on the server.
 */
export function Navbar({ links }: { links: NavItem[] }) {
  const headerRef = useRef<HTMLElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`));
  const itemActive = (item: NavItem) =>
    isActive(item.href) || !!item.groups?.some((g) => g.items.some((c) => isActive(c.href.split("#")[0])));
  // A dropdown belongs to the page it was opened on, so navigating closes it.
  const [menuState, setMenuState] = useState<{ label: string; path: string } | null>(null);
  const menu = menuState?.path === pathname ? menuState.label : null;
  const setMenu = (label: string | null) => setMenuState(label ? { label, path: pathname } : null);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      setHidden(y > last && y > 400);
      last = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  // Intro: bar slides down after the hero headline starts.
  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION_OK, () => {
        gsap.from("[data-nav-item]", { y: -24, autoAlpha: 0, stagger: 0.05, delay: 0.35, duration: 1 });
      });
    },
    { scope: headerRef },
  );

  // Mobile menu links stagger in on open.
  useGSAP(
    () => {
      if (!open) return;
      gsap.matchMedia().add(MOTION_OK, () => {
        gsap.from("[data-menu-item]", { y: 32, autoAlpha: 0, stagger: 0.05, duration: 0.8 });
      });
    },
    { scope: menuRef, dependencies: [open] },
  );

  return (
    <header
      ref={headerRef}
      className={clsx(
        "fixed inset-x-0 top-0 z-50 transition-[translate,background-color,backdrop-filter] duration-500 ease-out-expo",
        hidden && !open && "-translate-y-full",
        scrolled || open ? "bg-black/55 backdrop-blur-xl" : "bg-transparent",
      )}
    >
      <nav aria-label="Primary" className="mx-auto flex max-w-[1600px] items-center justify-between px-5 py-4 sm:px-8 xl:py-5">
        <Link href="/" data-nav-item aria-label="Dubhe Merak — home" className="shrink-0">
          <Image
            src="/images/logo-dubhe-merak-white.png"
            alt="Dubhe Merak"
            width={1778}
            height={172}
            preload
            className="h-auto w-[200px] sm:w-[240px] 2xl:w-[281px]"
          />
        </Link>

        <ul className="hidden items-center gap-1 xl:flex 2xl:gap-[15px]" onKeyDown={(e) => e.key === "Escape" && setMenu(null)}>
          {links.map((link) => {
            const active = itemActive(link);
            const pill = clsx(
              "flex items-center gap-1 rounded-2xl px-4 py-2 font-display text-sm leading-4 tracking-[0.5px] text-white transition-colors duration-300",
              active ? "bg-black/40 font-medium" : "font-light hover:bg-white/10",
            );
            if (!link.groups) {
              return (
                <li key={link.label} data-nav-item>
                  <Link href={link.href} aria-current={isActive(link.href) ? "page" : undefined} className={pill}>
                    {link.label}
                  </Link>
                </li>
              );
            }
            const isOpen = menu === link.label;
            return (
              <li
                key={link.label}
                data-nav-item
                className="relative"
                onMouseEnter={() => setMenu(link.label)}
                onMouseLeave={() => setMenu(null)}
                onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setMenu(null)}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`menu-${link.label}`}
                  onClick={() => setMenu(isOpen ? null : link.label)}
                  className={clsx(pill, isOpen && !active && "bg-white/10")}
                >
                  {link.label}
                  <svg aria-hidden width="14" height="14" viewBox="0 0 24 24" fill="none" className={clsx("transition-transform duration-300", isOpen && "rotate-180")}>
                    <path d="m6 9 6 6 6-6" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
                <div
                  id={`menu-${link.label}`}
                  className={clsx(
                    "absolute top-full left-1/2 pt-3 transition-[opacity,translate,visibility] duration-300 ease-out-expo",
                    isOpen ? "visible -translate-x-1/2 opacity-100" : "invisible -translate-x-1/2 translate-y-2 opacity-0",
                  )}
                >
                  <div className="rounded-2xl bg-white p-4 text-ink shadow-[0_20px_40px_rgba(0,0,0,0.25)]">
                    <div className="flex gap-2">
                      {link.groups.map((g, gi) => (
                        <ul key={gi} className={clsx("flex flex-col gap-0.5", link.groups!.length > 1 ? "w-[272px]" : "w-[300px]")}>
                          {g.label && <li className="px-3 py-1 font-sans text-xs leading-5 font-semibold tracking-[1.5px] text-brand uppercase">{g.label}</li>}
                          {g.items.map((c) => (
                            <li key={c.href}>
                              <Link
                                href={c.href}
                                aria-current={isActive(c.href) ? "page" : undefined}
                                className={clsx("block rounded-[10px] px-3 py-2.5 transition-colors hover:bg-mist", isActive(c.href) && "bg-mist")}
                              >
                                <span className="block font-display text-base leading-6">{c.label}</span>
                                {c.description && <span className="line-clamp-2 font-sans text-[13px] leading-[18px] font-light text-black/55">{c.description}</span>}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      ))}
                    </div>
                    {link.footer && (
                      <Link href={link.footer.href} className="mt-3 flex items-center gap-1.5 border-t border-black/8 px-3 pt-3 font-sans text-sm leading-5 font-bold hover:text-brand">
                        {link.footer.label} <span aria-hidden>→</span>
                      </Link>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        <div className="flex items-center gap-3">
          <div data-nav-item className="hidden sm:block">
            <Button href="/contact" data-enquire="">
              Enquire now
            </Button>
          </div>
          <button
            type="button"
            data-nav-item
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
            className="relative flex size-11 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur xl:hidden"
          >
            <span
              className={clsx(
                "absolute h-px w-5 bg-current transition-transform duration-300",
                open ? "rotate-45" : "-translate-y-1",
              )}
            />
            <span
              className={clsx(
                "absolute h-px w-5 bg-current transition-transform duration-300",
                open ? "-rotate-45" : "translate-y-1",
              )}
            />
          </button>
        </div>
      </nav>

      <div
        id="mobile-menu"
        ref={menuRef}
        hidden={!open}
        className="h-[calc(100svh-76px)] overflow-y-auto px-5 pt-6 pb-10 sm:px-8 xl:hidden"
      >
        <ul className="flex flex-col">
          {links.map((link) => (
            <li key={link.label} data-menu-item className="border-b border-white/15">
              <Link
                href={link.href}
                aria-current={isActive(link.href) ? "page" : undefined}
                onClick={() => setOpen(false)}
                className={clsx(
                  "block py-4 font-display text-3xl text-white",
                  itemActive(link) ? "font-normal" : "font-light text-white/80",
                )}
              >
                {link.label}
              </Link>
              {link.groups && (
                <ul className="-mt-1 flex flex-wrap gap-x-5 gap-y-2 pb-4">
                  {link.groups.flatMap((g) => g.items).map((c) => (
                    <li key={c.href}>
                      <Link
                        href={c.href}
                        onClick={() => setOpen(false)}
                        className={clsx("font-sans text-base leading-6", isActive(c.href) ? "text-brand" : "text-white/65 hover:text-white")}
                      >
                        {c.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
        <div data-menu-item className="mt-8 sm:hidden">
          <Button href="/contact" data-enquire="" onClick={() => setOpen(false)}>
            Enquire now
          </Button>
        </div>
      </div>
    </header>
  );
}
