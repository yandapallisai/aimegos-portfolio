import { lazy, Suspense } from 'react';
import { useDeviceProfile } from './hooks/useDeviceProfile';
import { usePath } from './utils/router';
import { PAGES } from './content/pages';
import VisualScenes from './components/VisualScenes';
import ScrollController from './components/ScrollController';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import TextSections from './components/TextSections';
import WhatWeDoSection from './components/WhatWeDoSection';
import ServicesSection from './components/ServicesSection';
import DiagnosticSection from './components/DiagnosticSection';
import HowWeWorkSection from './components/HowWeWorkSection';
import AboutSection from './components/AboutSection';
import FaqSection from './components/FaqSection';
import ContactSection from './components/ContactSection';
import SubPage from './components/SubPage';

const LegalPage = lazy(() => import('./components/LegalPage'));
const LEGAL = ['/privacy-policy/', '/cookie-policy/'];

function HomePage({ profile }) {
  return (
    <>
      <VisualScenes profile={profile} />
      <main>
        {/* The cinematic film: a tall scroll track with a sticky caption layer. */}
        <section className="story" id="home" aria-label="AiMegos story">
          <div className="story__sticky">
            <Hero />
            <TextSections />
          </div>
        </section>

        <div className="content">
          <WhatWeDoSection />
          <ServicesSection />
          <DiagnosticSection />
          <HowWeWorkSection />
          <AboutSection />
          <FaqSection />
          <ContactSection />
        </div>
      </main>
      <ScrollController profile={profile} />
    </>
  );
}

export default function App() {
  const profile = useDeviceProfile();
  const path = usePath();
  const page = PAGES[path];

  let view = <HomePage key="home" profile={profile} />;
  if (page) view = <SubPage key={path} page={page} path={path} profile={profile} />;
  if (LEGAL.includes(path)) view = <LegalPage key={path} path={path} />;

  return (
    <>
      <div className="grain" aria-hidden="true" />
      <div className="vignette" aria-hidden="true" />
      <Navbar path={path} />
      <Suspense fallback={<main className="subpage" style={{ minHeight: '100vh' }} />}>{view}</Suspense>
    </>
  );
}
