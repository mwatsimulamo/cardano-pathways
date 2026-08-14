import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { I18nextProvider } from "react-i18next";
import i18n from "@/app/i18n";
import { PathwayPage } from "@/features/pathways/PathwayPage";

function renderStakeAda(initialEntry = "/pathways/stake-ada") {
  return render(
    <I18nextProvider i18n={i18n}>
      <MemoryRouter initialEntries={[initialEntry]}>
        <Routes>
          <Route path="/pathways/:slug/:stepId?" element={<PathwayPage />} />
        </Routes>
      </MemoryRouter>
    </I18nextProvider>,
  );
}

describe("PathwayPage reading experience", () => {
  afterEach(() => {
    cleanup();
  });

  it("renders continuous Stake ADA journey with overview and all steps", async () => {
    await i18n.changeLanguage("en");
    renderStakeAda("/pathways/stake-ada/delegation-fundamentals");

    expect(
      screen.getByRole("heading", { level: 1, name: /stake ada/i }),
    ).toBeInTheDocument();
    expect(screen.getByText(/what you'll accomplish/i)).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 2, name: /how staking works on cardano/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 2, name: /evaluate a stake pool/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /start reading/i })).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /summarize pathway/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("navigation", { name: /pathway sections/i }),
    ).toBeInTheDocument();
  });

  it("does not duplicate prerequisite guidance panels", async () => {
    await i18n.changeLanguage("en");
    renderStakeAda();

    expect(
      screen.getAllByRole("heading", { name: /recommended before/i }),
    ).toHaveLength(1);
    expect(
      screen.queryByRole("heading", { name: /recommended before this pathway/i }),
    ).not.toBeInTheDocument();
  });

  it("does not show step X of Y in the reading body", async () => {
    await i18n.changeLanguage("en");
    renderStakeAda();

    expect(screen.queryByText(/step 1 of 5/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/step 2 of 5/i)).not.toBeInTheDocument();
  });

  it("shows all pathway resources in one end card", async () => {
    await i18n.changeLanguage("en");
    renderStakeAda();

    expect(
      screen.getByRole("heading", { name: /verified resources for this pathway/i }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /explore all verified resources/i }),
    ).not.toBeInTheDocument();
  });

  it("shows optional checklist checkpoint before pathway completion", async () => {
    await i18n.changeLanguage("en");
    renderStakeAda();

    expect(
      screen.getByRole("heading", { name: /before you continue/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/a quick check before you take your next step/i),
    ).toBeInTheDocument();
    expect(screen.getAllByRole("checkbox")).toHaveLength(4);
    expect(screen.getByRole("button", { name: /^continue$/i })).toBeInTheDocument();
    expect(screen.getByText(/pathway complete/i)).toBeInTheDocument();
  });

  it("loads French checkpoint copy for Stake ADA", async () => {
    await i18n.changeLanguage("fr");
    renderStakeAda();

    expect(
      screen.getByRole("heading", { name: /avant de continuer/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByLabelText(/je comprends que la délégation ne transfère pas mes ada/i),
    ).toBeInTheDocument();
  });

  it("shows pathway completion with explore directions", async () => {
    await i18n.changeLanguage("en");
    renderStakeAda();

    expect(screen.getByText(/pathway complete/i)).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: /explore/i }).length).toBeGreaterThan(0);
    expect(
      screen.getByRole("link", { name: /browse all pathways/i }),
    ).toBeInTheDocument();
  });

  it("scrolls to the first step from Start reading", async () => {
    await i18n.changeLanguage("en");
    const scrollIntoView = vi.fn();
    HTMLElement.prototype.scrollIntoView = scrollIntoView;

    renderStakeAda();
    fireEvent.click(screen.getByRole("button", { name: /start reading/i }));

    expect(scrollIntoView).toHaveBeenCalled();
  });

  it("loads French copy for Stake ADA", async () => {
    await i18n.changeLanguage("fr");
    renderStakeAda("/pathways/stake-ada");

    expect(
      screen.getByRole("heading", { level: 1, name: /staker des ada/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /commencer la lecture/i }),
    ).toBeInTheDocument();
  });

  it("marks the deep-linked step in sidebar navigation", async () => {
    await i18n.changeLanguage("en");
    renderStakeAda("/pathways/stake-ada/research-stake-pools");

    const nav = screen.getByRole("navigation", { name: /pathway sections/i });
    const activeItem = within(nav).getByRole("button", {
      name: /evaluate a stake pool/i,
    });
    expect(activeItem).toHaveAttribute("aria-current", "location");
  });
});
