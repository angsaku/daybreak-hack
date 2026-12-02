import Interactions from "@/components/Interactions";
import { IconSprite } from "@/components/ui";
import {
  Cta, Faq, Footer, Hero, Hook, Judges, Nav, Prizes, Schedule, Sponsors, Stages, Sunrise, Tracks,
} from "@/components/sections";

export default function Home() {
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <IconSprite />
      <Nav />
      <main id="main">
        <Hero />
        <Hook />
        <Stages />
        <Tracks />
        <Prizes />
        <Sunrise />
        <Schedule />
        <Judges />
        <Sponsors />
        <Faq />
        <Cta />
      </main>
      <Footer />
      <Interactions />
    </>
  );
}
