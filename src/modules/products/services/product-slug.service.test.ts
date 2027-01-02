import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { slugifyProductName } from "@/modules/products";

describe("slugifyProductName", () => {
  it("lowercases and hyphenates words", () => {
    assert.equal(slugifyProductName("Campera de Denim Reciclado"), "campera-de-denim-reciclado");
  });

  it("folds accents and the enie into ASCII", () => {
    assert.equal(slugifyProductName("Gorra Cañamo"), "gorra-canamo");
    assert.equal(slugifyProductName("Shampoo Sólido"), "shampoo-solido");
  });

  it("collapses separators and strips symbols", () => {
    assert.equal(
      slugifyProductName("  Shampoo  Sólido  100% Natural "),
      "shampoo-solido-100-natural",
    );
  });

  it("returns an empty string when there is no alphanumeric content", () => {
    assert.equal(slugifyProductName("---"), "");
  });

  it("caps the slug length without leaving a trailing hyphen", () => {
    const slug = slugifyProductName(`${"a".repeat(79)} b`);

    assert.equal(slug.length, 79);
    assert.equal(slug, "a".repeat(79));
  });
});
