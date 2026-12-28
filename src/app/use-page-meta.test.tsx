import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { cleanup, render } from "@testing-library/react";
import { I18nextProvider } from "react-i18next";
import i18n from "@/app/i18n";
import { usePageMeta } from "@/app/use-page-meta";

function Page({ title, description }: { title?: string; description?: string }) {
  usePageMeta(title, description);
  return null;
}

function renderPage(title?: string, description?: string) {
  render(
    <I18nextProvider i18n={i18n}>
      <Page title={title} description={description} />
    </I18nextProvider>,
  );
}

const metaDescription = () =>
  document.querySelector('meta[name="description"]')?.getAttribute("content");

describe("usePageMeta", () => {
  beforeEach(() => {
    document.title = "Initial";
    document.head.innerHTML += '<meta name="description" content="Initial" />';
  });

  afterEach(() => {
    cleanup();
    document.querySelector('meta[name="description"]')?.remove();
  });

  it("adds the site name to the title and sets the description", () => {
    renderPage("Stake ADA", "Delegate stake to a pool.");
    expect(document.title).toBe("Stake ADA · Cardano Pathways");
    expect(metaDescription()).toBe("Delegate stake to a pool.");
  });

  it("does not repeat the site name, and falls back to the site description", () => {
    renderPage("Contribute to Cardano Pathways");
    expect(document.title).toBe("Contribute to Cardano Pathways");
    expect(metaDescription()).toBe(i18n.t("site.metaDescription"));
  });

  it("leaves the page untouched without a title", () => {
    renderPage(undefined, "Ignored");
    expect(document.title).toBe("Initial");
    expect(metaDescription()).toBe("Initial");
  });
});
