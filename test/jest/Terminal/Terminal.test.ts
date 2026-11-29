import { createElement, Fragment } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { addAlias, removeAlias } from "../../../src/Alias";
import { root } from "../../../src/Paths/Directory";
import { resolveTextFilePath } from "../../../src/Paths/TextFilePath";
import { Player } from "../../../src/Player";
import { prestigeAllServers } from "../../../src/Server/AllServers";
import { Terminal } from "../../../src/Terminal";
import { Output, RawOutput } from "../../../src/Terminal/OutputTypes";

describe("Terminal timedAction", () => {
  beforeEach(() => {
    jest.useFakeTimers(), Terminal.clear();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  test("prints 100% completed progress bar when onDone is called", async () => {
    const onDone = jest.fn();
    const action = Terminal.timedAction(1, "hack", onDone);

    jest.advanceTimersByTime(1000);
    await action.finished;

    expect(onDone).toHaveBeenCalledTimes(1);

    const lastOutput = Terminal.outputHistory[Terminal.outputHistory.length - 1] as Output;
    expect(lastOutput.text).toBe(`[${"|".repeat(50)}]`);
  });

  test("prints 100% completed progress bar when onDone is called even with timer jitter", async () => {
    const onDone = jest.fn();
    const action = Terminal.timedAction(1, "hack", onDone);

    jest.spyOn(performance, "now").mockReturnValueOnce(999);
    jest.advanceTimersByTime(1000);
    await action.finished;

    const lastOutput = Terminal.outputHistory[Terminal.outputHistory.length - 1] as Output;
    expect(lastOutput.text).toBe(`[${"|".repeat(50)}]`);
  });

  test("does not run onDone and reports cancellation when cancelled", async () => {
    const onDone = jest.fn();
    const action = Terminal.timedAction(10, "hack", onDone);

    jest.advanceTimersByTime(5000);
    action.cancel();
    await expect(action.finished).rejects.toThrow();
    expect(onDone).not.toHaveBeenCalled();

    const progressBarOutput = Terminal.outputHistory[Terminal.outputHistory.length - 2] as Output;
    expect(progressBarOutput.text).toBe(`[${"|".repeat(25)}${"-".repeat(25)}]`);

    const lastOutput = Terminal.outputHistory[Terminal.outputHistory.length - 1] as Output;
    expect(lastOutput.text).toContain("Cancelled hack");
  });
});

describe("Terminal ls", () => {
  beforeEach(() => {
    prestigeAllServers();
    Player.init();
    Terminal.setcwd(root);
    Terminal.clear();
    addAlias("dir", "ls -l");
    const home = Player.getHomeComputer();
    for (const filename of ["notes/child.txt", "root-child.txt"]) {
      const path = resolveTextFilePath(filename);
      if (!path) throw new Error(`Invalid test file path: ${filename}`);
      home.writeToTextFile(path, "file content");
    }
  });

  afterEach(() => {
    removeAlias("dir");
  });

  test.each(["ls notes -l", "ls -l notes", "ls --grep child -l notes", "dir notes"])(
    "%s lists the requested directory",
    async (command) => {
      await Terminal.executeCommands(command);

      const files = Terminal.outputHistory.filter((entry) => entry instanceof RawOutput);
      const markup = files.map(({ raw }) => renderToStaticMarkup(createElement(Fragment, null, raw))).join("");
      expect(markup).toContain("child.txt");
      expect(markup).not.toContain("root-child.txt");
      expect(files).toHaveLength(1);
    },
  );
});
