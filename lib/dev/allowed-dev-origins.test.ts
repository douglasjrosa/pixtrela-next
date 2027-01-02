import { describe, expect, it } from "vitest";

import { parseAllowedDevOrigins } from "./allowed-dev-origins";

describe("parseAllowedDevOrigins", () => {
  it("keeps the configured dev hosts", () => {
    expect(
      parseAllowedDevOrigins(
        "pixtrela.tailef3c2f.ts.net, nas, pixtrela",
      ),
    ).toEqual(["pixtrela.tailef3c2f.ts.net", "nas", "pixtrela"]);
  });

  it("returns an empty list when no hosts are configured", () => {
    expect(parseAllowedDevOrigins(undefined)).toEqual([]);
    expect(parseAllowedDevOrigins("")).toEqual([]);
  });
});
