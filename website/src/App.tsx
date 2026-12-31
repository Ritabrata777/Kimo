import { CustomCursor } from './components/CustomCursor';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { ProductIntro } from './components/ProductIntro';
import { StackTeardown3D } from './components/StackTeardown3D';
import { HorizontalFeatures } from './components/HorizontalFeatures';
import { InteractiveSimulator } from './components/InteractiveSimulator';
import { ArchitectureSection } from './components/ArchitectureSection';
import { CtaFooter } from './components/CtaFooter';
import { useLenisScrollSync, usePrefersReducedMotion } from './lib/motion';

export function App() {
  const reduced = usePrefersReducedMotion();
  useLenisScrollSync(!reduced);

  return (
    <div className="relative min-h-screen bg-[#0b0b0c] text-[#ecebe6]">
      <CustomCursor />
      <Navbar />
      <main>
        <Hero />
        <ProductIntro />
        <StackTeardown3D />
        <HorizontalFeatures />
        <InteractiveSimulator />
        <ArchitectureSection />
      </main>
      <CtaFooter />
    </div>
  );
}

export default App;
