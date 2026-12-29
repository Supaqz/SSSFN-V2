import { cleanup } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { afterEach } from "vitest";

// Vitest runs without global hooks, so explicitly unmount each rendered tree.
afterEach(() => {
  cleanup();
});
