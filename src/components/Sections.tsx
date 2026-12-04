import Image from "next/image";
import { site, type Locale } from "@/data/site";
import { t } from "@/lib/i18n";
import { Countdown } from "./Countdown";
import { GallerySlider } from "./GallerySlider";
import { GiftList } from "./GiftList";
import { HeroVideo } from "./HeroVideo";
import { MediaFrame } from "./MediaFrame";
import { MessageForm } from "./MessageForm";
import { SectionHeading, Stripes } from "./SectionHeading";
import { StoryToggle } from "./StoryToggle";
import { VideoPlayer } from "./VideoPlayer";

type P = { lang: Locale };

export function Hero({ lang }: P) {
  const { hero, couple, wedding } = site;
  return (
    <section id="inicio" className="hero">
      <div className="hero__stripe hero__stripe--left" aria-hidden="true" />
      <div className="hero__stripe hero__stripe--right" aria-hidden="true" />
      <div className="container hero__grid">
        <div className="hero__text">
          <p className="eyebrow">
            {wedding.city} · {t(wedding.dateLong, lang)}
          </p>
          <h1 className="hero__names">
            <span>{couple.first}</span>
            <span className="hero__amp">&amp;</span>
            <span>{couple.second}</span>
          </h1>
          <p className="hero__venue">{wedding.venue}</p>
          <Countdown lang={lang} />
          <a href="#rsvp" className="btn btn--solid">
            {t(hero.cta, lang)}
          </a>
        </div>

        <div className="hero__visual">
          <div className="arch">
            <HeroVideo lang={lang} />
          </div>
        </div>
      </div>
    </section>
  );
}

export function Story({ lang }: P) {
  const { story } = site;
  return (
    <section id="historia" className="section">
      <div className="container">
        <StoryToggle eyebrow={t(story.eyebrow, lang)} title={t(story.title, lang)}>
        <ol className="timeline">
          {story.timeline.map((item, i) => (
            <li key={i} className={`timeline__item ${i % 2 ? "timeline__item--right" : ""}`}>
              <div className="timeline__card" data-reveal={i % 2 ? "left" : "right"}>
                <h3 className="timeline__title">{t(item.title, lang)}</h3>
                {item.text.map((p, j) => (
                  <p key={j}>{t(p, lang)}</p>
                ))}
              </div>
              <div className={`timeline__node ${item.stamp === site.couple.initials ? "timeline__node--mono" : ""}`} data-reveal="zoom">
                <Image src={item.stamp} alt="" width={140} height={140} />
              </div>
              {item.image && (
                <figure className="timeline__photo" data-reveal={i % 2 ? "right" : "left"}>
                  <MediaFrame media={item.image} lang={lang} sizes="(max-width: 900px) 90vw, 40vw" />
                </figure>
              )}
            </li>
          ))}
        </ol>

        <p className="story__closing" data-reveal>
          {t(story.closing, lang)}
        </p>
        </StoryToggle>
      </div>
    </section>
  );
}

/** Abaixo das faixas verdes: "De tantos lugares, aqui.", a árvore e os selos de cartão postal. */
export function Intro({ lang }: P) {
  const { intro } = site;
  return (
    <section className="intro" aria-label={intro.lettering.alt}>
      <div className="container">
        <Image src={intro.lettering.src} alt={intro.lettering.alt} width={520} height={520} className="intro__lettering" data-reveal="fade" />
        <div className="intro__scene">
          <Image src={intro.tree.src} alt={t(intro.tree.alt, lang)} width={intro.tree.width} height={intro.tree.height} sizes="(max-width: 900px) 100vw, 900px" className="intro__tree" data-reveal="fade" />
          {/* O selo de flor saiu: os outros mantêm as posições 2, 3 e 4 */}
          {intro.stamps.map((stamp, i) => (
            <Image key={stamp} src={stamp} alt="" width={200} height={200} className={`intro__stamp intro__stamp--${i + 2}`} data-reveal="zoom" />
          ))}
        </div>
      </div>
    </section>
  );
}

export function Week({ lang }: P) {
  const { week } = site;
  return (
    <section id="semana" className="section section--night">
      <div className="container">
        <SectionHeading eyebrow={t(week.eyebrow, lang)} title={t(week.title, lang)} intro={t(week.intro, lang)} />
        <div className="week">
          {week.events.map((ev, i) => (
            <article key={i} className={`week__card ${ev.highlight ? "week__card--highlight" : ""}`} data-reveal style={{ "--reveal-delay": `${i * 120}ms` } as React.CSSProperties}>
              <p className="eyebrow">{t(ev.day, lang)}</p>
              <p className="week__weekday">{t(ev.weekday, lang)}</p>
              <h3 className="week__title">{t(ev.title, lang)}</h3>
              <p>{t(ev.text, lang)}</p>
            </article>
          ))}
        </div>
        <p className="note">{t(week.note, lang)}</p>
      </div>
    </section>
  );
}

export function Gallery({ lang }: P) {
  return (
    <section id="galeria" className="section section--flush">
      <div className="container">
        <SectionHeading eyebrow={t(site.gallery.eyebrow, lang)} title={t(site.gallery.title, lang)} />
      </div>
      <div data-reveal="fade">
        <GallerySlider lang={lang} />
      </div>
    </section>
  );
}

export function VideoSection({ lang }: P) {
  const { video } = site;
  return (
    <section id="video" className="section section--green">
      <div className="container container--narrow">
        <Image src="/brand/te-amo-mais-lettering.png" alt="" width={360} height={360} className="video__lettering" aria-hidden="true" data-reveal="fade" />
        <SectionHeading eyebrow={t(video.eyebrow, lang)} title={t(video.title, lang)} />
        <div data-reveal="zoom">
          <VideoPlayer lang={lang} />
        </div>
      </div>
    </section>
  );
}

export function Details({ lang }: P) {
  const { details } = site;
  const { dressCode } = details;
  return (
    <section id="detalhes" className="section">
      <div className="container">
        <SectionHeading eyebrow={t(details.eyebrow, lang)} title={t(details.title, lang)} intro={t(details.date, lang)} script />
        <div className="details">
          {details.items.map((item, i) => {
            const time = t(item.time, lang);
            const pending = time === t(site.pending, lang);
            return (
              <article key={i} className="card card--venue" data-reveal style={{ "--reveal-delay": `${i * 150}ms` } as React.CSSProperties}>
                <p className="eyebrow">{t(item.label, lang)}</p>
                <h3 className="card__place">{t(item.place, lang)}</h3>
                <p className={`card__time ${pending ? "card__time--pending" : ""}`}>{time}</p>
                {item.map && (
                  <a href={item.map} target="_blank" rel="noreferrer" className="link">
                    {t(details.mapLabel, lang)}
                  </a>
                )}
              </article>
            );
          })}

          <article className="card card--info" data-reveal>
            <p className="eyebrow">{t(details.guests.label, lang)}</p>
            {details.guests.text.map((p, i) => (
              <p key={i} className="card__note">
                {t(p, lang)}
              </p>
            ))}
          </article>

          {/* Renda de ponta a ponta da tela, repetida na horizontal */}
          <div className="lace" aria-hidden="true" data-reveal="fade" style={{ backgroundImage: `url(${details.divider.src})` }} />

          <article className="card card--wide" data-reveal>
            <p className="eyebrow">{t(dressCode.label, lang)}</p>
            <h3 className="card__place">
              <span className="card__place-label">{t(dressCode.valueLabel, lang)}</span> {t(dressCode.value, lang)}
            </h3>
            {dressCode.text.map((p, i) => (
              <p key={i} className="card__note">
                {t(p, lang)}
              </p>
            ))}
            <Image
              src={dressCode.image.src}
              alt={t(dressCode.image.alt, lang)}
              width={dressCode.image.width}
              height={dressCode.image.height}
              sizes="(max-width: 900px) 90vw, 760px"
              className="dress-code__image"
            />
          </article>
        </div>
      </div>
    </section>
  );
}

export function Travel({ lang }: P) {
  const { travel } = site;
  return (
    <section id="viagem" className="section section--paper">
      <div className="container container--narrow">
        <SectionHeading eyebrow={t(travel.eyebrow, lang)} title={t(travel.title, lang)} intro={t(travel.intro, lang)} />
        <div className="accordion">
          {travel.items.map((item, i) => (
            <details key={i} className="accordion__item" data-reveal style={{ "--reveal-delay": `${i * 100}ms` } as React.CSSProperties}>
              <summary>
                <span>
                  <span className="accordion__title">{t(item.title, lang)}</span>
                  <span className="eyebrow">{t(item.subtitle, lang)}</span>
                </span>
                <span className="accordion__icon" aria-hidden="true" />
              </summary>
              <div className="accordion__body">
                {item.body.map((p, j) => (
                  <p key={j}>{t(p, lang)}</p>
                ))}
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Transport({ lang }: P) {
  const { transport } = site;
  return (
    <section id="transporte" className="section">
      <div className="container container--narrow">
        <SectionHeading eyebrow={t(transport.eyebrow, lang)} title={t(transport.title, lang)} />
        <dl className="rows rows--large" data-reveal>
          {transport.items.map((item, i) => (
            <div key={i}>
              <dt>{t(item.label, lang)}</dt>
              <dd>{t(item.value, lang)}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

export function Accommodation({ lang }: P) {
  const { accommodation: acc } = site;
  return (
    <section id="hospedagem" className="section section--paper">
      <div className="container">
        <SectionHeading eyebrow={t(acc.eyebrow, lang)} title={t(acc.title, lang)} />
        {acc.hotels.length === 0 ? (
          <dl className="rows rows--large rows--narrow" data-reveal>
            <div>
              <dt>{t(acc.label, lang)}</dt>
              <dd>{t(site.pending, lang)}</dd>
            </div>
          </dl>
        ) : (
          <div className="hotels">
            {acc.hotels.map((hotel, i) => (
              <article key={hotel.name} className="card hotel-card" data-reveal style={{ "--reveal-delay": `${(i % 3) * 120}ms` } as React.CSSProperties}>
                <Image
                  src={hotel.image.src}
                  alt={hotel.image.alt}
                  width={hotel.image.width}
                  height={hotel.image.height}
                  sizes="(max-width: 700px) 90vw, (max-width: 1100px) 45vw, 360px"
                  className="hotel-card__image"
                />
                <p className="eyebrow">{hotel.area}</p>
                <h3 className="hotel-card__name">{hotel.name}</h3>
                <p className="hotel-card__address">{hotel.address}</p>
                <a href={hotel.link} target="_blank" rel="noopener noreferrer" className="btn btn--solid btn--small">
                  {t(acc.cta, lang)} ↗
                </a>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export function Message({ lang }: P) {
  const { message } = site;
  return (
    <section id="recado" className="section">
      <div className="container container--narrow">
        <SectionHeading eyebrow={t(message.eyebrow, lang)} title={t(message.title, lang)} />
        <div className="envelope" data-reveal>
          <div className="envelope__back" aria-hidden="true" />
          <div className="envelope__letter message">
            {message.text.map((p, i) => (
              <p key={i}>{t(p, lang)}</p>
            ))}
            <p className="message__signature">{t(message.signature, lang)}</p>
          </div>
          <div className="envelope__front" aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}

export function Guestbook({ lang }: P) {
  const { guestbook } = site;
  return (
    <section id="mensagens" className="section">
      <div className="container container--narrow">
        <SectionHeading eyebrow={t(guestbook.eyebrow, lang)} title={t(guestbook.title, lang)} />
        <div data-reveal>
          <MessageForm lang={lang} />
        </div>
      </div>
    </section>
  );
}

export function Rsvp({ lang }: P) {
  const { rsvp, couple, wedding } = site;
  return (
    <section id="rsvp" className="section section--night">
      <div className="container">
        <div className="invite" data-reveal="zoom">
          <Image src={couple.monogram} alt={`${couple.names} · ${wedding.dateShort}`} width={220} height={289} className="invite__monogram" />
          <p className="eyebrow">{t(rsvp.eyebrow, lang)}</p>
          <h2 className="heading__title">{t(rsvp.title, lang)}</h2>
          {site.links.rsvp ? (
            <a href={site.links.rsvp} target="_blank" rel="noreferrer" className="btn btn--solid">
              {t(rsvp.cta, lang)}
            </a>
          ) : (
            <p className="pending">{t(site.pending, lang)}</p>
          )}
        </div>
      </div>
    </section>
  );
}

export function Gifts({ lang }: P) {
  const { gifts } = site;
  return (
    <section id="presentes" className="section">
      <div className="container center">
        <SectionHeading eyebrow={t(gifts.eyebrow, lang)} title={t(gifts.title, lang)} />
        <p className="gifts-intro" data-reveal>
          {t(gifts.intro, lang)}
        </p>
        {site.links.gifts ? (
          <a href={site.links.gifts} className="btn" data-reveal>
            {t(gifts.cta, lang)}
          </a>
        ) : (
          <GiftList lang={lang} />
        )}
        <div className="gifts-pix" data-reveal>
          <h3 className="gifts-pix__title">{t(gifts.pix.title, lang)}</h3>
          <p>{t(gifts.pix.text, lang)}</p>
          <p className="gifts-pix__key">Pix: {gifts.pix.key}</p>
        </div>
      </div>
    </section>
  );
}

export function Footer({ lang }: P) {
  const { couple, wedding, footer } = site;
  return (
    <footer className="footer">
      <Stripes />
      <div className="container footer__inner" data-reveal="fade">
        <p className="footer__names">{couple.names}</p>
        <p className="eyebrow">
          {wedding.city} · {wedding.dateShort}
        </p>
        <p className="footer__hashtag">{couple.hashtag}</p>
        <nav className="footer__nav" aria-label="Footer">
          {site.nav.map((item) => (
            <a key={item.id} href={`#${item.id}`}>
              {t(item.label, lang)}
            </a>
          ))}
        </nav>
        <p className="footer__note">{t(footer.note, lang)}</p>
        <div className="footer__links">
          {footer.credits.map((item) => (
            <a key={item.url} href={item.url} target="_blank" rel="noreferrer">
              {t(item.label, lang)}
            </a>
          ))}
        </div>
        <p className="footer__credits">
          © 2027 {couple.names}. {t(footer.rights, lang)}
        </p>
      </div>
    </footer>
  );
}
