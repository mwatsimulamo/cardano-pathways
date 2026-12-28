import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { I18nextProvider } from "react-i18next";
import i18n from "@/app/i18n";
import { Header } from "@/shared/ui/Header";

function openMenu() {
  fireEvent.click(screen.getByRole("button", { name: /open menu/i }));
  return document.getElementById("mobile-menu")!;
}

describe("Header mobile menu", () => {
  beforeEach(() => {
    vi.stubGlobal(
      "matchMedia",
      vi.fn(() => ({
        matches: false,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      })),
    );
    render(
      <I18nextProvider i18n={i18n}>
        <MemoryRouter>
          <Header />
        </MemoryRouter>
      </I18nextProvider>,
    );
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("is closed at first and opens with every link and setting", () => {
    expect(document.getElementById("mobile-menu")).toBeNull();

    const menu = within(openMenu());
    for (const name of ["Home", "Pathways", "Contribute", "FAQ"]) {
      expect(menu.getByRole("link", { name })).toBeInTheDocument();
    }
    expect(menu.getByRole("combobox", { name: /language/i })).toBeInTheDocument();
    expect(menu.getByRole("button", { name: /dark mode/i })).toBeInTheDocument();
  });

  it("closes after choosing a page", () => {
    fireEvent.click(within(openMenu()).getByRole("link", { name: "FAQ" }));
    expect(document.getElementById("mobile-menu")).toBeNull();
  });

  it("closes with Escape and returns focus to the button", () => {
    openMenu();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(document.getElementById("mobile-menu")).toBeNull();
    expect(screen.getByRole("button", { name: /open menu/i })).toHaveFocus();
  });
});
