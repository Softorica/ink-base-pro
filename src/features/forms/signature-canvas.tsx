"use client";

import { useEffect, useRef } from "react";
import SignaturePad from "signature_pad";

export function SignatureCanvas({ label, onChange }: { label: string; onChange: (value: string) => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const onChangeRef = useRef(onChange);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }
    const pad = new SignaturePad(canvas, { penColor: "#111111", backgroundColor: "rgb(255, 255, 255)" });
    const resize = () => {
      const strokes = pad.toData();
      const ratio = Math.max(window.devicePixelRatio || 1, 1);
      const width = canvas.parentElement?.clientWidth ?? 280;
      canvas.width = Math.floor(width * ratio);
      canvas.height = Math.floor(120 * ratio);
      canvas.getContext("2d")?.setTransform(ratio, 0, 0, ratio, 0, 0);
      pad.clear();
      if (strokes.length > 0) {
        pad.fromData(strokes);
      }
    };
    resize();
    const notify = () => onChangeRef.current(pad.isEmpty() ? "" : pad.toDataURL());
    pad.addEventListener("endStroke", notify);
    window.addEventListener("resize", resize);
    return () => {
      pad.removeEventListener("endStroke", notify);
      window.removeEventListener("resize", resize);
      pad.off();
    };
  }, []);

  return (
    <div className="w-full max-w-full overflow-hidden">
      <canvas ref={canvasRef} aria-label={label} className="block h-[120px] w-full max-w-full rounded-md border border-input bg-white" />
    </div>
  );
}
