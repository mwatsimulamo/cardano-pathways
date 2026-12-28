import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { I18nextProvider } from "react-i18next";
import i18n from "@/app/i18n";
import { PathwayPage } from "@/features/pathways/PathwayPage";
import { ExplorationPage } from "./ExplorationPage";

function renderAt(path = "/pathways/stake-ada/explore") {
  return render(
    <I18nextProvider i18n={i18n}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/pathways/:slug" element={<PathwayPage />} />
          <Route path="/pathways/:slug/explore" element={<ExplorationPage />} />
        </Routes>
      </MemoryRouter>
    </I18nextProvider>,
  );
}

const click = (name: RegExp) => fireEvent.click(screen.getByRole("button", { name }));
const question = () => screen.getByRole("heading", { level: 1 });

describe("ExplorationPage", () => {
  beforeEach(async () => {
    localStorage.clear();
    vi.stubGlobal("scrollTo", vi.fn());
    await i18n.changeLanguage("en");
  });
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("plays all five stops and ends with the full notebook", () => {
    renderAt();

    click(/to the pool operator/i);
    expect(screen.getByText(/the operator receives nothing/i)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /next stop/i })).toBeNull();
    click(/^delegate$/i);
    click(/spend 30/i);
    expect(screen.getByText("70 ADA")).toBeInTheDocument();
    click(/next stop/i);

    expect(question()).toHaveFocus();
    click(/tomorrow/i);
    for (let epoch = 0; epoch < 4; epoch++) click(/move 5 days/i);
    expect(screen.getByText("Day 20")).toBeInTheDocument();
    click(/next stop/i);

    click(/not necessarily/i);
    for (const clue of [/^margin$/i, /how full/i, /blocks produced/i]) click(clue);
    click(/next stop/i);

    click(/something else/i);
    click(/^withdraw$/i);
    expect(screen.getByText(/withdrawal refused/i)).toBeInTheDocument();
    click(/choose to abstain/i);
    click(/^withdraw$/i);
    click(/next stop/i);

    click(/no, i am suspicious/i);
    for (const sign of [/hello/i, /tonight/i, /24 words/i]) click(sign);
    click(/see my notebook/i);

    expect(question()).toHaveTextContent(/here is your notebook/i);
    expect(screen.getAllByRole("listitem")).toHaveLength(5);
    expect(screen.getByRole("link", { name: /official page/i })).toHaveAttribute(
      "href",
      expect.stringContaining("https://cardano.org/"),
    );
  });

  it("can be skipped, and resumes at the next stop", () => {
    renderAt();
    click(/nowhere/i);
    click(/skip/i);
    cleanup();

    renderAt();
    expect(question()).toHaveTextContent(/first reward/i);
    expect(screen.getByText(/lending weight/i)).toBeInTheDocument();
  });

  it("starts from the pathway page with the chosen answer", () => {
    renderAt("/pathways/stake-ada");
    fireEvent.click(screen.getByRole("link", { name: /into a locked vault/i }));

    expect(screen.getByText(/on cardano, nothing is locked/i)).toBeInTheDocument();
  });

  it("sends pathways without an exploration to their reading page", () => {
    renderAt("/pathways/explore-cardano/explore");
    expect(question()).toHaveTextContent("Explore Cardano");
  });

  it("is available in French", async () => {
    await i18n.changeLanguage("fr");
    renderAt();
    expect(question()).toHaveTextContent("Si je délègue mes ADA à un pool");
  });
});
