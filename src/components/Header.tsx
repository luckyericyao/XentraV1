"use client";

import { useEffect, useRef, useState } from "react";
import type { MouseEvent } from "react";
import { openMobileNavigation } from "@/lib/mobile-navigation";
import { getReadingHash, getReadingMarker } from "@/lib/reading-position";

type HeaderProps = {
  homeHref?: string;
  skipTargetId: string;
  exampleSlugs?: string[];
  navItems: { label: string; href: string }[];
  languageSwitch: { label: string; href: string; lang: string };
};

const triggerClass =
  "flex size-11 items-center justify-center rounded-md border border-[#2A2D33] text-[#F2EFE8] transition hover:border-[rgba(198,161,91,0.46)]";
const panelClass =
  "mobile-navigation-panel absolute left-4 right-4 top-[calc(100%+0.65rem)] z-50 max-h-[calc(100dvh-5.5rem)] overflow-y-auto rounded-lg border border-[rgba(198,161,91,0.2)] bg-[#101214]/98 shadow-[0_26px_80px_rgba(0,0,0,0.48)] md:hidden";

function isPlainMenuActivation(event: MouseEvent<HTMLAnchorElement>) {
  return !event.defaultPrevented && event.button === 0 &&
    !event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey;
}

function MenuIcon({ open = false }: { open?: boolean }) {
  return (
    <span className="relative block h-[14px] w-[16px]" aria-hidden="true">
      <span className={`absolute left-0 top-0 block h-px w-full border-t border-current transition ${open ? "translate-y-[6px] rotate-45" : ""}`} />
      <span className={`absolute left-0 top-[6px] block h-px w-full border-t border-current transition ${open ? "opacity-0" : ""}`} />
      <span className={`absolute left-0 top-[12px] block h-px w-full border-t border-current transition ${open ? "-translate-y-[6px] -rotate-45" : ""}`} />
    </span>
  );
}

export function Header({ homeHref = "#top", skipTargetId, navItems, languageSwitch, exampleSlugs }: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeHref, setActiveHref] = useState("");
  const [readingHash, setReadingHash] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const menuNavigationRef = useRef<HTMLDivElement>(null);
  const menuSessionRef = useRef<ReturnType<typeof openMobileNavigation> | null>(null);
  const isChinese = languageSwitch.lang === "en";
  const languageName = isChinese ? "English" : "中文";
  const navigationLabel = isChinese ? "主导航" : "Primary navigation";
  const fallbackLabel = isChinese ? "页面导航" : "Page navigation";
  const skipLabel = isChinese ? "跳到主要内容" : "Skip to content";
  const menuLabel = menuOpen
    ? isChinese
      ? "关闭导航"
      : "Close navigation"
    : isChinese
      ? "打开导航"
      : "Open navigation";

  useEffect(() => {
    headerRef.current?.setAttribute("data-navigation-ready", "");
  }, []);

  useEffect(() => {
    const button = menuButtonRef.current;
    const navigation = menuNavigationRef.current;

    if (!menuOpen || !button || !navigation) {
      return;
    }

    const session = openMobileNavigation({
      document,
      desktopViewport: window.matchMedia("(min-width: 48rem)"),
      button,
      navigation,
      onClose: () => setMenuOpen(false),
    });
    menuSessionRef.current = session;

    return () => {
      session.dispose();
      menuSessionRef.current = null;
    };
  }, [menuOpen]);

  useEffect(() => {
    const readingSections = Array.from(document.querySelectorAll<HTMLElement>(
      "main section[id], main [data-company-card][id], main .portfolio-chapter[id], main [data-reading-stop][id]",
    ));
    const overviewHeading = document.getElementById("companies-title");
    const contactHeading = document.getElementById("contact-title");
    const stackedCards = window.matchMedia("(width < 64rem)");
    const disclosures = readingSections.filter((section) => section instanceof HTMLDetailsElement);
    const readId = (section: HTMLElement) => {
      // Pass the chosen example through the language switch, even on a short screen.
      if (section.id === "model") {
        return section.querySelector(".model-case:target")?.id ?? section.id;
      }
      const expandedTarget = section instanceof HTMLDetailsElement && section.open
        ? section.querySelector<HTMLElement>("[data-reading-content][id]")
        : null;
      return expandedTarget?.id ?? section.id;
    };
    const sections = navItems
      .filter((item) => item.href.startsWith("#"))
      .map((item) => ({
        href: item.href,
        element: document.getElementById(item.href.slice(1)),
      }))
      .filter(
        (section): section is { href: string; element: HTMLElement } =>
          section.element instanceof HTMLElement,
      );

    const updateScrollState = () => {
      const root = document.documentElement;
      const anchorInset = Number.parseFloat(window.getComputedStyle(root).scrollPaddingTop);
      const readingMarker = getReadingMarker(
        window.innerHeight,
        window.scrollY,
        root.scrollHeight,
        anchorInset,
      );
      const marker = window.scrollY + readingMarker;
      let nextActiveHref = "";

      for (const section of sections) {
        const sectionTop =
          section.element.getBoundingClientRect().top + window.scrollY;

        if (sectionTop <= marker) {
          nextActiveHref = section.href;
        }
      }

      setActiveHref((current) =>
        current === nextActiveHref ? current : nextActiveHref,
      );
      const focusedDisclosure = disclosures.find((section) => {
        if (!section.contains(document.activeElement)) return false;
        const bounds = section.getBoundingClientRect();
        return bounds.top < window.innerHeight && bounds.bottom > (anchorInset || 0);
      });
      // A card below a visible overview title is part of the group, even
      // when the first row crosses the reading marker on a tall phone.
      const readingOverview = overviewHeading && overviewHeading.getBoundingClientRect().top >= anchorInset - 1;
      const selectedHash = focusedDisclosure
        ? `#${readId(focusedDisclosure)}`
        : readingSections.length ? getReadingHash(readingSections.flatMap((section) => {
            if (section.hasAttribute("data-company-card") && (readingOverview || !stackedCards.matches)) return [];
            // A tall screen can show the whole contact section at the scroll limit.
            // Its closed disclosure should not take over a language switch there.
            if (section.id === "directions" && section instanceof HTMLDetailsElement &&
              !section.open && !section.matches(":target") && contactHeading &&
              contactHeading.getBoundingClientRect().top >= anchorInset) return [];
            const bounds = section.getBoundingClientRect();
            return bounds.height > 0 ? [{ id: readId(section), top: bounds.top }] : [];
          }), readingMarker)
        : "";
      const nextReadingHash = selectedHash === "#top" && homeHref !== "#top" ? "" : selectedHash;
      setReadingHash((current) =>
        current === nextReadingHash ? current : nextReadingHash,
      );
      setScrolled((current) => {
        const nextScrolled = window.scrollY > 12;
        return current === nextScrolled ? current : nextScrolled;
      });
    };

    updateScrollState();
    window.addEventListener("scroll", updateScrollState, { passive: true });
    window.addEventListener("resize", updateScrollState);
    window.addEventListener("hashchange", updateScrollState);
    const disclosureEvents = ["toggle", "focusin"];
    for (const section of disclosures) {
      for (const event of disclosureEvents) section.addEventListener(event, updateScrollState);
    }

    return () => {
      window.removeEventListener("scroll", updateScrollState);
      window.removeEventListener("resize", updateScrollState);
      window.removeEventListener("hashchange", updateScrollState);
      for (const section of disclosures) {
        for (const event of disclosureEvents) section.removeEventListener(event, updateScrollState);
      }
    };
  }, [homeHref, navItems]);

  const languageTargets = exampleSlugs
    ? ["", "thesis", "companies", "model", "contact", ...exampleSlugs.map((slug) => `model-${slug}`)]
    : [""];

  return (
    <>
      <a
        href={`#${skipTargetId}`}
        data-skip-link
        data-navigation-background
        onKeyDown={(event) => {
          if (event.key === " " && !event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey) {
            event.preventDefault();
            event.currentTarget.click();
          }
        }}
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-md focus:border focus:border-[rgba(198,161,91,0.5)] focus:bg-[#101214] focus:px-4 focus:py-2.5 focus:text-sm focus:text-[#F2EFE8] focus:shadow-[0_12px_35px_rgba(0,0,0,0.36)]"
      >
        {skipLabel}
      </a>
      <header
        ref={headerRef}
        className={`site-header sticky top-0 z-50 border-b backdrop-blur-md ${
          scrolled
            ? "border-[rgba(42,45,51,0.92)] bg-[#070809]/92 shadow-[0_12px_35px_rgba(0,0,0,0.16)]"
            : "border-[rgba(42,45,51,0.58)] bg-[#070809]/62"
        }`}
      >
      <nav
        aria-label={navigationLabel}
        className="relative mx-auto flex h-[var(--site-header-height)] max-w-7xl items-center justify-between px-4 sm:px-8"
      >
        <a
          href={homeHref}
          data-touch-target
          data-navigation-background
          className="brand-link inline-flex min-h-11 items-center text-sm font-semibold uppercase tracking-[0.2em] text-[#F2EFE8]"
        >
          Xentra
        </a>
        <div className="ml-auto mr-8 hidden items-center gap-8 md:flex">
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              aria-current={activeHref === item.href ? "location" : undefined}
              className={`relative inline-flex min-h-11 min-w-11 items-center justify-center text-sm transition hover:text-[#F2EFE8] ${
                activeHref === item.href ? "text-[#F2EFE8]" : "text-[#A6A39A]"
              }`}
            >
              {item.label}
              {activeHref === item.href ? (
                <span
                  className="absolute bottom-1 left-1/2 h-px w-5 -translate-x-1/2 bg-[#C6A15B]"
                  aria-hidden="true"
                />
              ) : null}
            </a>
          ))}
        </div>
        <div className="mobile-header-actions flex items-center gap-2">
          {languageTargets.map((target) => (
            <a
              key={target}
              href={`${languageSwitch.href}${target ? `#${target}` : readingHash}`}
              data-section-language={target || undefined}
              data-navigation-background
              hrefLang={languageSwitch.lang}
              lang={languageSwitch.lang}
              aria-label={languageName}
              className="inline-flex min-h-11 min-w-[44px] items-center justify-center rounded-md border border-[rgba(198,161,91,0.18)] px-3 text-xs font-medium text-[#F2EFE8] transition hover:border-[#C6A15B] hover:text-[#C6A15B]"
            >
              {languageSwitch.label}
            </a>
          ))}
          <button
            type="button"
            ref={menuButtonRef}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            aria-label={menuLabel}
            title={menuLabel}
            onClick={() => {
              if (menuOpen) {
                menuSessionRef.current?.close();
              } else {
                setMenuOpen(true);
              }
            }}
            className={`mobile-navigation-trigger md:hidden ${triggerClass}`}
          >
            <MenuIcon open={menuOpen} />
          </button>
          <details
            className="mobile-navigation-fallback md:hidden"
            suppressHydrationWarning
            onKeyDown={(event) => {
              const disclosure = event.currentTarget;
              if (event.key !== "Escape" || !disclosure.open) return;
              event.preventDefault();
              disclosure.querySelector("summary")?.focus({ preventScroll: true });
              disclosure.open = false;
            }}
          >
            <summary
              aria-label={fallbackLabel}
              title={fallbackLabel}
              className={`mobile-navigation-summary cursor-pointer list-none ${triggerClass}`}
            >
              <MenuIcon />
            </summary>
            <div role="navigation" aria-label={fallbackLabel} className={panelClass}>
              <div className="grid p-2">
                {navItems.map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={(event) => {
                      if (!isPlainMenuActivation(event)) return;
                      const disclosure = event.currentTarget.closest("details");
                      if (!disclosure) return;
                      // Let the native jump use the open menu's anchor offset first.
                      requestAnimationFrame(() => { disclosure.open = false; });
                    }}
                    className="flex min-h-12 items-center border-b border-[#2A2D33] px-4 text-sm text-[#F2EFE8] last:border-b-0 hover:bg-[#17191D]"
                  >
                    {item.label}
                  </a>
                ))}
              </div>
            </div>
          </details>
        </div>
        <div
          id="mobile-navigation"
          ref={menuNavigationRef}
          aria-hidden={!menuOpen}
          inert={!menuOpen}
          className={`${panelClass} transition duration-300 ${
            menuOpen
              ? "visible translate-y-0 opacity-100"
              : "invisible -translate-y-2 opacity-0"
          }`}
        >
          <div className="grid p-2">
            {navItems.map((item, index) => (
              <a
                key={`mobile-${item.href}`}
                href={item.href}
                onClick={(event) => {
                  if (!isPlainMenuActivation(event)) return;

                  const destination = item.href.startsWith("#")
                    ? document.getElementById(item.href.slice(1))
                    : null;
                  menuSessionRef.current?.close(destination);
                }}
                aria-current={activeHref === item.href ? "location" : undefined}
                className={`flex min-h-12 items-center justify-between border-b border-[#2A2D33] px-4 text-sm transition last:border-b-0 hover:bg-[#17191D] hover:text-[#F2EFE8] ${
                  activeHref === item.href
                    ? "bg-[#17191D] text-[#F2EFE8]"
                    : "text-[#A6A39A]"
                }`}
              >
                <span className="flex items-center gap-3">
                  {activeHref === item.href ? (
                    <span
                      className="size-1.5 rounded-full bg-[#C6A15B]"
                      aria-hidden="true"
                    />
                  ) : null}
                  <span>{item.label}</span>
                </span>
                <span
                  className="text-[10px] tabular-nums text-[#B49459]"
                  aria-hidden="true"
                >
                  {String(index + 1).padStart(2, "0")}
                </span>
              </a>
            ))}
          </div>
        </div>
      </nav>
      </header>
      {menuOpen ? (
        <button
          type="button"
          aria-label={isChinese ? "关闭导航背景" : "Close navigation backdrop"}
          onClick={() => menuSessionRef.current?.close()}
          className="fixed inset-x-0 bottom-0 top-[var(--site-header-height)] z-40 bg-[#070809]/64 backdrop-blur-[2px] md:hidden"
        />
      ) : null}
    </>
  );
}
