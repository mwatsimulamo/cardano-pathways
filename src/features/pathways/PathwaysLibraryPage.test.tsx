import { describe, expect, it, afterEach } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { PathwaysLibraryPage } from "./PathwaysLibraryPage";
import "@/app/i18n";

function renderPathwaysLibrary(initialEntry = "/pathways") {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <Routes>
        <Route path="/pathways" element={<PathwaysLibraryPage />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe("PathwaysLibraryPage", () => {
  afterEach(() => {
    cleanup();
  });

  it("renders published pathways from the catalog", () => {
    renderPathwaysLibrary();

    expect(
      screen.getByRole("heading", { level: 1, name: /find your pathway/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /Explore Cardano, Explore pathway/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /Stake ADA, Explore pathway/i }),
    ).toBeInTheDocument();
  });

  it("applies direction filter from URL", () => {
    renderPathwaysLibrary("/pathways?direction=build");

    expect(
      screen.getByRole("button", { name: /^build$/i, pressed: true }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: /Stake ADA, Explore pathway/i }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /Start building on Cardano, Explore pathway/i }),
    ).toBeInTheDocument();
  });

  it("shows ecosystem resources for a direction without pathways", () => {
    renderPathwaysLibrary("/pathways?direction=learn");

    expect(
      screen.queryByRole("link", { name: /Explore pathway/i }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 2, name: /learn/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", {
        level: 3,
        name: /recommended places to continue/i,
      }),
    ).toBeInTheDocument();
  });

  it("updates the URL when a direction filter is selected", () => {
    renderPathwaysLibrary();

    fireEvent.click(screen.getByRole("button", { name: /^govern$/i }));

    expect(
      screen.getByRole("button", { name: /^govern$/i, pressed: true }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", {
        name: /Get started with Cardano governance, Explore pathway/i,
      }),
    ).toBeInTheDocument();
  });

  it("shows an empty state for unmatched search", () => {
    renderPathwaysLibrary();

    fireEvent.change(screen.getByRole("searchbox", { name: /search pathways/i }), {
      target: { value: "zzzz-no-match" },
    });
    expect(
      screen.getByRole("heading", { name: /no pathway matches this search yet/i }),
    ).toBeInTheDocument();
    const emptySection = screen
      .getByRole("heading", { name: /no pathway matches this search yet/i })
      .closest("section");
    expect(
      within(emptySection!).getByRole("link", { name: /use guided finder/i }),
    ).toBeInTheDocument();
  });
});
