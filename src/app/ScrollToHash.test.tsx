import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { render } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { ScrollToHash } from "./ScrollToHash";

describe("ScrollToHash", () => {
  beforeEach(() => {
    vi.spyOn(window, "scrollTo").mockImplementation(() => {});
    vi.spyOn(window, "requestAnimationFrame").mockImplementation((callback) => {
      callback(0);
      return 1;
    });
    vi.spyOn(window, "cancelAnimationFrame").mockImplementation(() => {});
    Object.defineProperty(window, "matchMedia", {
      configurable: true,
      writable: true,
      value: vi.fn().mockImplementation(() => ({
        matches: false,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      })),
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("scrolls to the top when navigating to a page without a hash", () => {
    render(
      <MemoryRouter initialEntries={["/faq"]}>
        <ScrollToHash />
      </MemoryRouter>,
    );

    expect(window.scrollTo).toHaveBeenCalledWith({ top: 0, left: 0, behavior: "auto" });
  });

  it("scrolls to a hash target instead of the top when a hash is present", () => {
    const target = document.createElement("section");
    target.id = "contribute";
    document.body.appendChild(target);
    Object.defineProperty(target, "getBoundingClientRect", {
      configurable: true,
      value: () => ({ top: 240 }),
    });
    Object.defineProperty(window, "scrollY", {
      configurable: true,
      value: 1200,
      writable: true,
    });
    target.focus = vi.fn();

    render(
      <MemoryRouter initialEntries={["/#contribute"]}>
        <ScrollToHash />
      </MemoryRouter>,
    );

    expect(window.scrollTo).toHaveBeenCalledWith({
      top: 1352,
      behavior: "smooth",
    });

    target.remove();
  });
});
