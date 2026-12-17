import data from "@/data/reviews.json";
import type { Locale } from "@/lib/i18n";

export type Review = {
  author: string;
  text_en: string;
  text_ru: string;
  featured: boolean;
  date: string;
};

/** Текст отзыва на языке страницы: русский перевод если есть, иначе оригинал. */
const localized = (r: Review, lang: Locale) => (lang === "ru" && r.text_ru.trim() ? r.text_ru : r.text_en);

export function allReviews(lang: Locale): Array<{ author: string; text: string; date: string }> {
  return (data.reviews as Review[]).map((r) => ({ author: r.author, text: localized(r, lang), date: r.date }));
}

/** Отзывы для главной — отмеченные featured, максимум 4, в порядке файла. */
export function featuredReviews(lang: Locale): Array<{ author: string; text: string }> {
  return (data.reviews as Review[])
    .filter((r) => r.featured)
    .slice(0, 4)
    .map((r) => ({ author: r.author, text: localized(r, lang) }));
}

export const googleRating: string = data.rating;
