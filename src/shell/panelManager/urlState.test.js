import { describe, expect, it } from "vitest";
import { parseOpenIds, serializeSearch } from "./urlState.js";

const ids = ["about", "work", "contact"];

describe("parseOpenIds", () => {
  it.each([
    ["", []],
    ["?", []],
    ["?about", ["about"]],
    ["?work&about", ["work", "about"]],
    ["?about&about&ABOUT", ["about"]],
    ["?about=1&work=", ["about", "work"]],
    ["?nope&utm_source=x&contact", ["contact"]],
    ["?%61bout", ["about"]],
    ["?%E0%A4%A&about", ["about"]],
  ])("%s → %j", (search, expected) => {
    expect(parseOpenIds(search, ids)).toEqual(expected);
  });
});

describe("serializeSearch", () => {
  it("writes open ids and drops closed ones", () => {
    expect(serializeSearch("?about&work", ["work"], ids)).toBe("?work");
    expect(serializeSearch("?about", [], ids)).toBe("");
  });

  it("preserves unrelated params in place, before window ids", () => {
    expect(serializeSearch("?utm_source=x&about&ref=y", ["contact", "about"], ids)).toBe(
      "?utm_source=x&ref=y&contact&about"
    );
  });

  it("round-trips", () => {
    const search = serializeSearch("?utm=1", ["work", "about"], ids);
    expect(parseOpenIds(search, ids)).toEqual(["work", "about"]);
  });
});
