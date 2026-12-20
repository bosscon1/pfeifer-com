export const DEFAULT_SLIDER_POSITION = 50;
export const SLIDER_STEP = 5;
export const SLIDER_FINE_STEP = 1;
export const SLIDER_LARGE_STEP = 10;

export function clampSliderPosition(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_SLIDER_POSITION;
  return Math.min(100, Math.max(0, Math.round(value * 10) / 10));
}

export function positionFromClientX(clientX: number, rectLeft: number, rectWidth: number): number {
  if (!Number.isFinite(rectWidth) || rectWidth <= 0) {
    return DEFAULT_SLIDER_POSITION;
  }
  const ratio = (clientX - rectLeft) / rectWidth;
  return clampSliderPosition(ratio * 100);
}

export function nextPositionForKey(
  current: number,
  key: string,
  shiftKey = false,
): number | null {
  const step = shiftKey ? SLIDER_FINE_STEP : SLIDER_STEP;
  switch (key) {
    case "ArrowLeft":
    case "ArrowDown":
      return clampSliderPosition(current - step);
    case "ArrowRight":
    case "ArrowUp":
      return clampSliderPosition(current + step);
    case "PageDown":
      return clampSliderPosition(current - SLIDER_LARGE_STEP);
    case "PageUp":
      return clampSliderPosition(current + SLIDER_LARGE_STEP);
    case "Home":
      return 0;
    case "End":
      return 100;
    default:
      return null;
  }
}
