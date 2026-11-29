import React from "react";
import { render, unmountComponentAtNode } from "react-dom";
import { act } from "react-dom/test-utils";
import { DocumentationRoot } from "../../../src/Documentation/ui/DocumentationRoot";
import { HistoryProvider } from "../../../src/ui/React/Documentation";

jest.mock("../../../src/ui/MD/MD", () => ({
  MD: ({ pageFilePath }: { pageFilePath: string }) => pageFilePath,
}));
jest.mock("../../../src/Documentation/ui/DocumentationAutocomplete", () => ({ DocumentationAutocomplete: () => null }));

describe("Documentation mouse navigation", () => {
  let container: HTMLDivElement;

  beforeEach(() => {
    jest.useFakeTimers();
    container = document.createElement("div");
    document.body.appendChild(container);
  });

  afterEach(() => {
    act(() => {
      unmountComponentAtNode(container);
    });
    container.remove();
    jest.clearAllTimers();
    jest.useRealTimers();
  });

  function openPage(docPage: string) {
    act(() => {
      render(
        <HistoryProvider>
          <DocumentationRoot docPage={docPage} />
        </HistoryProvider>,
        container,
      );
    });
  }

  function releaseMouseButton(button: number) {
    const event = new MouseEvent("mouseup", { button, cancelable: true });
    act(() => {
      window.dispatchEvent(event);
    });
    return event.defaultPrevented;
  }

  it("handles the Back button only while documentation is open", () => {
    openPage("basic/scripts.md");
    openPage("basic/terminal.md");
    expect(container.textContent).toContain("basic/terminal.md");

    expect(releaseMouseButton(0)).toBe(false);
    expect(container.textContent).toContain("basic/terminal.md");

    expect(releaseMouseButton(3)).toBe(true);
    expect(container.textContent).toContain("basic/scripts.md");
    expect(releaseMouseButton(3)).toBe(true);
    expect(container.textContent).toContain("index.md");
    expect(releaseMouseButton(3)).toBe(true);
    expect(container.textContent).toContain("index.md");

    act(() => {
      unmountComponentAtNode(container);
    });
    expect(releaseMouseButton(3)).toBe(false);
  });
});
