import { useDeviceProfile } from './hooks/useDeviceProfile';
import VisualScenes from './components/VisualScenes';
import ScrollController from './components/ScrollController';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import TextSections from './components/TextSections';
import AboutSection from './components/AboutSection';
import SolutionsSection from './components/SolutionsSection';
import ServicesSection from './components/ServicesSection';
import ContactSection from './components/ContactSection';

export default function App() {
  const profile = useDeviceProfile();

  return (
    <>
      <VisualScenes profile={profile} />
      <div className="grain" aria-hidden="true" />
      <div className="vignette" aria-hidden="true" />
      <Navbar />
      <main>
        {/* The cinematic film: a tall scroll track with a sticky caption layer. */}
        <section className="story" id="home" aria-label="AiMegos story">
          <div className="story__sticky">
            <Hero />
            <TextSections />
          </div>
        </section>

        <div className="content">
          <AboutSection />
          <SolutionsSection />
          <ServicesSection />
          <ContactSection />
        </div>
      </main>
      <ScrollController profile={profile} />
    </>
  );
}
