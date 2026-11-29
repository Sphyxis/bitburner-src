import React from "react";
import { render, unmountComponentAtNode } from "react-dom";
import { act } from "react-dom/test-utils";
import { BBCabinetRoot } from "../../src/Arcade/ui/BBCabinet";

jest.mock("@player", () => ({ Player: {} }));

test("The arcade cabinet only listens for messages while mounted", () => {
  const container = document.createElement("div");
  const addListener = jest.spyOn(window, "addEventListener");
  const removeListener = jest.spyOn(window, "removeEventListener");

  act(() => {
    render(<BBCabinetRoot />, container);
  });
  act(() => {
    render(<BBCabinetRoot />, container);
  });
  act(() => {
    unmountComponentAtNode(container);
  });

  const added = addListener.mock.calls.filter(([type]) => type === "message");
  expect(added).toHaveLength(1);
  expect(removeListener).toHaveBeenCalledWith("message", added[0][1]);
});
