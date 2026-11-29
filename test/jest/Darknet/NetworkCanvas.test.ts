import { NET_WIDTH } from "../../../src/DarkNet/Enums";
import { drawOnCanvas, getPixelPositionFromCoords } from "../../../src/DarkNet/ui/networkCanvas";

jest.mock("../../../src/DarkNet/effects/labyrinth", () => ({
  getNetDepth: () => 7,
  isLabyrinthServer: (hostname: string) => hostname === "test-lab",
}));

test("The Darknet connection canvas covers visible endpoints and grows to include the labyrinth", () => {
  const canvas = document.createElement("canvas");
  jest.spyOn(canvas, "getContext").mockReturnValue({ clearRect: jest.fn() } as unknown as CanvasRenderingContext2D);
  const lastServer = getPixelPositionFromCoords("test-server", NET_WIDTH - 1, 3, true);
  const lab = getPixelPositionFromCoords("test-lab", -1, -1, true);

  drawOnCanvas(canvas, 4, 7);
  expect(canvas.width).toBeGreaterThan(lastServer.left);
  expect(canvas.height).toBeGreaterThan(lastServer.top);
  expect(canvas.height).toBeLessThan(lab.top);

  drawOnCanvas(canvas, 8, 7);
  expect(canvas.height).toBeGreaterThan(lab.top);
});
