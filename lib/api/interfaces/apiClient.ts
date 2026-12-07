import { FetchClient } from "./fetchClient";

const baseUrl =
  process.env.EXPO_PUBLIC_API_BASE_URL || "http://localhost:8080";

const apiClient = new FetchClient(baseUrl);

export default apiClient;
