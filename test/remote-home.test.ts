import { expect, test } from "bun:test";
import { homeUrl, isRemoteAddress } from "../web/manage/src/lib/remote-home";

test("remote home: only a non-loopback address counts as remote", () => {
  for (const h of ["localhost", "LOCALHOST", "127.0.0.1", "[::1]", "::1"]) expect(isRemoteAddress(h)).toBe(false);
  for (const h of ["mac.tail.ts.net", "100.77.51.62", "192.168.1.5"]) expect(isRemoteAddress(h)).toBe(true);
});

test("remote home: hands only a well-formed token to the home page", () => {
  const tok = "a".repeat(64);
  expect(homeUrl(tok)).toBe(`/#token=${tok}`);
  expect(homeUrl(null)).toBe("/");
  expect(homeUrl("abc")).toBe("/");
  expect(homeUrl("x".repeat(64))).toBe("/");
});
