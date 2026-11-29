import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ANSIText } from "../../../src/ui/React/ANSIITypography";

describe("ANSIText", () => {
  test("colors part of a message and restores the inherited color on reset", () => {
    const markup = renderToStaticMarkup(<ANSIText text={"\u001b[31mWarning!\u001b[0m Try again."} />);
    expect(markup).toBe('<span style="color:#ff0000">Warning!</span><span> Try again.</span>');
  });

  test("escapes markup in a formatted message", () => {
    const markup = renderToStaticMarkup(<ANSIText text={"\u001b[31m<strong>Warning!</strong>"} />);
    expect(markup).toBe('<span style="color:#ff0000">&lt;strong&gt;Warning!&lt;/strong&gt;</span>');
  });

  test("emits no visible text when the message only sets formatting", () => {
    expect(renderToStaticMarkup(<ANSIText text={"\u001b[31m\u001b[0m"} />)).toBe("");
  });
});
