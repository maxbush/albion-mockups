import { getDictionary, type Locale } from "@/lib/i18n";

type Entry = {
  name: string;
  city: string;
  /** Local brand mark prepared from the institution's official logo, wordmark or heraldic crest. */
  crest: string;
};

const UNIVERSITIES: Entry[] = [
  { name: "Oxford", city: "Oxford", crest: "oxford.webp" },
  { name: "Imperial", city: "London", crest: "imperial.webp" },
  { name: "Warwick", city: "Coventry", crest: "warwick.webp" },
  { name: "UCL", city: "London", crest: "ucl.webp" },
  { name: "King's College", city: "London", crest: "kcl.webp" },
  { name: "Edinburgh", city: "Edinburgh", crest: "edinburgh.webp" },
  { name: "Bocconi", city: "Milan", crest: "bocconi.webp" },
  { name: "Bath", city: "Bath", crest: "bath.webp" },
  { name: "Oxford Brookes", city: "Oxford", crest: "oxford-brookes.webp" },
  { name: "Reading", city: "Reading", crest: "reading.webp" },
  { name: "Loughborough", city: "Loughborough", crest: "loughborough.webp" },
  { name: "CUNY", city: "New York", crest: "cuny.webp" },
  { name: "UC Riverside", city: "Riverside", crest: "uc-riverside.webp" },
  { name: "Nevada Reno", city: "Reno", crest: "nevada-reno.webp" },
  { name: "Temple", city: "Philadelphia", crest: "temple.webp" },
  { name: "Dartmouth", city: "Hanover", crest: "dartmouth.webp" },
];

const SCHOOLS: Entry[] = [
  { name: "NLCS Dubai", city: "Dubai", crest: "nlcs-dubai.webp" },
  { name: "NatMatSci", city: "Coventry", crest: "natmatsci.webp" },
  { name: "Fulham Prep", city: "London", crest: "fulham-prep.webp" },
  { name: "Canford", city: "Wimborne", crest: "canford.webp" },
  { name: "Windlesham House", city: "West Sussex", crest: "windlesham.webp" },
  { name: "Chandlings", city: "Oxford", crest: "chandlings.webp" },
  { name: "Oxford International", city: "Oxford", crest: "oxford-international.webp" },
  { name: "King's College School", city: "Wimbledon", crest: "kcs-wimbledon.webp" },
  { name: "Highgate", city: "London", crest: "highgate.webp" },
  { name: "Magdalen College School", city: "Oxford", crest: "magdalen-college-school.webp" },
  { name: "Brighton College", city: "Brighton", crest: "brighton-college.webp" },
  { name: "Harrow", city: "London", crest: "harrow.webp" },
  { name: "Radley College", city: "Abingdon", crest: "radley.webp" },
  { name: "Oxford High", city: "Oxford", crest: "oxford-high.webp" },
  { name: "d'Overbroeck's", city: "Oxford", crest: "doverbroecks.webp" },
  { name: "King's Canterbury", city: "Canterbury", crest: "kings-canterbury.webp" },
  { name: "Charterhouse", city: "Godalming", crest: "charterhouse.webp" },
  { name: "Marlborough College", city: "Marlborough", crest: "marlborough.webp" },
  { name: "St Edward's Oxford", city: "Oxford", crest: "st-edwards-oxford.webp" },
  { name: "Dragon School", city: "Oxford", crest: "dragon-school.webp" },
  { name: "Christ Church Cathedral", city: "Oxford", crest: "christ-church-cathedral.webp" },
  { name: "Abingdon School", city: "Abingdon", crest: "abingdon.webp" },
  { name: "Headington Rye", city: "Oxford", crest: "headington-rye.webp" },
];

/**
 * Four copies of the list per strip: each half of the track (two copies) is wider than any screen,
 * so the loop has no empty gap on large monitors. Spacing is a margin on every card (not a flex gap),
 * so the track is exactly twice one half and the -50% shift lands on the identical picture.
 */
const COPIES = 4;

function LogoStrip({ items, reverse = false, label }: { items: Entry[]; reverse?: boolean; label: string }) {
  const track = Array.from({ length: COPIES }, (_, copy) => items.map((s) => ({ ...s, copy }))).flat();
  return (
    <div>
      <p className="container-x mb-5 text-[12px] font-semibold tracking-[0.2em] text-ink-2/60 uppercase">{label}</p>
      <div className="strip-mask overflow-hidden">
        <ul className={`strip-track ${reverse ? "strip-track-rev" : ""}`} aria-label={label}>
          {track.map((s) => (
            <li
              key={`${s.name}-${s.copy}`}
              aria-hidden={s.copy > 0 ? true : undefined}
              className="strip-item flex h-[132px] w-[218px] shrink-0 flex-col border border-ink-2/15 bg-[#f1ede1] px-5 py-4"
            >
              <span className="flex h-[62px] items-center justify-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`/images/institutions/${s.crest}`}
                  alt=""
                  loading="lazy"
                  width={164}
                  height={62}
                  className="max-h-[62px] w-auto max-w-[164px] object-contain mix-blend-multiply"
                />
              </span>
              <span className="mt-3 text-center">
                <span className="block text-[13px] leading-tight font-medium text-ink-2">{s.name}</span>
                <span className="mt-1 block text-[10px] tracking-[0.16em] text-ink-2/55 uppercase">{s.city}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/** Where ALBION pupils and students study or have studied: two running strips of institution marks. */
export default function Offers({ lang }: { lang: Locale }) {
  const t = getDictionary(lang).offers;
  return (
    <section aria-labelledby="offers-title" className="tone-light py-[clamp(72px,10vw,132px)]">
      <div className="container-x">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-8" data-reveal>
          <div className="lg:col-span-7">
            <p className="label">{t.label}</p>
            <h2
              id="offers-title"
              className="mt-7 font-display text-[clamp(2.2rem,1.2rem+3.2vw,4.4rem)] leading-[1.02] font-light tracking-[-0.01em] text-ink-2"
            >
              {t.title} <span className="border-b-2 border-brass/70 pb-1">{t.titleEm}</span>
            </h2>
          </div>
          <p className="flex max-w-[44ch] flex-wrap items-center gap-2 text-[16px] leading-[1.7] text-ink-2/70 lg:col-span-4 lg:col-start-9">
            {t.lead}
          </p>
        </div>
      </div>
      <div className="mt-[clamp(40px,5vw,64px)] space-y-8" data-reveal>
        <LogoStrip items={UNIVERSITIES} label={t.universities} />
        <LogoStrip items={SCHOOLS} label={t.schools} reverse />
      </div>
    </section>
  );
}
