import Link from "@/lib/navlink";
import Image from "next/image";
import siteImages from "@/data/site-images.json";
import { revealDelay } from "@/lib/css";
import { getDictionary, type Locale } from "@/lib/i18n";
import { path } from "@/lib/site";

const leadership = [
  { name: "Anfisa Bashkirova", nameRu: "Анфиса Башкирова", shown: true },
  { name: "Altynay Yeshmatova", nameRu: "Алтынай Ешматова", shown: true },
  { name: "William Knox", nameRu: "Уильям Нокс" },
  { name: "Vladimir Ivanov-Krymskiy", nameRu: "Владимир Иванов-Крымский", shown: true },
  { name: "Jonathan Mintram", nameRu: "Джонатан Минтрэм" },
  { name: "Anastasia Kraevskaya", nameRu: "Анастасия Краевская" },
];

export default function Team({ lang }: { lang: Locale }) {
  const t = getDictionary(lang).team;
  const leaders = leadership
    .map((p, i) => ({ name: lang === "ru" ? p.nameRu : p.name, role: t.roles[i], shown: p.shown }))
    .filter((p) => p.shown);
  const groupAlt = lang === "ru" ? "Команда ALBION в офисе в Оксфорде" : "The ALBION team at the Oxford office";
  return (
    <section aria-labelledby="team-title" className="bg-ink-2 py-[clamp(52px,12vw,168px)]">
      <div className="container-x grid gap-16 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-[calc(var(--header-h)+40px)]" data-reveal>
            <p className="label">{t.label}</p>
            <p className="mt-10 font-display text-[clamp(6rem,3rem+11vw,12rem)] leading-[0.8] font-light tracking-[-0.035em] text-brass">
              150+
            </p>
            <p className="mt-7 max-w-[20ch] text-[14px] leading-[1.5] font-medium tracking-[0.16em] text-cream/85 uppercase">
              {t.cap}
            </p>
            <h2
              id="team-title"
              className="mt-12 font-display text-[clamp(2rem,1.2rem+2.4vw,3.4rem)] leading-[1.04] font-light tracking-[-0.01em]"
            >
              <span className="lowercase">{t.title} {t.titleEm}</span>
            </h2>
            <p className="mt-6 max-w-[46ch] text-[16px] leading-[1.7] text-cream/80">{t.lead}</p>

            <div className="mt-10" data-reveal>
              <p className="label">{t.resultsLabel}</p>
              <dl className="mt-5 border-t border-cream/15">
                {t.results.map((r) => (
                  <div key={r.cap} className="flex flex-wrap items-center justify-between gap-4 border-b border-cream/15 py-4">
                    <dd className="font-display text-[24px] font-light text-brass">{r.n}</dd>
                    <dt className="text-[15px] text-cream/85">{r.cap}</dt>
                  </div>
                ))}
              </dl>
            </div>

            <div className="mt-10 flex flex-wrap gap-x-8 gap-y-4 text-[15px]">
              <Link href={path(lang, "team")} className="link-hair link-hair-soft">
                {t.linkTeam}
              </Link>
              <Link href={path(lang, "results")} className="link-hair link-hair-soft">
                {t.linkResults}
              </Link>
              <Link href={path(lang, "reviews")} className="link-hair link-hair-soft">
                {t.linkTestimonials}
              </Link>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 lg:col-start-7">
          <p className="label" data-reveal>
            {t.leadershipAria}
          </p>
          <figure className="mt-6" data-reveal>
            <div
              className="relative overflow-hidden bg-[#f3efe3] shadow-[0_22px_50px_-28px_rgba(0,0,0,0.75)]"
              style={{ aspectRatio: "907 / 756" }}
            >
              <Image
                src={siteImages.team_group_photo}
                alt={groupAlt}
                fill
                sizes="(min-width: 1024px) 42vw, 100vw"
                className="object-cover object-[center_35%] brightness-[0.91] contrast-[0.96] sepia-[0.16]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 shadow-[inset_0_0_90px_rgba(15,21,34,0.24)]"
              />
            </div>
          </figure>

          <ul className="mt-8 grid gap-x-4 gap-y-6 sm:grid-cols-2" aria-label={t.leadershipAria}>
            {leaders.map((person, i) => (
              <li key={person.name} className="border-t border-cream/12 pt-3" data-reveal style={revealDelay(i * 70)}>
                <p className="text-[14px] leading-snug font-medium text-cream/90">{person.name}</p>
                <p className="mt-1 text-[12px] leading-snug text-cream/70">{person.role}</p>
              </li>
            ))}
          </ul>

          <div className="mt-12" data-reveal>
            <Link href={path(lang, "tutors")} className="link-hair link-hair-soft">
              {t.linkTutors}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
