import { describe, expect, it } from "vitest";
import { complete, runCommand } from "./commands.js";

const run = (input, history = []) => runCommand(input, { history, now: () => new Date(2026, 0, 2) });
const text = (lines) => lines.map((l) => (typeof l === "string" ? l : l.text)).join("\n");

describe("runCommand", () => {
  it("ignores empty input", () => {
    expect(run("   ")).toEqual({ lines: [] });
  });

  it("lists visible commands in help but not the hidden extras", () => {
    const out = text(run("help").lines);
    expect(out).toContain("open <name>");
    expect(out).toContain("clear");
    expect(out).not.toContain("coffee");
  });

  it("is case-insensitive and supports aliases", () => {
    expect(run("WHOAMI").lines).toEqual(run("about").lines);
    expect(run("exp").lines).toEqual(run("experience").lines);
  });

  it("reports unknown commands using what was typed", () => {
    expect(run("Foo bar").lines[0]).toBe("Unknown command: Foo. Type 'help' to see what's available.");
  });

  it("open: resolves full and partial window names to an action", () => {
    expect(run("open work").action).toEqual({ type: "open", id: "work" });
    expect(run("open EXP").action).toEqual({ type: "open", id: "experience" });
    expect(run("open nowhere").action).toBeUndefined();
    expect(run("open").action).toBeUndefined();
  });

  it("returns screen actions for clear and exit", () => {
    expect(run("clear").action).toEqual({ type: "clear" });
    expect(run("exit").action).toEqual({ type: "close" });
  });

  it("contact returns links (rendered as anchors, never HTML)", () => {
    const { lines } = run("contact");
    expect(lines[0]).toMatchObject({ href: expect.stringMatching(/^mailto:/) });
    expect(lines.every((l) => typeof l === "object" && l.href)).toBe(true);
    // Every label is followed by at least two spaces, so long labels never run into the value.
    expect(lines.every((l) => /^\S.*? {2,}\S+$/.test(l.text))).toBe(true);
  });

  it("echo, date and history use their inputs", () => {
    expect(run("echo  hi   there").lines).toEqual(["hi there"]);
    expect(run("date").lines[0]).toContain("2026");
    expect(run("history", ["help", "ls"]).lines).toEqual(["  1  help", "  2  ls"]);
  });

  it("treats markup as plain text", () => {
    expect(run("echo <img src=x onerror=alert(1)>").lines).toEqual(["<img src=x onerror=alert(1)>"]);
  });
});

describe("complete", () => {
  it.each([
    ["he", "help "],
    ["op", "open "],
    ["e", "e"], // ambiguous: echo, experience, exit
    ["", ""],
    ["open sk", "open skills"],
    ["open x", "open x"],
    ["echo he", "echo he"],
  ])("%j → %j", (input, expected) => {
    expect(complete(input)).toBe(expected);
  });
});
