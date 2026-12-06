import Image from "next/image";
import Link from "@/lib/navlink";
import { getDictionary, type Locale } from "@/lib/i18n";
import { CONTACT, REVIEW_LINKS, SOCIALS, getNav, path } from "@/lib/site";

export default function SiteFooter({ lang }: { lang: Locale }) {
  const t = getDictionary(lang).footer;
  const nav = getNav(lang);
  return (
    <footer className="relative overflow-hidden border-t border-cream/10 bg-ink text-cream">
      <div className="container-x pt-[clamp(64px,9vw,120px)] pb-10">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-end lg:gap-8">
          <div className="lg:col-span-7">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:gap-10">
              <Image
                src="/images/brand/Albion_Vertical_Cream-FFFCF0.svg"
                alt="ALBION Oxford"
                width={917}
                height={603}
                className="h-28 w-auto shrink-0 opacity-90 sm:h-36"
              />
              <p className="max-w-[42ch] text-[16px] leading-[1.65] text-cream/75">{t.tag}</p>
            </div>
          </div>

          <div className="space-y-7 lg:col-span-4 lg:col-start-9">
            <Link prefetch={false} href={path(lang, "apply")} className="btn btn-brass w-full sm:w-auto">
              {t.cta}
            </Link>
            <dl className="grid gap-3 text-[14px] text-cream/75">
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <dt className="min-w-[5.5rem] text-cream/60">{t.email}</dt>
                <dd>
                  <a href={`mailto:${CONTACT.email}`} className="link-hair link-hair-soft text-cream/90">
                    {CONTACT.email}
                  </a>
                </dd>
              </div>
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <dt className="min-w-[5.5rem] text-cream/60">{t.tel}</dt>
                <dd>
                  <a href={CONTACT.phoneHref} className="link-hair link-hair-soft text-cream/90">
                    {CONTACT.phone}
                  </a>
                </dd>
              </div>
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <dt className="min-w-[5.5rem] text-cream/60">{t.office}</dt>
                <dd className="max-w-[28ch]">{CONTACT.address}</dd>
              </div>
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <dt className="min-w-[5.5rem] text-cream/60">{t.follow}</dt>
                <dd>
                  <ul className="flex flex-wrap gap-x-4 gap-y-2">
                    {SOCIALS.map((social) => (
                      <li key={social.label}>
                        <a
                          href={social.href}
                          className="link-hair link-hair-soft text-cream/90"
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {social.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <dt className="min-w-[5.5rem] text-cream/60">{t.reviewsLabel}</dt>
                <dd>
                  <ul className="flex flex-wrap gap-x-4 gap-y-2">
                    <li>
                      <a
                        href={REVIEW_LINKS.google}
                        className="link-hair link-hair-soft text-cream/90"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Google
                      </a>
                    </li>
                    <li>
                      <a
                        href={REVIEW_LINKS.trustpilot}
                        className="link-hair link-hair-soft text-cream/90"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Trustpilot
                      </a>
                    </li>
                  </ul>
                </dd>
              </div>
            </dl>
          </div>
        </div>

        <nav aria-label={t.navAria} className="mt-16 border-t border-cream/10 pt-8">
          <ul className="flex flex-wrap gap-x-8 gap-y-3 text-[14px]">
            {nav.map((section) => (
              <li key={section.id}>
                <Link prefetch={false} href={section.href} className="link-hair link-hair-soft text-cream/85">
                  {section.label}
                </Link>
              </li>
            ))}
            <li>
              <Link prefetch={false} href={path(lang, "openDay")} className="link-hair link-hair-soft text-cream/85">
                {t.openDay}
              </Link>
            </li>
            <li>
              <Link prefetch={false} href={path(lang, "contact")} className="link-hair link-hair-soft text-cream/85">
                {t.contact}
              </Link>
            </li>
          </ul>
        </nav>

        <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
          <Image
            src="/images/brand/british-council-white.png"
            alt="British Council"
            width={346}
            height={100}
            className="h-9 w-auto opacity-85"
          />
          <p className="text-[12px] font-medium uppercase tracking-[0.18em] text-cream/60">{t.certified}</p>
        </div>

        <div className="mt-10 flex flex-col gap-3 text-[13px] text-cream/60 sm:flex-row sm:items-center sm:justify-between">
          <p>{t.rights}</p>
          <p className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link prefetch={false} href={lang === "ru" ? "/ru/privacy/" : "/privacy/"} className="link-hair link-hair-soft">
              {t.privacy}
            </Link>
            <button type="button" data-consent-open className="link-hair link-hair-soft cursor-pointer">
              {t.cookies}
            </button>
            <span>{t.company}</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
