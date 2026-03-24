import { createApiClient } from "@recipe-book/shared";

const API_BASE =
  process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:3000";
const API_KEY = process.env.EXPO_PUBLIC_API_KEY ?? "";

export const api = createApiClient({
  baseUrl: API_BASE,
  apiKey: API_KEY,
});
