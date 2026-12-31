import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Menu, X } from 'lucide-react';
import { GITHUB_URL } from '../data/kimoData';
import { scrollToSection, usePrefersReducedMotion } from '../lib/motion';

const NAV_ITEMS = [
  { label: 'Overview', href: '#intro' },
  { label: 'Inside', href: '#apart' },
  { label: 'Engineering', href: '#features' },
  { label: 'Try it', href: '#simulator' },
  { label: 'Specs', href: '#architecture' },
];

export function Navbar() {
  const progressRef = useRef<HTMLDivElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (progressRef.current) {
        gsap.fromTo(
          progressRef.current,
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: document.documentElement,
              start: 'top top',
              end: 'bottom bottom',
              scrub: 0.2,
            },
          }
        );
      }
    });

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    const drawer = drawerRef.current;
    if (!drawer) return;

    if (reduced) {
      drawer.style.display = menuOpen ? 'flex' : 'none';
      return;
    }

    if (menuOpen) {
      gsap.set(drawer, { display: 'flex' });
      gsap.fromTo(
        drawer,
        { clipPath: 'inset(0% 0% 100% 0%)', opacity: 0 },
        { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1, duration: 0.4, ease: 'power3.out' }
      );
      gsap.fromTo(
        drawer.querySelectorAll('.drawer-link'),
        { y: 20, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.36, stagger: 0.05, delay: 0.08, ease: 'power3.out' }
      );
    } else {
      gsap.to(drawer, {
        clipPath: 'inset(0% 0% 100% 0%)',
        opacity: 0,
        duration: 0.26,
        ease: 'power2.in',
        onComplete: () => {
          gsap.set(drawer, { display: 'none' });
          ScrollTrigger.refresh();
        },
      });
    }
  }, [menuOpen, reduced]);

  const handleNavClick = (href: string) => {
    setMenuOpen(false);
    const offset = href === '#apart' || href === '#features' ? 0 : -56;
    scrollToSection(href, offset);
  };

  return (
    <>
      <a
        href="#intro"
        onClick={(e) => {
          e.preventDefault();
          handleNavClick('#intro');
        }}
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[120] focus:rounded focus:bg-[#d4ab5c] focus:px-3 focus:py-1.5 focus:text-xs focus:font-mono focus:text-[#0b0b0c]"
      >
        Skip to content
      </a>

      <header className="fixed top-0 left-0 right-0 z-50 h-14 border-b border-[#ecebe6]/10 bg-[#0b0b0c]/92 backdrop-blur-md">
        <div
          ref={progressRef}
          aria-hidden="true"
          className="absolute bottom-0 left-0 right-0 h-[1.5px] origin-left scale-x-0 bg-[#d4ab5c]"
        />

        <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between px-4 sm:px-8 lg:px-16">
          <a
            href="#hero"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('#hero');
            }}
            className="group flex items-center gap-2 text-[#ecebe6]"
          >
            <span className="font-mono text-[15px] font-medium tracking-[0.04em]">kimo</span>
            <span
              aria-hidden="true"
              className="inline-block h-[15px] w-[8px] bg-[#d4ab5c] transition-opacity duration-200 group-hover:opacity-75"
            />
          </a>

          <nav aria-label="Primary" className="hidden md:flex items-center gap-7">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(item.href);
                }}
                className="text-[14px] text-[#b4b2aa] transition-colors duration-150 hover:text-[#ecebe6]"
              >
                {item.label}
              </a>
            ))}
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noreferrer"
              data-cursor="GITHUB"
              className="text-[14px] text-[#d4ab5c] transition-colors duration-150 hover:text-[#ecebe6]"
            >
              GitHub
            </a>
          </nav>

          <button
            type="button"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
            className="inline-flex md:hidden h-9 w-9 items-center justify-center rounded border border-[#ecebe6]/15 text-[#ecebe6] hover:border-[#d4ab5c]"
          >
            {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </header>

      <div
        ref={drawerRef}
        style={{ display: 'none' }}
        className="fixed inset-0 z-40 flex-col justify-between bg-[#0b0b0c] px-6 pt-24 pb-10 md:hidden"
      >
        <div className="flex flex-col gap-5">
          <div className="font-mono text-[12px] text-[#d4ab5c]">
            kimo@rev-b1:~# ls sections/
          </div>
          {NAV_ITEMS.map((item, idx) => (
            <button
              key={item.href}
              type="button"
              onClick={() => handleNavClick(item.href)}
              className="drawer-link flex items-baseline justify-between border-b border-[#ecebe6]/10 pb-3.5 text-left"
            >
              <span className="font-display text-3xl font-medium tracking-tight text-[#ecebe6]">
                {item.label}
              </span>
              <span className="font-mono text-xs text-[#8d8b84]">0{idx + 1}</span>
            </button>
          ))}
        </div>

        <div className="drawer-link flex flex-col gap-3">
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-between rounded-lg bg-[#ecebe6] px-4 py-3 text-sm font-medium text-[#0b0b0c]"
          >
            <span>Ritabrata777/Kimo on GitHub</span>
            <span className="font-mono text-xs">↗</span>
          </a>
          <p className="font-mono text-[11px] text-[#8d8b84]">
            60 × 96 mm · ESP32-S3-MINI-1 · TI TAD5212 · KiCad 10.0.8
          </p>
        </div>
      </div>
    </>
  );
}
