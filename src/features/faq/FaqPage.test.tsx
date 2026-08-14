import { describe, expect, it, afterEach } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { I18nextProvider } from "react-i18next";
import i18n from "@/app/i18n";
import { FaqPage } from "./FaqPage";

describe("FaqPage", () => {
  afterEach(() => {
    cleanup();
  });

  it("renders the FAQ introduction and questions in English", async () => {
    await i18n.changeLanguage("en");

    render(
      <I18nextProvider i18n={i18n}>
        <MemoryRouter>
          <Routes>
            <Route path="/" element={<FaqPage />} />
          </Routes>
        </MemoryRouter>
      </I18nextProvider>,
    );

    expect(
      screen.getByRole("heading", { level: 1, name: /^faq$/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/frequently asked questions about cardano pathways/i),
    ).toBeInTheDocument();
    expect(screen.getByText(/what is cardano pathways\?/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /guided finder/i })).toHaveAttribute(
      "href",
      "/#discovery-heading",
    );
    expect(screen.getByRole("link", { name: /^\/pathways$/i })).toHaveAttribute(
      "href",
      "/pathways",
    );

    await i18n.changeLanguage("en");
  });

  it("renders French FAQ content", async () => {
    await i18n.changeLanguage("fr");

    render(
      <I18nextProvider i18n={i18n}>
        <MemoryRouter>
          <Routes>
            <Route path="/" element={<FaqPage />} />
          </Routes>
        </MemoryRouter>
      </I18nextProvider>,
    );

    expect(
      screen.getByText(/questions fréquentes sur cardano pathways/i),
    ).toBeInTheDocument();
    expect(screen.getByText(/qu'est-ce que cardano pathways \?/i)).toBeInTheDocument();

    await i18n.changeLanguage("en");
  });
});
