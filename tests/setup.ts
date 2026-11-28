import "@testing-library/jest-dom/vitest";
import { vi } from "vitest";

// Unit tests run outside a Next.js request, so give server code an empty cookie jar.
vi.mock("next/headers", () => ({
  cookies: async () => ({ getAll: () => [], get: () => undefined, set: () => {}, delete: () => {} }),
  headers: async () => new Headers(),
}));
