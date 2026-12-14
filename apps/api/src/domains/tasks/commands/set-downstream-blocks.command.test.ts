import { describe, expect, it } from "vitest";
import { diffDownstreamTaskIds } from "./set-downstream-blocks.command.js";

describe("diffDownstreamTaskIds", () => {
  it("adds tasks that are not already blocked and removes tasks left out of the set", () => {
    expect(diffDownstreamTaskIds(["a", "b"], ["b", "c"])).toEqual({
      add: ["c"],
      remove: ["a"],
    });
  });

  it("treats a repeated id as one task", () => {
    expect(diffDownstreamTaskIds([], ["a", "a"])).toEqual({
      add: ["a"],
      remove: [],
    });
  });
});
