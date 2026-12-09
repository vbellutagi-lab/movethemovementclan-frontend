import { About } from "./_components/About";
import { Coaches } from "./_components/Coaches";
import { CursorGlow } from "./_components/CursorGlow";
import { Contact } from "./_components/Contact";
import { Gallery } from "./_components/Gallery";
import { Hero } from "./_components/Hero";
import { MoveXBanner } from "./_components/MoveXBanner";
import { Plans } from "./_components/Plans";
import { Reviews } from "./_components/Reviews";
import { SessionTypes } from "./_components/SessionTypes";
import { SyncStrip } from "./_components/SyncStrip";

export default function LandingPage() {
  return (
    <>
      <CursorGlow />
      <MoveXBanner href="/events" />
      <Hero />
      <SyncStrip />
      <SessionTypes />
      <About />
      <Coaches />
      <Gallery />
      <Reviews />
      <Plans />
      <Contact />
    </>
  );
}
