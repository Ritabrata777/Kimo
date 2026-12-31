import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MagneticButton } from './MagneticButton';
import { scrollToSection, usePrefersReducedMotion } from '../lib/motion';

gsap.registerPlugin(ScrollTrigger);

export function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const panelFloatRef = useRef<HTMLDivElement>(null);
  const mainFloatRef = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || reduced) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });

      tl.from('.hero-prompt', { y: 14, opacity: 0, duration: 0.6 })
        .from('.hero-word', { yPercent: 108, opacity: 0, duration: 0.85, stagger: 0.055 }, '-=0.35')
        .from('.hero-fade', { y: 18, opacity: 0, duration: 0.75, stagger: 0.08 }, '-=0.5')
        .from(
          '.hero-board',
          { y: 34, opacity: 0, scale: 0.96, duration: 1.05, stagger: 0.14, ease: 'power3.out' },
          '-=0.75'
        );

      if (copyRef.current) {
        gsap.to(copyRef.current, {
          yPercent: 12,
          opacity: 0.25,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        });
      }

      if (panelFloatRef.current && mainFloatRef.current) {
        gsap.to(panelFloatRef.current, {
          yPercent: -14,
          xPercent: -4,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        });
        gsap.to(mainFloatRef.current, {
          yPercent: -6,
          xPercent: 4,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        });
      }
    }, section);

    const stage = stageRef.current;
    if (!stage || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      return () => ctx.revert();
    }

    const rotXTo = gsap.quickTo(stage, 'rotationX', { duration: 0.6, ease: 'power3.out' });
    const rotYTo = gsap.quickTo(stage, 'rotationY', { duration: 0.6, ease: 'power3.out' });

    const onMove = (e: MouseEvent) => {
      const rect = section.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      rotYTo(nx * 9);
      rotXTo(-ny * 7);
    };
    const onLeave = () => {
      rotXTo(0);
      rotYTo(0);
    };

    section.addEventListener('mousemove', onMove, { passive: true });
    section.addEventListener('mouseleave', onLeave);

    return () => {
      section.removeEventListener('mousemove', onMove);
      section.removeEventListener('mouseleave', onLeave);
      ctx.revert();
    };
  }, [reduced]);

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="relative min-h-[100svh] bg-[#0b0b0c] pt-24 pb-12 sm:pt-28 lg:pt-24 flex flex-col justify-between"
    >
      <div className="mx-auto my-auto w-full max-w-[1440px] px-4 sm:px-8 lg:px-16">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-8">
          <div ref={copyRef} className="lg:col-span-6 max-w-[560px]">
            <p className="hero-prompt mb-4 font-mono text-[13px] tracking-[0.02em] text-[#d4ab5c]">
              kimo@rev-b1:~# whoami
            </p>

            <h1
              className="font-display font-medium tracking-[-0.03em] leading-[1.03] text-[#ecebe6]"
              style={{ fontSize: 'clamp(2.65rem, 5.8vw, 4.75rem)' }}
            >
              {['KIMO.', 'A pocket', 'music player', 'I routed', 'myself.'].map((chunk, i) => (
                <span key={i} className="inline-block overflow-hidden align-bottom mr-[0.22em]">
                  <span className="hero-word inline-block">
                    {i === 0 ? <span className="text-[#d4ab5c]">{chunk}</span> : chunk}
                  </span>
                </span>
              ))}
            </h1>

            <p className="hero-fade mt-5 max-w-[44ch] text-[16px] leading-[1.6] text-[#b4b2aa] sm:text-[17px]">
              Built around an ESP32-S3, microSD storage, and a TI TAD5212 headphone DAC. Two
              60 × 96 mm stacked PCBs separate the tactile front panel and 0.96″ OLED from the
              four-layer audio board below.
            </p>

            <div className="hero-fade mt-8 flex flex-wrap items-center gap-6">
              <MagneticButton
                onClick={() => scrollToSection('#apart', -56)}
                cursorText="APART"
                className="rounded-lg bg-[#ecebe6] px-5 py-3 text-[15px] font-medium text-[#0b0b0c] hover:bg-white"
              >
                Take it apart
              </MagneticButton>

              <button
                type="button"
                onClick={() => scrollToSection('#simulator', -56)}
                className="text-[15px] text-[#b4b2aa] underline decoration-[#8d8b84] underline-offset-[6px] transition-colors hover:text-[#ecebe6] hover:decoration-[#d4ab5c] cursor-pointer"
              >
                Press the buttons
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 flex items-center justify-center" style={{ perspective: '1200px' }}>
            <div
              ref={stageRef}
              onClick={() => scrollToSection('#apart', -56)}
              data-cursor="INSPECT"
              className="relative flex w-full max-w-[540px] cursor-pointer items-center justify-center py-4 will-change-transform"
              style={{ transformStyle: 'preserve-3d' }}
            >
              <div
                ref={mainFloatRef}
                className="hero-board relative ml-auto w-[60%] translate-x-[4%] translate-y-[4%]"
                style={{ transform: 'translateZ(-24px)' }}
              >
                <img
                  src="/assets/kimo/main-cutout.png"
                  width={681}
                  height={1069}
                  alt="KIMO B1 four-layer main electronics board cutout"
                  className="w-full h-auto drop-shadow-[0_32px_48px_rgba(0,0,0,0.85)]"
                />
              </div>

              <div
                ref={panelFloatRef}
                className="hero-board absolute left-[4%] top-[3%] w-[56%]"
                style={{ transform: 'translateZ(36px)' }}
              >
                <div className="relative">
                  <img
                    src="/assets/kimo/panel-cutout.png"
                    width={681}
                    height={1069}
                    alt="KIMO B1 front panel control board cutout"
                    className="w-full h-auto drop-shadow-[0_36px_54px_rgba(0,0,0,0.92)]"
                  />
                  <div className="absolute left-[22.5%] top-[27.5%] w-[55%] rounded-[4px] border border-[#2a2a2d] bg-[#040606] p-1.5 shadow-[0_12px_28px_rgba(0,0,0,0.85)]">
                    <img
                      src="/assets/kimo/oled.svg"
                      width={768}
                      height={384}
                      alt="0.96 inch 128 by 64 OLED screen mockup"
                      className="w-full h-auto rounded-[2px]"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto mt-6 w-full max-w-[1440px] px-4 sm:px-8 lg:px-16">
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#ecebe6]/10 pt-4 font-mono text-[12px] text-[#8d8b84]">
          <button
            type="button"
            onClick={() => scrollToSection('#intro', -56)}
            className="inline-flex items-center gap-2.5 text-[#b4b2aa] transition-colors hover:text-[#ecebe6] cursor-pointer"
          >
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#d4ab5c]" />
            <span>Scroll to explore hardware</span>
          </button>
          <span className="hidden sm:inline">
            Rev B1 · 60 × 96 × 17.2 mm · KiCad 10.0.8 · 0 ERC / 0 DRC
          </span>
        </div>
      </div>
    </section>
  );
}
