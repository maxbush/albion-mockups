import { defineConfig, type Template } from "tinacms";

// Trial setup: local mode only (content is read and written straight to the repo files).
// For the owner to edit the live site, connect Tina Cloud and set TINA_CLIENT_ID / TINA_TOKEN.
const branch = process.env.TINA_BRANCH ?? process.env.HEAD ?? "main";

const fixed = { component: "hidden" } as const;
const pageUrl = (relativePath: string) => {
  const p = relativePath.replace(/index\.md$/, "");
  if (p.startsWith("ru/")) return `/${p}`;
  return `/${p.replace(/^en\/?/, "")}`;
};

const bi = (name: string, label: string, textarea = false) => ({
  type: "object" as const,
  name,
  label,
  fields: [
    { type: "string" as const, name: "en", label: "English", ui: textarea ? { component: "textarea" } : undefined },
    { type: "string" as const, name: "ru", label: "Русский", ui: textarea ? { component: "textarea" } : undefined },
  ],
});

const taxonomy = {
  subjects: ["maths", "english", "sciences", "humanities", "languages", "economics", "computing"],
  levels: ["gcse", "a-level", "ib", "entrance", "tests"],
  formats: ["online", "in-person"],
};

const pageFields: Template["fields"] = [
  { type: "string", name: "url", ui: fixed },
  { type: "string", name: "url_pair", ui: fixed },
  { type: "string", name: "lang", ui: fixed },
  { type: "string", name: "page_type", ui: fixed },
  {
    type: "string",
    name: "title",
    label: "SEO title (заголовок во вкладке и в Google)",
    description: "До ~60 символов. Главный ключ в начале.",
    required: true,
    ui: { validate: (v?: string) => (v && v.length > 70 ? `Длинно: ${v.length} символов, Google обрежет` : undefined) },
  },
  {
    type: "string",
    name: "description",
    label: "SEO description (сниппет в Google)",
    description: "120–160 символов.",
    ui: {
      component: "textarea",
      validate: (v?: string) => (v && v.length > 170 ? `Длинно: ${v.length} символов` : undefined),
    },
  },
  { type: "boolean", name: "publish", ui: fixed },
  {
    type: "string",
    name: "body",
    label: "Текст страницы (Markdown)",
    description: "# — заголовок страницы, ## — блок, | — таблица, ### в «Вопросы и ответы» — вопрос FAQ.",
    isBody: true,
    ui: { component: "textarea" },
  },
];

export default defineConfig({
  branch,
  clientId: process.env.TINA_CLIENT_ID ?? null,
  token: process.env.TINA_TOKEN ?? null,
  build: { outputFolder: "admin", publicFolder: "public" },
  media: { tina: { mediaRoot: "images", publicFolder: "public" } },
  schema: {
    collections: [
      {
        name: "page_ru",
        label: "Страницы (RU)",
        path: "content/ru",
        format: "md",
        match: { include: "**/index" },
        ui: {
          allowedActions: { create: false, delete: false },
          router: ({ document }) => pageUrl(`ru/${document._sys.relativePath}`),
        },
        fields: pageFields,
      },
      {
        name: "page_en",
        label: "Pages (EN)",
        path: "content/en",
        format: "md",
        match: { include: "**/index" },
        ui: {
          allowedActions: { create: false, delete: false },
          router: ({ document }) => pageUrl(`en/${document._sys.relativePath}`),
        },
        fields: pageFields,
      },
      {
        name: "tutor",
        label: "Тьюторы / Tutors",
        path: "data/tutors",
        format: "json",
        match: { include: "{*,_client/*}", exclude: "{_template,taxonomy,README}" },
        fields: [
          { type: "boolean", name: "_preview", label: "Тестовая карточка (не для живого сайта)" },
          { type: "string", name: "slug", label: "Slug (адрес профиля)", required: true },
          { type: "boolean", name: "publish", label: "Показывать на сайте" },
          { type: "boolean", name: "consent", label: "Согласие тьютора на публикацию" },
          bi("name", "Имя"),
          bi("title", "Должность / квалификация"),
          { type: "string", name: "subjects", label: "Предметы", list: true, options: taxonomy.subjects },
          { type: "string", name: "levels", label: "Уровни", list: true, options: taxonomy.levels },
          bi("education", "Образование"),
          { type: "string", name: "examBoards", label: "Экзаменационные комиссии", list: true },
          { type: "number", name: "experienceYears", label: "Опыт, лет" },
          { type: "string", name: "languages", label: "Языки", list: true },
          { type: "string", name: "formats", label: "Формат", list: true, options: taxonomy.formats },
          bi("bio", "Биография (30–150 слов)", true),
          {
            type: "object",
            name: "photo",
            label: "Фото",
            fields: [
              { type: "image", name: "src", label: "Файл" },
              { type: "string", name: "focus", label: "Фокус кадра (например 50% 20%)" },
              { type: "string", name: "alt", label: "Alt-текст" },
            ],
          },
          { type: "number", name: "sort", label: "Порядок" },
        ],
      },
    ],
  },
});
