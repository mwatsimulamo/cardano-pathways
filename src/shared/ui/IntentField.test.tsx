import { describe, expect, it, vi, afterEach } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { I18nextProvider } from "react-i18next";
import i18n from "@/app/i18n";
import { IntentField } from "./IntentField";

describe("IntentField", () => {
  afterEach(() => cleanup());

  it("submits on Enter via form", async () => {
    await i18n.changeLanguage("en");
    const onSubmit = vi.fn();
    render(
      <I18nextProvider i18n={i18n}>
        <IntentField
          value="understand cardano"
          onChange={() => {}}
          onSubmit={onSubmit}
        />
      </I18nextProvider>,
    );
    fireEvent.submit(screen.getByRole("searchbox").closest("form")!);
    expect(onSubmit).toHaveBeenCalled();
  });

  it("calls onChange when typing", async () => {
    await i18n.changeLanguage("en");
    const onChange = vi.fn();
    render(
      <I18nextProvider i18n={i18n}>
        <IntentField value="" onChange={onChange} onSubmit={() => {}} />
      </I18nextProvider>,
    );
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "stake" } });
    expect(onChange).toHaveBeenCalledWith("stake");
  });
});
