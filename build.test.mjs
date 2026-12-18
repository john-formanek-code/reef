import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import "./build.mjs";

function main(file) {
  return readFileSync(file, "utf8").match(/<main\b[^>]*>([\s\S]*?)<\/main>/)[1].trim();
}

test("direct visits render only the selected page, including its nested sections", () => {
  // Use the next page opening as the boundary, independent of how the build pairs closing tags.
  const pages = main("index.html").split(/(?=<section [^>]*data-page=")/);
  for (const page of pages) {
    const path = page.match(/data-page="([^"]+)"/)[1];
    const file = path === "404" ? "dist/404.html" : join("dist", path, "index.html");
    const visible = main(file).replace(/<template data-route-content>[\s\S]*?<\/template>/g, "").trim();
    const expected = page.trim().replace(/^(<section [^>]*?) hidden>/, "$1>");
    assert.equal(visible.replace(/ data-description="[^"]*"/, ""), expected, path);
  }
});
