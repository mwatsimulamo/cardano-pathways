import { describe, expect, it, afterEach } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { I18nextProvider } from "react-i18next";
import i18n from "@/app/i18n";
import { HomePage } from "@/features/home/HomePage";

describe("HomePage", () => {
  afterEach(() => {
    cleanup();
  });

  it("renders intro and explore goal", async () => {
    await i18n.changeLanguage("en");

    render(
      <I18nextProvider i18n={i18n}>
        <MemoryRouter>
          <HomePage />
        </MemoryRouter>
      </I18nextProvider>,
    );

    expect(screen.getByRole("heading", { level: 1, name: /what do you want to achieve/i })).toBeInTheDocument();
    expect(screen.getAllByText("Explore Cardano").length).toBeGreaterThan(0);
  });

  it("renders French UI when locale is fr", async () => {
    await i18n.changeLanguage("fr");

    render(
      <I18nextProvider i18n={i18n}>
        <MemoryRouter>
          <HomePage />
        </MemoryRouter>
      </I18nextProvider>,
    );

    expect(screen.getByRole("heading", { level: 1, name: /que voulez-vous accomplir/i })).toBeInTheDocument();
    expect(screen.getAllByText("Explorer Cardano").length).toBeGreaterThan(0);

    await i18n.changeLanguage("en");
  });
});
