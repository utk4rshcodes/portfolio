import { MotionConfig } from 'framer-motion';
import { About } from './components/About';
import { CompetitiveProgramming } from './components/CompetitiveProgramming';
import { Contact } from './components/Contact';
import { CoffeeRingWatermark } from './components/Doodles';
import { EditStudioModal } from './components/EditStudioModal';
import { Footer } from './components/Footer';
import { Hero } from './components/Hero';
import { FlightProgressTrack } from './components/MotionPrimitives';
import { Navbar } from './components/Navbar';
import { OpenSource } from './components/OpenSource';
import { Projects } from './components/Projects';

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="bg-graph-paper relative min-h-screen text-[var(--ink)]">
        {/* Faint organic paper texture */}
        <div
          className="bg-paper-grain pointer-events-none fixed inset-0 -z-10"
          aria-hidden="true"
        />

        {/* Authentic notebook left red margin line + binder hole punches (desktop xl+) */}
        <div
          className="pointer-events-none fixed inset-y-0 left-0 z-10 hidden w-16 flex-col items-center justify-around border-r border-[var(--margin-line)] xl:flex"
          aria-hidden="true"
        >
          <div className="notebook-hole" />
          <div className="notebook-hole" />
          <div className="notebook-hole" />
          <div className="notebook-hole" />
        </div>

        {/* Subtle desk coffee-ring watermark tucked on the right edge */}
        <div
          className="pointer-events-none fixed -right-24 top-[48%] -z-10 hidden lg:block"
          aria-hidden="true"
        >
          <CoffeeRingWatermark className="h-72 w-72" />
        </div>

        {/* Right-margin paper-plane scroll progress track */}
        <FlightProgressTrack />

        <Navbar />

        <main>
          <Hero />
          <Projects />
          <OpenSource />
          <CompetitiveProgramming />
          <About />
          <Contact />
        </main>

        <Footer />
        <EditStudioModal />
      </div>
    </MotionConfig>
  );
}
