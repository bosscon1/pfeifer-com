import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  INLINE_PHOTO_SLOTS,
  getInlinePhotoSlot,
  isInlinePhotoSlotId,
  isSafeLocalImagePath,
  resolveInlinePhoto,
  type InlinePhotoManifest,
} from "./inline-photos.ts";

describe("inline-photos registry", () => {
  it("contains unique slot IDs covering all required pages", () => {
    const ids = INLINE_PHOTO_SLOTS.map((slot) => slot.id);
    assert.equal(new Set(ids).size, ids.length);
    assert.equal(ids.length, 27);

    const pages = new Set<string>(INLINE_PHOTO_SLOTS.map((slot) => slot.page));
    for (const requiredPage of [
      "/",
      "/about/",
      "/peachtree-city-ga/",
      "/tyrone-ga/",
      "/fayetteville-ga/",
      "/brooks-ga/",
      "/newnan-ga/",
      "/senoia-ga/",
      "/grantville-ga/",
      "/detached-garages/",
      "/covered-porches-by-pfeifer/",
      "/decking-and-handrails/",
      "/full-home-remodels/",
    ]) {
      assert.ok(pages.has(requiredPage), `Expected slot for page ${requiredPage}`);
    }
  });

  it("validates known and unknown slot IDs", () => {
    assert.equal(isInlinePhotoSlotId("home-story"), true);
    assert.equal(isInlinePhotoSlotId("city-peachtree-city"), true);
    assert.equal(isInlinePhotoSlotId("decking-kdat-lumber"), true);
    assert.equal(isInlinePhotoSlotId("not-a-real-slot"), false);
  });

  it("enforces safe local image paths", () => {
    assert.equal(isSafeLocalImagePath("/images/inline/home-story.jpg"), true);
    assert.equal(isSafeLocalImagePath("/images/pfeifer-top-500-newspaper.webp"), true);
    assert.equal(isSafeLocalImagePath("/images/../secrets.jpg"), false);
    assert.equal(isSafeLocalImagePath("https://example.com/a.jpg"), false);
    assert.equal(isSafeLocalImagePath("/images/inline/script.svg"), false);
    assert.equal(isSafeLocalImagePath("/images/inline/home-story.jpg?v=1"), false);
  });

  it("resolves curated defaults and prefers manifest overrides", () => {
    const curated = resolveInlinePhoto("home-story", {});
    assert.ok(curated);
    assert.equal(curated.src, "/images/pfeifer-top-500-newspaper.webp");
    assert.equal(curated.isOverride, false);

    assert.equal(resolveInlinePhoto("city-tyrone", {}), null);

    const manifest: InlinePhotoManifest = {
      "home-story": {
        src: "/images/inline/home-story.jpg",
        alt: "Updated story photo",
        updatedAt: "2026-12-20T12:00:00.000Z",
        source: "upload",
      },
      "city-tyrone": {
        src: "/images/garages/pfeifer-detached-garage-01.jpg",
        alt: "Tyrone project",
        updatedAt: "2026-12-20T12:05:00.000Z",
        source: "library",
      },
      "city-brooks": {
        src: "/images/../bad.jpg",
        updatedAt: "2026-12-20T12:05:00.000Z",
        source: "upload",
      },
    };

    const overridden = resolveInlinePhoto("home-story", manifest);
    assert.ok(overridden);
    assert.equal(overridden.src, "/images/inline/home-story.jpg");
    assert.equal(overridden.alt, "Updated story photo");
    assert.equal(overridden.isOverride, true);

    const tyrone = resolveInlinePhoto("city-tyrone", manifest);
    assert.ok(tyrone);
    assert.equal(tyrone.src, "/images/garages/pfeifer-detached-garage-01.jpg");
    assert.equal(tyrone.alt, "Tyrone project");

    // Unsafe path in manifest is ignored cleanly
    assert.equal(resolveInlinePhoto("city-brooks", manifest), null);
    assert.equal(getInlinePhotoSlot("about-top-500")?.defaultSrc, "/images/pfeifer-top-500-newspaper.webp");
  });
});
