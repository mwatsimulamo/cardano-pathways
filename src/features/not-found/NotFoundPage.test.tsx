import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { I18nextProvider } from "react-i18next";
import i18n from "@/app/i18n";
import { AppRouter } from "@/app/router";

async function renderAt(path: string, locale: string) {
  await i18n.changeLanguage(locale);
  window.history.pushState({}, "", path);
  render(
    <I18nextProvider i18n={i18n}>
      <AppRouter />
    </I18nextProvider>,
  );
}

describe("NotFoundPage", () => {
  beforeEach(() => {
    // jsdom implements neither of these; the page layout uses both.
    vi.stubGlobal(
      "matchMedia",
      vi.fn(() => ({
        matches: false,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      })),
    );
    vi.stubGlobal("scrollTo", vi.fn());
  });

  afterEach(async () => {
    cleanup();
    vi.unstubAllGlobals();
    window.history.pushState({}, "", "/");
    await i18n.changeLanguage("en");
  });

  it("is shown for an unknown address", async () => {
    await renderAt("/does-not-exist", "en");
    expect(
      screen.getByRole("heading", { level: 1, name: /page not found/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /browse pathways/i })).toHaveAttribute(
      "href",
      "/pathways",
    );
  });

  it("is shown in French for an unknown pathway", async () => {
    await renderAt("/pathways/does-not-exist", "fr");
    expect(
      screen.getByRole("heading", { level: 1, name: /parcours est introuvable/i }),
    ).toBeInTheDocument();
  });
});
