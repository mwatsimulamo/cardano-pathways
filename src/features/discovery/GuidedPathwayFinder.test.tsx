import { describe, expect, it, vi, afterEach } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { I18nextProvider } from "react-i18next";
import i18n from "@/app/i18n";
import { GuidedPathwayFinder } from "./GuidedPathwayFinder";

describe("GuidedPathwayFinder", () => {
  afterEach(() => cleanup());

  it("has accessible dialog when open", async () => {
    await i18n.changeLanguage("en");
    render(
      <I18nextProvider i18n={i18n}>
        <GuidedPathwayFinder open locale="en" onClose={() => {}} onComplete={vi.fn()} />
      </I18nextProvider>,
    );
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByText(/how familiar are you with cardano/i)).toBeInTheDocument();
  });

  it("advances to achievement after selecting familiarity", async () => {
    await i18n.changeLanguage("en");
    const onComplete = vi.fn();
    render(
      <I18nextProvider i18n={i18n}>
        <GuidedPathwayFinder
          open
          locale="en"
          onClose={() => {}}
          onComplete={onComplete}
        />
      </I18nextProvider>,
    );
    fireEvent.click(screen.getByLabelText(/new to cardano/i));
    fireEvent.click(screen.getByRole("button", { name: /continue/i }));
    expect(screen.getByText(/what would you like to achieve/i)).toBeInTheDocument();
  });
});
