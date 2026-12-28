import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { uniquePhotos } from "./unique-photos.ts";

describe("uniquePhotos", () => {
  const photo = { bytes: 100, date: "2026-10-14T13:45:23", width: 4, height: 3 };

  it("drops a second copy from another gallery and keeps different pictures", () => {
    const other = { ...photo, bytes: 101 };
    assert.deepEqual(uniquePhotos([photo, { ...photo }, other]), [photo, other]);
  });

  it("keeps photos whose size is unknown", () => {
    assert.equal(uniquePhotos([{ date: photo.date }, { date: photo.date }]).length, 2);
  });
});
