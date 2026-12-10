import { useEffect, useRef } from "react";

type ScrollAxis = "x" | "y";

export function useSmoothWheelScroll<T extends HTMLElement>(
  axis: ScrollAxis,
  enabled = true,
) {
  const ref = useRef<T>(null);

  useEffect(() => {
    const element = ref.current;
    if (!enabled || !element) return;

    let frame = 0;
    let target = 0;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    const getPosition = () =>
      axis === "x" ? element.scrollLeft : element.scrollTop;

    const setPosition = (value: number) => {
      if (axis === "x") element.scrollLeft = value;
      else element.scrollTop = value;
    };

    const getMaximum = () =>
      Math.max(
        0,
        axis === "x"
          ? element.scrollWidth - element.clientWidth
          : element.scrollHeight - element.clientHeight,
      );

    const clamp = (value: number) => Math.max(0, Math.min(getMaximum(), value));

    const animate = () => {
      const current = getPosition();
      const difference = target - current;

      if (Math.abs(difference) < 0.5) {
        setPosition(target);
        frame = 0;
        return;
      }

      setPosition(current + difference * 0.22);
      frame = requestAnimationFrame(animate);
    };

    const stopAnimation = () => {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
    };

    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey || event.metaKey) return;

      const rawDelta =
        axis === "x"
          ? Math.abs(event.deltaX) > Math.abs(event.deltaY)
            ? event.deltaX
            : event.deltaY
          : event.deltaY;

      if (!rawDelta || getMaximum() === 0) return;

      const multiplier =
        event.deltaMode === 1
          ? 16
          : event.deltaMode === 2
            ? axis === "x"
              ? element.clientWidth
              : element.clientHeight
            : 1;

      const delta = rawDelta * multiplier;
      const isFineScroll = event.deltaMode === 0 && Math.abs(delta) < 40;

      // Preserve native smooth trackpad scrolling vertically.
      if (axis === "y" && isFineScroll && !reducedMotion.matches) {
        stopAnimation();
        target = getPosition();
        return;
      }

      // Direct horizontal movement for fine trackpad input
      // and reduced-motion accessibility preferences.
      if (isFineScroll || reducedMotion.matches) {
        const next = clamp(getPosition() + delta);
        if (next === getPosition()) return;

        event.preventDefault();
        stopAnimation();
        setPosition(next);
        target = next;
        return;
      }

      if (!frame) target = getPosition();

      const next = clamp(target + delta);
      if (next === target) return;

      event.preventDefault();
      target = next;

      if (!frame) frame = requestAnimationFrame(animate);
    };

    element.addEventListener("wheel", onWheel, {
      passive: false,
    });

    return () => {
      element.removeEventListener("wheel", onWheel);
      stopAnimation();
    };
  }, [enabled, axis]);

  return ref;
}
