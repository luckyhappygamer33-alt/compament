import "./LayerPreview.css";

interface LayerPreviewProps {
  active: boolean;
  locked: boolean;
  visible: boolean;
}

export default function LayerPreview({
  active,
  locked,
  visible,
}: LayerPreviewProps) {
  return (
    <div
      className="layer-preview"
      data-active={active}
      data-locked={locked}
      data-visible={visible}
    >
      <canvas className="layer-preview-canvas" />
    </div>
  );
}
