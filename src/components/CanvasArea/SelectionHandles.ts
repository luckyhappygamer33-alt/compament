export {
  type HandleType,
  type Handle,
  SELECTION_PADDING,
  getHandlePositions,
  getRotateHandlePosition,
};

const SELECTION_PADDING = 10;

type HandleType = "n" | "s" | "e" | "w" | "nw" | "ne" | "sw" | "se" | "rotate";

interface Handle {
  type: HandleType;
  x: number;
  y: number;
}

function getHandlePositions(
  element: {
    position: { x: number; y: number };
    size: { width: number; height: number };
  },
  padding: number,
): Handle[] {
  const { x, y } = element.position;
  const { width, height } = element.size;
  const l = x - padding;
  const r = x + width + padding;
  const t = y - padding;
  const b = y + height + padding;
  const mx = (l + r) / 2;
  const my = (t + b) / 2;

  return [
    { type: "nw", x: l, y: t },
    { type: "n", x: mx, y: t },
    { type: "ne", x: r, y: t },
    { type: "e", x: r, y: my },
    { type: "se", x: r, y: b },
    { type: "s", x: mx, y: b },
    { type: "sw", x: l, y: b },
    { type: "w", x: l, y: my },
  ];
}

function getRotateHandlePosition(
  element: {
    position: { x: number; y: number };
    size: { width: number; height: number };
  },
  padding: number,
  zoom: number,
) {
  const cx = element.position.x + element.size.width / 2; //center x
  const ty = element.position.y - padding; //top y
  const offset = 30 / zoom; // constant screen distance regardless of zoom

  return {
    x: cx,
    y: ty - offset,
  };
}
