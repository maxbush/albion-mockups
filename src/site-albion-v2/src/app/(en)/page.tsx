import HomePage from "@/components/home/HomePage";

const RU_ONLY = process.env.NEXT_PUBLIC_RU_ONLY === "1";

export default function EnHome() {
  return <HomePage lang={RU_ONLY ? "ru" : "en"} />;
}
