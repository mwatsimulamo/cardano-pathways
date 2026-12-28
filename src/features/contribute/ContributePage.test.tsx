import { describe, expect, it, afterEach } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { I18nextProvider } from "react-i18next";
import i18n from "@/app/i18n";
import { siteLinks } from "@/app/site-links";
import { ContributePage } from "./ContributePage";

describe("ContributePage", () => {
  afterEach(() => {
    cleanup();
  });

  it("renders the introduction and contribution areas in English", async () => {
    await i18n.changeLanguage("en");

    render(
      <I18nextProvider i18n={i18n}>
        <MemoryRouter>
          <Routes>
            <Route path="/" element={<ContributePage />} />
          </Routes>
        </MemoryRouter>
      </I18nextProvider>,
    );

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: /contribute to cardano pathways/i,
      }),
    ).toBeInTheDocument();
    expect(screen.getByText(/open source and community-driven/i)).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 2, name: /what can you contribute\?/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 3, name: /^pathways$/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 3, name: /^translations$/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /read the pathways guide/i }),
    ).toHaveAttribute("href", siteLinks.docsContributing.pathways);
    expect(screen.getByRole("link", { name: /propose a pathway/i })).toHaveAttribute(
      "href",
      siteLinks.issues.pathwayProposal,
    );
    expect(
      screen.getByRole("heading", {
        level: 2,
        name: /what do i gain by contributing\?/i,
      }),
    ).toBeInTheDocument();
    expect(screen.getByText(/does not promise financial rewards/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /view contributors/i })).toHaveAttribute(
      "href",
      siteLinks.githubContributors,
    );
    expect(
      screen.getAllByRole("link", { name: /read the contribution guide/i }),
    ).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ href: siteLinks.contributingGuide }),
      ]),
    );

    await i18n.changeLanguage("en");
  });

  it("renders French contribute page content", async () => {
    await i18n.changeLanguage("fr");

    render(
      <I18nextProvider i18n={i18n}>
        <MemoryRouter>
          <Routes>
            <Route path="/" element={<ContributePage />} />
          </Routes>
        </MemoryRouter>
      </I18nextProvider>,
    );

    expect(
      screen.getByRole("heading", { level: 1, name: /contribuer à cardano pathways/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", {
        level: 2,
        name: /à quoi pouvez-vous contribuer \?/i,
      }),
    ).toBeInTheDocument();
    expect(screen.getByText(/spotlight apparaîtront ici/i)).toBeInTheDocument();

    await i18n.changeLanguage("en");
  });
});
