import Link from "@/lib/navlink";
import PageBand from "@/components/pages/PageBand";
import EnquiryForm from "@/components/forms/EnquiryForm";
import { BlockGroup } from "@/components/content/Blocks";
import TutorsSection from "@/components/tutors/TutorsSection";
import { crumbsFor, pageByUrl, siloOf, type Block, type ContentPageData } from "@/lib/content";
import { allReviews, googleRating } from "@/lib/reviews";
import { organizationJsonLd } from "@/lib/seo";
import { getDictionary, type Locale } from "@/lib/i18n";
import { CONTACT, REVIEW_LINKS } from "@/lib/site";
import { TUTOR_BLOCKS } from "@/lib/tutors";

const strip = (s: string) => s.replace(/<[^>]+>/g, "");

const fmtDate = (iso: string, lang: Locale) =>
  new Intl.DateTimeFormat(lang === "ru" ? "ru-RU" : "en-GB", { day: "numeric", month: "long", year: "numeric" }).format(new Date(iso));

function blogPostOf(url: string): boolean {
  const segs = url.split("/").filter(Boolean);
  return (segs[0] === "blog" && segs.length === 2) || (segs[0] === "ru" && segs[1] === "blog" && segs.length === 3);
}

/** Split blocks into sections at `hr` markers. */
function sections(blocks: Block[]): Block[][] {
  const out: Block[][] = [[]];
  for (const b of blocks) {
    if (b.type === "hr") out.push([]);
    else out[out.length - 1].push(b);
  }
  return out.filter((s) => s.length);
}

function JsonLd({ page, homeLabel }: { page: ContentPageData; homeLabel: string }) {
  const base = "https://albion-consult.com";
  const visualCrumbs = crumbsFor(page, homeLabel);
  const crumbs = visualCrumbs.map((c, i) => ({
    "@type": "ListItem",
    position: i + 1,
    name: c.label,
    ...(c.href ? { item: `${base}${c.href}` } : {}),
  }));
  const graph: object[] = [
    organizationJsonLd(),
    { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: crumbs },
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: page.title,
      description: page.description,
      url: `${base}${page.url}`,
      inLanguage: page.lang === "ru" ? "ru" : "en-GB",
      isPartOf: { "@type": "WebSite", name: "ALBION Oxford", url: base },
    },
  ];
  if (blogPostOf(page.url) && page.datePublished) {
    graph.push({
      "@context": "https://schema.org",
      "@type": "Article",
      headline: strip(page.h1),
      description: page.description,
      url: `${base}${page.url}`,
      inLanguage: page.lang === "ru" ? "ru" : "en-GB",
      datePublished: page.datePublished,
      dateModified: page.dateModified || page.datePublished,
      author: { "@type": "Organization", name: "ALBION Oxford", url: base },
      publisher: { "@type": "Organization", name: "ALBION Oxford", url: base },
    });
  }
  if (page.url === "/team/" || page.url === "/ru/komanda/") {
    const people = [
      { name: "Anfisa Bashkirova", honors: "MSc (Oxon)", jobTitle: "Co-founder and Head of Individual Tuition", image: "/images/team/team-anfisa-bashkirova.webp" },
      { name: "Altynay Yeshmatova", honors: "LLM", jobTitle: "Co-founder and Head of Guardianship", image: "/images/team/team-altynay-yeshmatova.webp" },
      { name: "Vladimir Ivanov-Krymskiy", honors: "MSc", jobTitle: "Head of Business Development", image: "/images/team/team-vladimir-ivanov-krymskiy.webp" },
      { name: "William Knox", honors: "MA, MLitt, MSc", jobTitle: "Academic Director", image: "/images/team/team-william-knox.webp" },
      { name: "Jonathan Mintram", honors: "BA (Hons), CELTA", jobTitle: "Head of Tutor Recruitment", image: "/images/team/team-jonathan-mintram.webp" },
      { name: "Anastasia Kraevskaya", honors: "", jobTitle: "Education Consultant", image: "/images/team/team-anastasia-kraevskaya.webp" },
    ];
    for (const p of people) {
      graph.push({
        "@context": "https://schema.org",
        "@type": "Person",
        name: p.honors ? `${p.name}, ${p.honors}` : p.name,
        jobTitle: p.jobTitle,
        image: `${base}${p.image}`,
        worksFor: { "@type": "Organization", name: "ALBION Oxford", url: base },
      });
    }
  }
  const faqForSchema = page.faqItems.filter((f) => strip(f.a.join(" ")).trim().length > 0);
  if (page.hasFaq && faqForSchema.length >= 2) {
    graph.push({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faqForSchema.map((f) => ({
        "@type": "Question",
        name: strip(f.q),
        acceptedAnswer: { "@type": "Answer", text: strip(f.a.join(" ")) },
      })),
    });
  }
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(graph) }} />;
}

const FORM_PAGES: Record<Locale, Set<string>> = {
  en: new Set(["/apply/"]),
  ru: new Set(["/ru/anketa/"]),
};
const CONTACT_PAGES: Record<Locale, Set<string>> = {
  en: new Set(["/contact/"]),
  ru: new Set(["/ru/kontakty/"]),
};
const REVIEW_PAGES: Record<Locale, Set<string>> = {
  en: new Set(["/reviews/"]),
  ru: new Set(["/ru/otzyvy/"]),
};

const PILLAR_STATS: Record<Locale, { n: string; cap: string }[]> = {
  ru: [
    { n: "96%", cap: "учеников получают место в выбранной школе" },
    { n: "100%", cap: "клиентов — оффер минимум от одного вуза Russell Group" },
    { n: "3 из 4", cap: "кандидатов доходят до интервью в Оксбридж" },
    { n: "150+", cap: "преподавателей в разных часовых поясах" },
    { n: "20+ лет", cap: "опыта в британском образовании" },
  ],
  en: [
    { n: "96%", cap: "of pupils win a place at a chosen school" },
    { n: "100%", cap: "of clients receive at least one Russell Group offer" },
    { n: "3 in 4", cap: "of candidates reach the Oxbridge interview" },
    { n: "150+", cap: "tutors across time zones" },
    { n: "20+ years", cap: "of experience in British education" },
  ],
};

function StatsStrip({ lang }: { lang: Locale }) {
  return (
    <section className="tone-light border-b border-ink-2/10">
      <div className="container-x grid grid-cols-2 gap-x-8 gap-y-5 py-8 sm:grid-cols-3 lg:grid-cols-5">
        {PILLAR_STATS[lang].map((s) => (
          <p key={s.n} className="text-[13px] leading-[1.5] text-ink-2/75">
            <b className="block font-display text-[clamp(1.5rem,1.2rem+0.8vw,2rem)] leading-tight font-light text-ink-2">{s.n}</b>
            {s.cap}
          </p>
        ))}
      </div>
    </section>
  );
}

export default function ContentPage({ page }: { page: ContentPageData }) {
  const lang = page.lang;
  const dict = getDictionary(lang);
  const crumbs = crumbsFor(page, dict.slugPage.homeCrumb);
  const secs = sections(page.blocks);
  const parent = page.parent ? pageByUrl(page.parent) : undefined;
  const eyebrow = (parent ? strip(parent.h1) : siloOf(page)) ?? "ALBION";
  const showForm = FORM_PAGES[lang].has(page.url);
  const showContact = CONTACT_PAGES[lang].has(page.url);
  const showReviews = REVIEW_PAGES[lang].has(page.url);
  const tutorBlock = TUTOR_BLOCKS[page.url];
  const isBlogPost = blogPostOf(page.url);
  const pillar = page.children.length > 0;
  const segs = page.url.split("/").filter(Boolean).slice(lang === "ru" ? 1 : 0);
  const sectionArt: Record<string, string> = {
    "chastnye-shkoly": "/images/band-schools.webp",
    "private-schools": "/images/band-schools.webp",
    "postuplenie-v-universitety": "/images/band-university-kings.webp",
    "university-admissions": "/images/band-university-kings.webp",
    "executive-obrazovanie": "/images/band-executive-said.webp",
    "executive-education": "/images/band-executive-said.webp",
    "letnie-shkoly": "/images/band-summer-sport.webp",
    "summer-schools": "/images/band-summer-sport.webp",
    repetitory: "/images/band-tutors-radcliffe.webp",
    tutors: "/images/band-tutors-radcliffe.webp",
    "akademicheskaya-otsenka": "/images/band-schools.webp",
    assessment: "/images/band-schools.webp",
    "yazykovaya-podgotovka": "/images/band-summer.webp",
    "language-preparation": "/images/band-summer.webp",
    "domashnee-obuchenie": "/images/band-tutors.webp",
    blog: "/images/band-blog-cloister.webp",
    sobytiya: "/images/band-events-rowing.webp",
    events: "/images/band-events-rowing.webp",
    resursy: "/images/band-resources-quad.webp",
    resources: "/images/band-resources-quad.webp",
    gidy: "/images/band-resources-quad.webp",
    guides: "/images/band-resources-quad.webp",
  };
  const bandArt =
    segs[1] === "opeka" || segs[1] === "guardianship"
      ? "/images/band-guardianship-garden.webp"
      : segs[1] === "ssha" || segs[1] === "usa"
        ? "/images/band-usa-harvard.webp"
        : sectionArt[segs[0]];
  const artFocus: Record<string, string> = { "/images/band-events-rowing.webp": "50% 22%" };
  const toc = secs.flatMap((blocks, si) =>
    blocks.flatMap((b, bi) => (b.type === "h2" ? [{ id: `s${si}-${bi}`, text: strip(b.text) }] : [])),
  );

  return (
    <>
      <JsonLd page={page} homeLabel={dict.slugPage.homeCrumb} />
      <PageBand
        crumbs={crumbs}
        eyebrow={eyebrow}
        title={<span dangerouslySetInnerHTML={{ __html: page.h1 }} />}
        lead={strip(page.lead)}
        variant={pillar ? "pillar" : "compact"}
        focus={bandArt ? artFocus[bandArt] : undefined}
        cta={showForm ? undefined : { label: dict.consultCta.cta, href: lang === "ru" ? "/ru/anketa/" : "/apply/" }}
        art={bandArt}
      />
      {pillar && <StatsStrip lang={lang} />}

      <section className="tone-light pt-[clamp(48px,7vw,88px)] pb-[clamp(64px,9vw,120px)]">
        <div className="container-x grid gap-14 lg:grid-cols-12">
          {toc.length >= 3 && (
            <details className="group border border-ink-2/15 bg-white/40 lg:hidden [&_summary::-webkit-details-marker]:hidden">
              <summary className="flex cursor-pointer list-none items-baseline justify-between gap-6 px-5 py-4">
                <span className="label">{lang === "ru" ? "На этой странице" : "On this page"}</span>
                <span aria-hidden="true" className="shrink-0 font-display text-[20px] leading-none text-brass transition-transform duration-300 group-open:rotate-45">
                  +
                </span>
              </summary>
              <ul className="space-y-1 border-t border-ink-2/12 px-5 py-4">
                {toc.map((t) => (
                  <li key={t.id}>
                    <a href={`#${t.id}`} className="block py-1.5 text-[14.5px] leading-snug text-ink-2/80 transition-colors hover:text-ink-2">
                      {t.text}
                    </a>
                  </li>
                ))}
              </ul>
            </details>
          )}
          <article className="lg:col-span-7 xl:col-span-7">
            {isBlogPost && page.datePublished && (
              <p className="mb-8 text-[13px] tracking-wide text-ink-2/55">
                {lang === "ru" ? "Опубликовано" : "Published"}:{" "}
                <time dateTime={page.datePublished}>{fmtDate(page.datePublished, lang)}</time>
                {page.dateModified && page.dateModified !== page.datePublished && (
                  <>
                    {" · "}
                    {lang === "ru" ? "обновлено" : "updated"}:{" "}
                    <time dateTime={page.dateModified}>{fmtDate(page.dateModified, lang)}</time>
                  </>
                )}
              </p>
            )}
            {secs.map((blocks, i) => (
              <div
                key={i}
                className={`${i ? "mt-[clamp(40px,5vw,64px)]" : ""} ${i % 2 === 1 ? "border border-ink-2/12 bg-white/50 p-[clamp(20px,3vw,36px)]" : ""}`}
              >
                <BlockGroup blocks={blocks} idPrefix={`s${i}`} lang={lang} />
              </div>
            ))}
            {showContact && (
              <div className="mt-10 border border-ink-2/15 p-[clamp(20px,3vw,32px)]" data-reveal>
                <p className="label">{lang === "ru" ? "Контакты" : "Contact"}</p>
                <div className="mt-6 space-y-3 text-[16px] leading-[1.7] text-ink-2/85">
                  <p>
                    <a className="link-hair" href={CONTACT.phoneHref}>{CONTACT.phone}</a>
                  </p>
                  <p>
                    <a className="link-hair" href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
                  </p>
                  <p>{CONTACT.address}</p>
                </div>
              </div>
            )}
            {showReviews && (
              <div className="mt-[clamp(40px,5vw,64px)]">
                <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
                  <span className="font-display text-[clamp(3.4rem,2.4rem+3vw,5.6rem)] leading-[0.85] font-light tracking-[-0.03em] text-brass">
                    {googleRating}
                  </span>
                  <span className="pb-1">
                    <span aria-hidden="true" className="block text-[15px] tracking-[4px] text-brass">
                      ★★★★★
                    </span>
                    <span className="mt-1 block text-[12px] font-medium tracking-[0.16em] text-ink-2/80 uppercase">
                      {lang === "ru" ? "рейтинг на Google" : "rating on Google"}
                    </span>
                  </span>
                  <a className="link-hair ml-auto pb-2 text-[14px]" href={REVIEW_LINKS.google} target="_blank" rel="noopener noreferrer">
                    {lang === "ru" ? "Все отзывы на Google" : "All reviews on Google"}
                  </a>
                </div>
                <ul className="mt-8 grid gap-7 sm:grid-cols-2">
                  {allReviews(lang).map((r) => (
                    <li
                      key={r.author + r.date}
                      className="relative border border-ink-2/12 bg-[#f1ede1] px-6 pt-8 pb-5 shadow-[0_2px_0_rgba(22,30,46,0.04),0_18px_40px_-26px_rgba(15,21,34,0.45)]"
                      data-reveal
                    >
                      <span aria-hidden="true" className="absolute top-2 left-4 font-display text-[46px] leading-none font-light text-brass/80 select-none">
                        &ldquo;
                      </span>
                      <blockquote className="display-italic text-[1.1rem] leading-[1.35] text-ink-2/90">{r.text}</blockquote>
                      <footer className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-ink-2/12 pt-3">
                        <span className="text-[12px] font-semibold tracking-[0.16em] text-ink-2/80 uppercase">{r.author}</span>
                        <span className="flex items-center gap-2 text-[11px] tracking-[0.12em] text-ink-2/55 uppercase">
                          <span aria-hidden="true" className="tracking-[2px] text-brass">
                            ★★★★★
                          </span>
                          Google
                        </span>
                      </footer>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {showForm && (
              <div className="mt-12 border border-ink-2/15 bg-white/40 p-[clamp(22px,3vw,40px)]" data-reveal>
                <EnquiryForm lang={lang} kind="consultation" submitLabel={dict.consultCta.cta} />
              </div>
            )}
            {page.todos.length > 0 &&
              page.todos.map((t, i) => <span key={i} dangerouslySetInnerHTML={{ __html: `<!-- TODO: ${t.replace(/--/g, "—")} -->` }} />)}
          </article>

          <aside className="space-y-12 lg:col-span-4 lg:col-start-9">
            {toc.length >= 3 && (
              <nav aria-label={lang === "ru" ? "На этой странице" : "On this page"} className="hidden lg:block">
                <p className="label">{lang === "ru" ? "На этой странице" : "On this page"}</p>
                <ul className="mt-4 space-y-2 border-l border-ink-2/15">
                  {toc.map((t) => (
                    <li key={t.id}>
                      <a href={`#${t.id}`} className="block py-1 pl-4 text-[14px] leading-snug text-ink-2/70 transition-colors hover:text-ink-2">
                        {t.text}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            )}
            {!showForm && (
              <div className="border border-ink-2/15 bg-white/40 p-[clamp(22px,3vw,36px)]" data-reveal>
                <p className="font-display text-[clamp(1.6rem,1.2rem+1vw,2.1rem)] leading-[1.15] font-light text-ink-2">
                  {dict.slugPage.discuss.replace("{item}", strip(page.h1))}
                </p>
                <Link href={lang === "ru" ? "/ru/anketa/" : "/apply/"} className="btn btn-brass mt-6 w-full">
                  {dict.consultCta.cta}
                </Link>
              </div>
            )}
            <div className="hidden lg:block lg:sticky lg:top-[calc(var(--header-h)+24px)]">
              <SiblingNavDark page={page} lang={lang} />
            </div>
          </aside>
        </div>
      </section>

      {tutorBlock && <TutorsSection lang={lang} level={tutorBlock.level} hub={tutorBlock.hub} />}

      <section className="tone-light border-t border-ink-2/10 pb-[clamp(56px,8vw,96px)] lg:hidden">
        <div className="container-x pt-10">
          <SiblingNavDark page={page} lang={lang} />
        </div>
      </section>
    </>
  );
}

/** Sibling/children list for the parchment body. */
function SiblingNavDark({ page, lang }: { page: ContentPageData; lang: Locale }) {
  const siblings = page.siblings.map((u) => pageByUrl(u)).filter(Boolean) as ContentPageData[];
  const parent = page.parent ? pageByUrl(page.parent) : undefined;
  const children = page.children.map((u) => pageByUrl(u)).filter(Boolean) as ContentPageData[];
  const links = children.length ? children : siblings;
  if (!links.length) return null;
  const dict = getDictionary(lang);
  return (
    <nav aria-label={dict.slugPage.moreIn.replace("{section}", parent?.h1 ? strip(parent.h1) : (siloOf(page) ?? ""))} data-reveal>
      <p className="label">{parent ? strip(parent.h1) : siloOf(page)}</p>
      <ul className="mt-5 border-t border-ink-2/15">
        {links.map((s) => (
          <li key={s.url}>
            <Link
              href={s.url}
              className="flex items-baseline justify-between gap-4 border-b border-ink-2/10 py-3.5 text-[15px] text-ink-2/85 hover:text-ink-2"
            >
              <span dangerouslySetInnerHTML={{ __html: s.h1 }} />
              <span aria-hidden="true">→</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
