import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { GITHUB_URL } from '../data/kimoData';
import { MagneticButton } from './MagneticButton';
import { usePrefersReducedMotion } from '../lib/motion';

gsap.registerPlugin(ScrollTrigger);

const REPO_LINKS = [
  {
    title: 'Main Board KiCad Project',
    subtitle: 'Four-layer PCB, schematic PDF, BOM & GPIO map',
    href: `${GITHUB_URL}/tree/main/Main`,
  },
  {
    title: 'Front Panel KiCad Project',
    subtitle: 'Two-layer PCB, switch coordinates & OLED header',
    href: `${GITHUB_URL}/tree/main/Panel`,
  },
  {
    title: 'Electrical, Firmware & Assembly Docs',
    subtitle: 'Audio calculations, ESP-IDF pipeline plan & controls.h',
    href: `${GITHUB_URL}/tree/main/docs`,
  },
];

export function CtaFooter() {
  const sectionRef = useRef<HTMLElement>(null);
  const wordmarkRef = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || reduced) return;

    const ctx = gsap.context(() => {
      if (wordmarkRef.current) {
        gsap.from(wordmarkRef.current, {
          yPercent: 20,
          opacity: 0.15,
          duration: 0.85,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: wordmarkRef.current,
            start: 'top 92%',
          },
        });
      }
    }, section);

    return () => ctx.revert();
  }, [reduced]);

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden bg-[#0b0b0c] text-[#ecebe6] border-t border-[#ecebe6]/10 pt-24 pb-12 sm:pt-32"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-16">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-6">
            <p className="font-mono text-[13px] text-[#d4ab5c]">
              kimo@rev-b1:~# git clone Ritabrata777/Kimo
            </p>
            <h2 className="mt-2 font-display text-3xl font-medium tracking-[-0.025em] sm:text-5xl">
              Read on
            </h2>
            <p className="mt-4 max-w-[44ch] text-[16px] leading-[1.6] text-[#b4b2aa]">
              Full KiCad 10.0.8 sources, fabrication notes, and electrical calculations live in the
              repository. Built for learning and open-hardware review; Revision B1 is not yet
              released for manufacturing.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-6">
              <MagneticButton
                href={GITHUB_URL}
                target="_blank"
                rel="noreferrer"
                cursorText="GITHUB"
                className="rounded-lg bg-[#ecebe6] px-5 py-3 text-[15px] font-medium text-[#0b0b0c] hover:bg-white"
              >
                Open Ritabrata777/Kimo
              </MagneticButton>

              <a
                href={`${GITHUB_URL}/blob/main/docs/Electrical.md`}
                target="_blank"
                rel="noreferrer"
                className="text-[15px] text-[#b4b2aa] underline decoration-[#8d8b84] underline-offset-[6px] transition-colors hover:text-[#ecebe6] hover:decoration-[#d4ab5c]"
              >
                Electrical review ↗
              </a>
            </div>
          </div>

          <div className="lg:col-span-6 border-b border-[#ecebe6]/10">
            {REPO_LINKS.map((link) => (
              <a
                key={link.title}
                href={link.href}
                target="_blank"
                rel="noreferrer"
                data-cursor="OPEN"
                className="group flex items-baseline justify-between gap-4 border-t border-[#ecebe6]/10 py-4 transition-colors"
              >
                <div>
                  <div className="font-display text-lg font-medium text-[#ecebe6] transition-colors group-hover:text-[#d4ab5c]">
                    {link.title}
                  </div>
                  <div className="mt-0.5 font-mono text-[12px] text-[#8d8b84]">
                    {link.subtitle}
                  </div>
                </div>
                <span className="font-mono text-sm text-[#8d8b84] transition-transform group-hover:translate-x-0.5 group-hover:text-[#d4ab5c]">
                  ↗
                </span>
              </a>
            ))}
          </div>
        </div>

        <div
          ref={wordmarkRef}
          aria-hidden="true"
          className="select-none pt-14 pb-8 text-center font-display font-bold tracking-[-0.05em] text-[#ecebe6]/95 leading-[0.82]"
          style={{ fontSize: 'clamp(4.5rem, 21vw, 18rem)' }}
        >
          KIMO
        </div>

        <footer className="flex flex-col gap-3 border-t border-[#ecebe6]/10 pt-7 font-mono text-[12px] text-[#8d8b84] sm:flex-row sm:items-center sm:justify-between">
          <div>KIMO · Revision B1 · ESP32-S3-MINI-1 · TI TAD5212</div>
          <div className="flex flex-wrap items-center gap-5">
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noreferrer"
              className="hover:text-[#d4ab5c] transition-colors"
            >
              github.com/Ritabrata777/Kimo
            </a>
            <span>© 2026 KIMO Open Hardware</span>
          </div>
        </footer>
      </div>
    </section>
  );
}
