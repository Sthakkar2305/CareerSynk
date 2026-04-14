const test = require("node:test");
const assert = require("node:assert/strict");

const parseCookies = require("../src/utils/parseCookies");

test("parseCookies reads cookie header pairs", () => {
  const cookies = parseCookies("token=abc123; theme=dark");

  assert.deepEqual(cookies, {
    token: "abc123",
    theme: "dark",
  });
});

test("parseCookies decodes encoded values and ignores malformed segments", () => {
  const cookies = parseCookies("token=hello%20world; invalid-cookie; user=42");

  assert.deepEqual(cookies, {
    token: "hello world",
    user: "42",
  });
});
