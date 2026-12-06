import type { Metadata } from "next";
import Link from "@/lib/navlink";
import { notFound } from "next/navigation";
import ContentPage from "@/components/content/ContentPage";
import TutorProfile from "@/components/tutors/TutorProfile";
import { allPages, pageByUrl, pageForSegments } from "@/lib/content";
import { social } from "@/lib/seo";
import { tutorForSegments, tutorSegments, tutorUrl } from "@/lib/tutors";

export const dynamicParams = false;

const RU_ONLY = process.env.NEXT_PUBLIC_RU_ONLY === "1";

export function generateStaticParams() {
  if (RU_ONLY) return [{ slug: ["en"] }];
  return [
    ...allPages()
      .filter((p) => p.lang === "en")
      .map((p) => ({ slug: p.url.split("/").filter(Boolean) })),
    // Tutor profiles: none until tutor files with consent exist.
    ...tutorSegments("en").map((slug) => ({ slug })),
  ];
}

type Props = { params: Promise<{ slug: string[] }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  if (RU_ONLY) {
    return {
      title: "English version coming soon | ALBION Oxford",
      robots: { index: false, follow: false },
      alternates: { canonical: "/en/" },
    };
  }
  const tutor = tutorForSegments("en", slug);
  if (tutor) {
    return {
      title: `${tutor.name.en}, ${tutor.title.en} | ALBION Oxford`,
      description: tutor.bio.en.slice(0, 155),
      alternates: {
        canonical: tutorUrl("en", tutor.slug),
        languages: { "en-GB": tutorUrl("en", tutor.slug), ru: tutorUrl("ru", tutor.slug), "x-default": tutorUrl("en", tutor.slug) },
      },
    };
  }
  const page = pageForSegments("en", slug);
  if (!page) return {};
  return {
    title: page.title,
    description: page.description,
    ...social(page.title, page.description, page.url, "en"),
    alternates: {
      canonical: page.url,
      languages: page.pair ? { "en-GB": page.url, ru: page.pair, "x-default": page.url } : undefined,
    },
  };
}

export default async function EnContent({ params }: Props) {
  const { slug } = await params;
  if (RU_ONLY) {
    return (
      <section className="mx-auto max-w-3xl px-6 py-[clamp(96px,16vh,180px)]">
        <p className="text-[12px] font-semibold tracking-[0.16em] text-brass uppercase">ALBION Oxford</p>
        <h1 className="mt-5 font-display text-[clamp(2.4rem,5vw,4.8rem)] leading-[1.05] font-light">
          English version coming soon
        </h1>
        <p className="mt-6 max-w-[58ch] text-[17px] leading-[1.7] text-cream/80">
          The English version of the website is being prepared. The Russian version is available now.
        </p>
        <p className="mt-3 max-w-[58ch] text-[17px] leading-[1.7] text-cream/80">
          Английская версия сайта готовится. Сейчас вся информация доступна на русском языке.
        </p>
        <Link href="/ru/" className="btn btn-brass mt-9 inline-flex">
          Перейти на русскую версию
        </Link>
      </section>
    );
  }
  const tutor = tutorForSegments("en", slug);
  if (tutor) return <TutorProfile tutor={tutor} lang="en" />;
  const page = pageForSegments("en", slug);
  if (!page) notFound();
  return <ContentPage page={page} />;
}
