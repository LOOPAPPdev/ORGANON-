import { Footer } from './layout/Footer';
import { Navbar } from './layout/Navbar';
import { FinalCta, Hero, Learn, Showcase, Splits, Video } from './sections';

/** Landing no layout da página de referência Muse: hero · showcase · 6 FeatureRows · vídeo · learn · CTA · footer. */
export function LandingPage() {
  return (
    <>
      <Navbar />
      <div id="main">
        <Hero />
        <Showcase />
        <Splits />
        <Video />
        <Learn />
        <FinalCta />
      </div>
      <Footer />
    </>
  );
}
