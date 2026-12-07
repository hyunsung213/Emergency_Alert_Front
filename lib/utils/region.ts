import { koreanRegionsMap } from "@/contexts/LanguageContext";

export function translateMainRegion(
  regionName: string,
  language: string
): string {
  const regionData = koreanRegionsMap.get(regionName);
  if (regionData && regionData.name[language as "en" | "ja" | "zh"]) {
    return regionData.name[language as "en" | "ja" | "zh"];
  }

  return regionName;
}
