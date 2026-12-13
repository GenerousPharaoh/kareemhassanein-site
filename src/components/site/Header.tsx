'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { MouseEvent } from 'react';
import { FEATURED, MORE, NAV, PRIMARY, SITE } from '@/content/site';
import { stillUrl } from '@/components/media/Picture';
import { prefersReducedMotion } from '@/lib/useReducedMotion';
import { getLenis } from './SmoothScroll';
import { Mark } from './Mark';
import { MotionControl } from './MotionControl';
import styles from './Header.module.css';

// These small scenes use the same source material as the homepage.
// Defer the illustrations until the visitor reaches the menu control.
function ProjectArt({ slug }: { slug: typeof FEATURED[number]['slug'] }) {
  if (slug === 'kinetikare') {
    return (
      <span className={styles.book}>
        {['menu', 'art'].map(side => (
          <Image key={side} src={`/identity/intro/atlas/${side}-shoulder.webp`} alt="" width={720} height={840}
            unoptimized loading="eager" draggable={false} />
        ))}
      </span>
    );
  }
  if (slug === 'techniques-combat') {
    return (
      <span className={styles.glove}>
        <Image src="/objects/techniques-combat.webp" alt="" width={750} height={600}
          unoptimized loading="eager" draggable={false} />
      </span>
    );
  }
  return (
    <span className={styles.phones}>
      {['applications', 'role', 'home-hero'].map(name => (
        <Image key={name} src={stillUrl(`/work-media/folio/${name}--phone`, 390)} alt=""
          width={390} height={844} unoptimized loading="eager" draggable={false} />
      ))}
    </span>
  );
}

function Arrow() {
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 20 20" fill="none">
      <path d="M4 16 16 4M4 4h12v12" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

type Phase = 'closed' | 'open' | 'closing';

export function Header({ lightTops = [] }: { lightTops?: string[] }) {
  const pathname = usePathname();
  const [phase, setPhase] = useState<Phase>('closed');
  const open = phase === 'open';
  const menuVisible = phase !== 'closed';
  // The route reveal owns the handoff, including dismissal of the menu.
  // (Adjusting state during render, not in an effect.)
  const [routeSeen, setRouteSeen] = useState(pathname);
  if (routeSeen !== pathname) {
    setRouteSeen(pathname);
    if (phase !== 'closed') setPhase('closed');
  }
  // Let the browser fetch and decode project art as soon as there is intent.
  // The hidden sheet stays out of layout and the accessibility tree.
  const [artRequested, requestArt] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const brand = useRef<HTMLAnchorElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const sheet = useRef<HTMLDivElement>(null);

  const close = useCallback((returnFocus = false) => {
    setPhase((p) => (p === 'open' ? 'closing' : p));
    if (returnFocus) menuButton.current?.focus({ preventScroll: true });
  }, []);

  // iOS Safari shows :active (every pressed state on the site) only when a touch listener exists;
  // one passive, empty listener for the whole document is enough and cannot delay scrolling.
  useEffect(() => {
    const noop = () => {};
    document.addEventListener('touchstart', noop, { passive: true });
    return () => document.removeEventListener('touchstart', noop);
  }, []);

  // Keep the same navigation within reach while reading. A small buffer
  // prevents the header background flickering at the top of a page.
  useEffect(() => {
    let on = false;
    const onScroll = () => {
      const next = on ? window.scrollY > 4 : window.scrollY > 12;
      if (next !== on) {
        on = next;
        setScrolled(next);
      }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // The header takes the colours of whatever passes under it: ivory type over the dark stage and
  // client grounds, dark type over ivory paper. Sections say which they are with .paper, .night or
  // data-theme; the default is the dark stage.
  const [theme, setTheme] = useState<'dark' | 'light'>(() => (lightTops.includes(pathname) ? 'light' : 'dark'));
  // When the reel's stage changes colour, the header's colours change as slowly as the stage does
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    let t = 0;
    const onStage = () => {
      setSlow(true);
      window.clearTimeout(t);
      t = window.setTimeout(() => setSlow(false), 1000);
    };
    window.addEventListener('stagechange', onStage);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('stagechange', onStage);
    };
  }, []);
  useLayoutEffect(() => {
    let frame = 0;
    let hold = 0;
    let applied: 'dark' | 'light' | null = null;
    const measure = (): 'dark' | 'light' => {
      const header = document.querySelector('body > header');
      const y = (header?.getBoundingClientRect().height ?? 72) / 2;
      const x = window.innerWidth / 2;
      const under = document.elementsFromPoint(x, y).find((el) => !el.closest('body > header'));
      // An open menu makes main inert, which excludes its surfaces from hit testing.
      // Geometry still identifies the incoming sheet while that menu is being dismissed.
      const host = under?.closest('[data-theme], .paper, .night') ??
        [...document.querySelectorAll<HTMLElement>('main [data-theme], main .paper, main .night, body > footer')].reverse().find((el) => {
          const box = el.getBoundingClientRect();
          return box.width > 0 && box.left <= x && box.right > x && box.top <= y && box.bottom > y && getComputedStyle(el).visibility !== 'hidden';
        });
      const t = host?.getAttribute('data-theme') ?? (host?.classList.contains('paper') ? 'light' : 'dark');
      return t === 'light' ? 'light' : 'dark';
    };
    const apply = (t: 'dark' | 'light') => {
      window.clearTimeout(hold);
      hold = 0;
      applied = t;
      setTheme(t);
    };
    // On arrival the header takes its colours at once.
    const read = () => {
      frame = 0;
      apply(measure());
    };
    // While the page scrolls, a change of ground has to last a moment before the header follows: a thin
    // strip between two sheets passing underneath would otherwise turn it over and straight back.
    const follow = () => {
      frame = 0;
      const t = measure();
      if (t === applied) {
        window.clearTimeout(hold);
        hold = 0;
      } else if (!hold) hold = window.setTimeout(() => apply(measure()), 110);
    };
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(follow);
    };
    read();
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    window.addEventListener('stagechange', queue);
    window.addEventListener('route-capture', read);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(hold);
      window.removeEventListener('scroll', queue);
      window.removeEventListener('resize', queue);
      window.removeEventListener('stagechange', queue);
      window.removeEventListener('route-capture', read);
    };
  }, [pathname]);

  // While open: the page behind cannot scroll or take focus, focus stays in the menu, Escape closes it,
  // and switching to the full navigation bar restores the page.
  useLayoutEffect(() => {
    if (!menuVisible) return;
    const root = document.documentElement;
    const before = { overflow: root.style.overflow, gutter: root.style.scrollbarGutter };
    // Only reserve a gutter if this browser was already showing one.
    if (window.innerWidth > root.clientWidth) root.style.scrollbarGutter = 'stable';
    root.style.overflow = 'hidden';
    const lenis = getLenis();
    const resumeScroll = !!lenis && !lenis.isStopped;
    lenis?.stop();
    const behind = [document.getElementById('main'), document.querySelector<HTMLElement>('body > footer')].filter((el): el is HTMLElement => !!el);
    behind.forEach((el) => el.setAttribute('inert', ''));
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        close(true);
        return;
      }
      if (e.key !== 'Tab' || !sheet.current || !menuButton.current) return;
      // The close button and the menu's links form one loop.
      const controls = sheet.current.querySelectorAll<HTMLElement>('a[href], button');
      const items = [menuButton.current, ...Array.from(controls).filter(el => el.getClientRects().length)];
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    const wide = window.matchMedia('(min-width: 960px)');
    const onWide = () => {
      if (!wide.matches) return;
      const focused = document.activeElement;
      const menuHadFocus = focused === menuButton.current || !!(focused && sheet.current?.contains(focused));
      setPhase('closed');
      if (menuHadFocus) brand.current?.focus({ preventScroll: true });
    };
    document.addEventListener('keydown', onKey);
    wide.addEventListener('change', onWide);
    return () => {
      root.style.overflow = before.overflow;
      root.style.scrollbarGutter = before.gutter;
      const currentLenis = getLenis();
      if (resumeScroll || currentLenis !== lenis) currentLenis?.start();
      behind.forEach((el) => el.removeAttribute('inert'));
      document.removeEventListener('keydown', onKey);
      wide.removeEventListener('change', onWide);
    };
  }, [menuVisible, close]);

  useLayoutEffect(() => {
    if (!open) return;
    // This also covers reopening during the short close, while the scroll lock is still held.
    const panel = sheet.current!;
    panel.scrollTop = 0;
    panel.querySelector<HTMLElement>('a[href]')?.focus({ preventScroll: true });
    // Changing the motion preference inside the open menu must not replay its entrance.
    if (prefersReducedMotion()) return;
    panel.dataset.arriving = '';
    const timer = window.setTimeout(() => { delete panel.dataset.arriving; }, 680);
    return () => {
      window.clearTimeout(timer);
      delete panel.dataset.arriving;
    };
  }, [open]);

  // The exit normally ends on the sheet's own animationend; this is the backstop (and the whole
  // exit for reduced motion, where there is no animation).
  useEffect(() => {
    if (phase !== 'closing') return;
    // The surface exits over 220ms; allow a short margin if animationend is interrupted.
    const t = window.setTimeout(() => setPhase('closed'), prefersReducedMotion() ? 0 : 320);
    return () => window.clearTimeout(t);
  }, [phase]);

  // Only a change of route will dismiss the menu through the page transition.
  const onSheetClick = (e: MouseEvent<HTMLElement>) => {
    const a = (e.target as Element).closest('a');
    if (a && (a.protocol === 'mailto:' || new URL(a.href).pathname === pathname)) close(true);
  };

  const current = (href: string) => {
    if (pathname === href) return 'page';
    if (href !== '/' && pathname.startsWith(href + '/')) return 'location';
    return undefined;
  };

  return (
    <header
      className={styles.header}
      data-home={pathname === '/' || undefined}
      data-scrolled={scrolled || undefined}
      data-open={menuVisible || undefined}
      data-theme={theme}
      data-slow={slow || undefined}
    >
      <a href="#main" className={styles.skip} inert={menuVisible}>
        Skip to content
      </a>
      <div className={`container ${styles.inner}`}>
        <Link ref={brand} data-home-link href="/" className={styles.mark} aria-label={`${SITE.name}, home`} tabIndex={menuVisible ? -1 : undefined} onClick={onSheetClick}>
          <span className={styles.symbol}><Mark /></span>
          <span className={styles.markLine} aria-hidden="true">
            {SITE.descriptor}
          </span>
        </Link>
        <nav className={styles.nav} aria-label="Main">
          {NAV.map((item) => (
            <Link key={item.href} href={item.href} className={styles.link} aria-current={current(item.href)}>
              {item.label}
            </Link>
          ))}
        </nav>
        {pathname !== '/' && <MotionControl compact className={styles.motion} />}
        <Link href={SITE.bookingHref} className={styles.cta} data-track="header-book" aria-current={pathname.startsWith('/book') ? 'page' : undefined}>
          Book a call<Arrow />
        </Link>
        <button
          ref={menuButton}
          type="button"
          className={styles.menuButton}
          aria-expanded={open}
          aria-controls="site-menu"
          onPointerEnter={() => requestArt(true)}
          onFocus={() => requestArt(true)}
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => open ? close(true) : setPhase('open')}
        >
          <span className={styles.menuLabel} aria-hidden="true">{open ? 'Close' : 'Menu'}</span>
          <span className={styles.menuIcon} aria-hidden="true">
            <span />
            <span />
          </span>
        </button>
        <noscript>
          <details className={styles.fallbackMenu}>
            <summary className={styles.fallbackToggle}>Menu</summary>
            <nav className={styles.fallbackNav} aria-label="Main navigation">
              {[...PRIMARY, ...MORE].map((item) => (
                <a key={item.href} href={item.href} aria-current={current(item.href)}>{item.label}</a>
              ))}
              <a href={SITE.bookingHref} className={styles.fallbackCta} data-track="menu-book">Book a 20-minute call</a>
            </nav>
          </details>
        </noscript>
      </div>
      <div
        id="site-menu"
        data-lenis-prevent
        ref={sheet}
        className={styles.sheet}
        data-phase={phase}
        hidden={phase === 'closed'}
        inert={phase === 'closing'}
        onAnimationEnd={(e) => {
          if (e.target === e.currentTarget && phase === 'closing') setPhase('closed');
        }}
      >
        <nav aria-label="Menu" className={`container ${styles.sheetNav}`} onClick={onSheetClick}>
          <div className={styles.index}>
            <div className={styles.primary}>
              {PRIMARY.map(({ href, label }) => (
                <Link key={href} href={href} prefetch={false} className={styles.sheetLink}
                  aria-current={current(href)}>
                  <span>{label}</span>
                </Link>
              ))}
            </div>
            <div className={styles.secondary}>
              {MORE.map(({ href, label }) => (
                <Link key={href} href={href} prefetch={false} aria-current={current(href)}>
                  {label}
                </Link>
              ))}
            </div>
          </div>
          <div className={styles.projects} role="group" aria-label="Selected work">
            <p className={styles.heading} aria-hidden="true">Selected work</p>
            <div className={styles.plates}>
              {FEATURED.map(({ slug, name, detail }) => (
                <Link key={slug} data-project-link={slug} href={`/work/${slug}`} prefetch={false}
                  className={styles.project} aria-current={pathname === `/work/${slug}` ? 'page' : undefined}>
                  <span className={styles.frame}>
                    {(menuVisible || artRequested) && <ProjectArt slug={slug} />}
                  </span>
                  <span className={styles.label}>
                    <span>{name}<Arrow /></span>
                    <small>{detail}</small>
                  </span>
                </Link>
              ))}
            </div>
          </div>
          <div className={styles.sheetFoot}>
            <Link href={SITE.bookingHref} prefetch={false} className={styles.sheetCta} data-track="menu-book"
              aria-current={current(SITE.bookingHref)}>
              Book a 20-minute call<Arrow />
            </Link>
            <a href={`mailto:${SITE.email}`} className={styles.email}>
              <span className="sr-only">Write to me</span>
              <span>{SITE.email}</span>
              <small>{SITE.reply}</small>
            </a>
            <MotionControl className={styles.setting} />
          </div>
        </nav>
      </div>
    </header>
  );
}
