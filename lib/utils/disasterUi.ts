export type DisasterIconName =
  | "notifications-active"
  | "public"
  | "water"
  | "cyclone"
  | "local-fire-department"
  | "wb-sunny"
  | "ac-unit"
  | "coronavirus"
  | "warning";

export function getDisasterIcon(disasterType: string): DisasterIconName {
  if (!disasterType) return "notifications-active";

  const type = disasterType.toLowerCase();

  if (type.includes("지진") || type.includes("earthquake")) return "public";
  if (
    type.includes("호우") ||
    type.includes("홍수") ||
    type.includes("rain") ||
    type.includes("flood")
  ) {
    return "water";
  }
  if (type.includes("태풍") || type.includes("typhoon")) return "cyclone";
  if (type.includes("산불") || type.includes("화재") || type.includes("fire")) {
    return "local-fire-department";
  }
  if (type.includes("폭염") || type.includes("heat")) return "wb-sunny";
  if (type.includes("한파") || type.includes("cold")) return "ac-unit";
  if (
    type.includes("코로나") ||
    type.includes("감염") ||
    type.includes("covid") ||
    type.includes("infectious")
  ) {
    return "coronavirus";
  }
  if (
    type.includes("안전") ||
    type.includes("대피") ||
    type.includes("safety")
  ) {
    return "warning";
  }

  return "notifications-active";
}

export function getEmergencyColor(level: string): string {
  if (!level) return "#007aff";

  const emergencyLevel = level.toLowerCase();

  if (emergencyLevel.includes("위급") || emergencyLevel.includes("emergency")) {
    return "#ff3b30";
  }
  if (emergencyLevel.includes("긴급") || emergencyLevel.includes("warning")) {
    return "#ff9500";
  }
  if (emergencyLevel.includes("안전") || emergencyLevel.includes("safety")) {
    return "#34c759";
  }

  return "#007aff";
}
