import { useEffect, useRef, useState } from "react";

import { selectActiveEditor, useEditorStore } from "../../store/editorStore";

import type { ToolType } from "../../types/schema";
import Breadcrumb from "../Breadcrumb/Breadcrumb";
import ToolPalette from "../ToolPalette/ToolPalette";
import { InputHandler } from "./InputHandling/InputHandler";
import {
  calculateFitViewport,
  ViewportController,
} from "./InputHandling/ViewportController";
import { OverlayInteractionState } from "./OverlayInteractionState";
import { elementRenderer } from "./Render/ElementRenderer";
import { Renderer } from "./Render/Renderer";
import { BrushTool } from "./Tools/BrushTool";
import { EllipseTool } from "./Tools/EllipseTool";
import { RectangleSelectTool } from "./Tools/RectangleSelectTool";
import { RectangleTool } from "./Tools/RectangleTool";
import { SelectTool } from "./Tools/SelectTool";
import type { Tool } from "./Tools/Tool";
import { ToolController } from "./Tools/ToolController";

import "./CanvasArea.css";

export default function CanvasArea() {
  const artboardSize = useEditorStore(
    (state) => selectActiveEditor(state)?.artboardSize ?? null,
  );
  const zoom = useEditorStore(
    (state) => selectActiveEditor(state)?.viewport.zoom ?? 1,
  );

  //useStates
  const [viewportSize, setViewportSize] = useState({
    width: 0,
    height: 0,
  });

  //local variables
  const fitZoom = artboardSize
    ? calculateFitViewport(viewportSize, artboardSize)?.zoom
    : undefined;

  // DOM references
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const overlayCanvasRef = useRef<HTMLCanvasElement>(null);
  const fpsCanvasRef = useRef<HTMLCanvasElement>(null);
  const viewportControllerRef = useRef<ViewportController | null>(null);

  // instantiate renderer + handler once
  useEffect(() => {
    const canvas = canvasRef.current;
    const overlayCanvas = overlayCanvasRef.current;
    const fpsCanvas = fpsCanvasRef.current;
    if (!canvas || !overlayCanvas || !fpsCanvas) return;

    const overlayInteractionState = new OverlayInteractionState();

    const rectangleTool = new RectangleTool();
    const ellipseTool = new EllipseTool();
    const selectTool = new SelectTool(canvas, overlayInteractionState);
    const rectangleSelectTool = new RectangleSelectTool(
      canvas,
      overlayInteractionState,
    );
    const brushTool = new BrushTool(canvas);

    const tools = new Map<ToolType, Tool>([
      ["rectangle", rectangleTool],
      ["ellipse", ellipseTool],
      ["select", selectTool],
      ["rectangleSelect", rectangleSelectTool],
      ["brush", brushTool],
    ]);

    const toolController = new ToolController(tools);

    const renderer = new Renderer(
      canvas,
      overlayCanvas,
      fpsCanvas,
      elementRenderer,
      overlayInteractionState,
    );

    const viewportController = new ViewportController();
    viewportControllerRef.current = viewportController;

    const handler = new InputHandler(toolController, viewportController);

    //passive: false lets us call preventDefault on wheel
    canvas.addEventListener("wheel", handler.handleWheel, { passive: false });
    canvas.addEventListener("mousedown", handler.handleMouseDown);
    window.addEventListener("mousemove", handler.handleMouseMove);
    window.addEventListener("mouseup", handler.handleMouseUp);
    canvas.addEventListener("click", handler.handleMouseClick);

    //resize
    let lastWidth = 0;
    let lastHeight = 0;

    const resizeCanvas = () => {
      const width = canvas.offsetWidth;
      const height = canvas.offsetHeight;

      if (width < 0 || height < 0) return;
      if (width === lastWidth && height === lastHeight) return;

      lastWidth = width;
      lastHeight = height;

      if (canvas.width !== width) canvas.width = width;
      if (canvas.height !== height) canvas.height = height;

      renderer.resizeOverlay(width, height);

      setViewportSize({ width, height });

      viewportController.setViewportSize(width, height);

      renderer.drawFrame();
    };

    const resizeObserver = new ResizeObserver(resizeCanvas);
    resizeObserver.observe(canvas);
    resizeCanvas();
    //resize

    return () => {
      //cleanup
      canvas.removeEventListener("wheel", handler.handleWheel);
      canvas.removeEventListener("mousedown", handler.handleMouseDown);
      window.removeEventListener("mousemove", handler.handleMouseMove);
      window.removeEventListener("mouseup", handler.handleMouseUp);
      canvas.removeEventListener("click", handler.handleMouseClick);

      //resizeObserver
      resizeObserver.disconnect();

      //select tool cleanup
      selectTool.dispose();

      //renderer cleanup
      renderer.dispose();

      //viewport clenaup
      viewportController.dispose();
    };
  }, []);

  return (
    <div className="canvas-area">
      <div className="canvas-breadcrumb-bar">
        <Breadcrumb />
      </div>
      <div className="canvas-viewport">
        <canvas ref={canvasRef} className="editor-canvas" />
        <canvas ref={overlayCanvasRef} className="overlay-canvas" />
        <canvas
          ref={fpsCanvasRef}
          className="fps-canvas"
          width={58}
          height={20}
        />
        <ToolPalette />
        {fitZoom !== undefined && (
          <div
            className="zoom-indicator"
            onClick={() => {
              viewportControllerRef.current?.fitViewport();
            }}
          >
            {Math.round((zoom / fitZoom) * 100)}%
          </div>
        )}
      </div>
    </div>
  );
}
