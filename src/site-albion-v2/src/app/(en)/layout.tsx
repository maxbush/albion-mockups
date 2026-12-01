import type { Metadata } from "next";
import type { ReactNode } from "react";
import LangChrome from "@/components/layout/LangChrome";
import { getDictionary } from "@/lib/i18n";
import { social } from "@/lib/seo";

export const dynamicParams = false;

const RU_ONLY = process.env.NEXT_PUBLIC_RU_ONLY === "1";

export function generateMetadata(): Metadata {
  if (RU_ONLY) {
    const dict = getDictionary("ru");
    return {
      title: { absolute: dict.meta.title },
      description: dict.meta.description,
      ...social(dict.meta.title, dict.meta.description, "/ru/", "ru"),
      alternates: { canonical: "/ru/" },
    };
  }
  const dict = getDictionary("en");
  return {
    title: { absolute: dict.meta.title },
    description: dict.meta.description,
    ...social(dict.meta.title, dict.meta.description, "/", "en"),
    alternates: { canonical: "/", languages: { "en-GB": "/", ru: "/ru/", "x-default": "/" } },
  };
}

export default function EnLayout({ children }: { children: ReactNode }) {
  return <LangChrome lang={RU_ONLY ? "ru" : "en"}>{children}</LangChrome>;
}
