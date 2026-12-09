import { CalendarDays, MapPin } from "lucide-react";
import { client } from "../data/client";
import { WhatsAppIcon } from "./SocialIcons";

const tba = (v: string) => (v === "TBA" ? "Announced soon" : v);

export function Events() {
  const { events, centre } = client;
  const wa = centre.whatsapp.replace(/[^\d]/g, "");

  return (
    <section className="mvSection mv-max" id="events">
      <div className="head">
        <span className="move-label">{events.eyebrow}</span>
        <h2>{events.title}</h2>
        <div className="rule" />
        <p className="lead">{events.lead}</p>
      </div>

      {events.upcoming.map((ev) => {
        const msg = `Hi Move, I'd like to register interest for ${ev.name}. Please keep me posted.`;
        return (
          <article className="eventCard" key={ev.slug} id={ev.slug}>
            <div className="eventMain">
              <span className="eventStatus">{ev.status}</span>
              <h3>{ev.name}</h3>
              <p className="eventTag">{ev.tagline}</p>
              <p className="eventSummary">{ev.summary}</p>
              <div className="eventPillars">
                {ev.pillars.map((p) => (
                  <span key={p}>{p}</span>
                ))}
              </div>
            </div>
            <div className="eventAside">
              <div className="eventMeta">
                <span>
                  <CalendarDays size={16} /> {tba(ev.date)}
                </span>
                <span>
                  <MapPin size={16} /> {tba(ev.venue)}
                </span>
              </div>
              <a
                className="mvBtn primary block"
                href={`https://wa.me/${wa}?text=${encodeURIComponent(msg)}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <WhatsAppIcon size={16} /> Register interest
              </a>
            </div>
          </article>
        );
      })}
    </section>
  );
}
