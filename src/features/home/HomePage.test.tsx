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

  it("renders hero and featured pathways", async () => {
    await i18n.changeLanguage("en");

    render(
      <I18nextProvider i18n={i18n}>
        <MemoryRouter>
          <HomePage />
        </MemoryRouter>
      </I18nextProvider>,
    );

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: /find your path in the cardano ecosystem/i,
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", {
        level: 2,
        name: /where do you want to go with cardano/i,
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 2, name: /start with a pathway/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /get started with ada/i }),
    ).toBeInTheDocument();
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

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: /trouvez votre chemin dans l'écosystème cardano/i,
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", {
        level: 2,
        name: /que souhaitez-vous accomplir avec cardano/i,
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 2, name: /commencer par un parcours/i }),
    ).toBeInTheDocument();
    expect(screen.getAllByText("Explorer Cardano").length).toBeGreaterThan(0);

    await i18n.changeLanguage("en");
  });
});
