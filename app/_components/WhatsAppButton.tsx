"use client";

import { client } from "../data/client";
import { trackContact } from "./MetaPixel";
import { WhatsAppIcon } from "./SocialIcons";

export function WhatsAppButton() {
  const digits = client.centre.whatsapp.replace(/[^\d]/g, "");
  return (
    <a
      href={`https://wa.me/${digits}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Move on WhatsApp"
      className="mvWhatsApp"
      onClick={() => trackContact("whatsapp")}
    >
      <WhatsAppIcon size={28} />
    </a>
  );
}
