import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  DEFAULT_SLIDER_POSITION,
  clampSliderPosition,
  nextPositionForKey,
  positionFromClientX,
} from "./before-after.ts";

describe("before-after slider helpers", () => {
  it("clamps slider positions to [0, 100] and handles non-finite input", () => {
    assert.equal(clampSliderPosition(-15), 0);
    assert.equal(clampSliderPosition(125), 100);
    assert.equal(clampSliderPosition(42.36), 42.4);
    assert.equal(clampSliderPosition(Number.NaN), DEFAULT_SLIDER_POSITION);
    assert.equal(clampSliderPosition(Number.POSITIVE_INFINITY), DEFAULT_SLIDER_POSITION);
  });

  it("computes percentage position from pointer coordinates", () => {
    assert.equal(positionFromClientX(150, 100, 200), 25);
    assert.equal(positionFromClientX(200, 100, 200), 50);
    assert.equal(positionFromClientX(50, 100, 200), 0);
    assert.equal(positionFromClientX(450, 100, 200), 100);
    assert.equal(positionFromClientX(150, 100, 0), DEFAULT_SLIDER_POSITION);
  });

  it("computes keyboard adjustments for arrows, shift-arrows, page keys, home, and end", () => {
    assert.equal(nextPositionForKey(50, "ArrowLeft"), 45);
    assert.equal(nextPositionForKey(50, "ArrowRight"), 55);
    assert.equal(nextPositionForKey(50, "ArrowDown"), 45);
    assert.equal(nextPositionForKey(50, "ArrowUp"), 55);
    assert.equal(nextPositionForKey(50, "ArrowLeft", true), 49);
    assert.equal(nextPositionForKey(50, "ArrowRight", true), 51);
    assert.equal(nextPositionForKey(50, "PageDown"), 40);
    assert.equal(nextPositionForKey(50, "PageUp"), 60);
    assert.equal(nextPositionForKey(50, "Home"), 0);
    assert.equal(nextPositionForKey(50, "End"), 100);
    assert.equal(nextPositionForKey(2, "ArrowLeft"), 0);
    assert.equal(nextPositionForKey(98, "ArrowRight"), 100);
    assert.equal(nextPositionForKey(50, "Enter"), null);
  });
});
