import type { Metadata } from "next";
import { Events } from "../_components/Events";
import { MoveXBanner } from "../_components/MoveXBanner";
import { siteUrl } from "../_lib/siteUrl";

export const metadata: Metadata = {
  title: "Events — Move",
  description:
    "MoveX is happening soon. Strength, stamina and movement: The Movement Clan's challenge at Move, Basaveshwar Nagar, Bengaluru.",
  alternates: { canonical: `${siteUrl}/events` },
};

export default function EventsPage() {
  return (
    <>
      <MoveXBanner />
      <Events />
    </>
  );
}
