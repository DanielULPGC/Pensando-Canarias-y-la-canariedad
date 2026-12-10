import React, { useRef, useState } from 'react';
import { Eraser, Image as ImageIcon, Pencil, Trash2 } from 'lucide-react';

interface DrawingImageControlProps {
  label: string;
  helperText?: string;
  value?: string;
  darkBackground?: boolean;
  onChange: (dataUrl: string) => void;
}

const INK_COLORS = [
  { name: 'Basalto', hex: '#1C1917' },
  { name: 'Atlántico', hex: '#144E6B' },
  { name: 'Barro', hex: '#9A4426' },
  { name: 'Drago', hex: '#3D5A45' },
  { name: 'Arena', hex: '#EAB308' },
  { name: 'Tiza clara', hex: '#FAF7F2' },
];

export function DrawingImageControl({
  label,
  helperText,
  value,
  darkBackground = false,
  onChange,
}: DrawingImageControlProps) {
  const [drawingOpen, setDrawingOpen] = useState(false);
  const [inkColor, setInkColor] = useState(darkBackground ? '#FAF7F2' : '#1C1917');
  const [isDrawing, setIsDrawing] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const getCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const initCanvasBackground = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = darkBackground ? '#181715' : '#FAF7F2';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  };

  const openSketchpad = () => {
    setDrawingOpen(true);
    window.setTimeout(() => {
      initCanvasBackground();
      if (value && canvasRef.current) {
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        const img = new Image();
        img.onload = () => {
          const scale = Math.min(canvas.width / img.width, canvas.height / img.height);
          const drawW = img.width * scale;
          const drawH = img.height * scale;
          const dx = (canvas.width - drawW) / 2;
          const dy = (canvas.height - drawH) / 2;
          ctx.drawImage(img, dx, dy, drawW, drawH);
        };
        img.src = value;
      }
    }, 30);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    canvas.setPointerCapture(e.pointerId);
    const { x, y } = getCoords(e);
    ctx.strokeStyle = inkColor;
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y);
    setIsDrawing(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const { x, y } = getCoords(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const handlePointerUp = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
  };

  const saveCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL('image/jpeg', 0.72);
    onChange(dataUrl);
    setDrawingOpen(false);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) {
      e.target.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') return;
      const img = new Image();
      img.onload = () => {
        const maxDim = 420;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const offscreen = document.createElement('canvas');
        offscreen.width = Math.max(1, Math.round(img.width * scale));
        offscreen.height = Math.max(1, Math.round(img.height * scale));
        const ctx = offscreen.getContext('2d');
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, offscreen.width, offscreen.height);
        onChange(offscreen.toDataURL('image/jpeg', 0.72));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <div className="rounded-lg border border-[#E2D9C8] bg-[#FAF7F2]/80 p-3.5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-medium text-[#1C1917]">{label}</p>
          {helperText && <p className="text-[11px] text-[#57534E]">{helperText}</p>}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={openSketchpad}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-white bg-[#144E6B] rounded-lg hover:bg-[#0E3A50] cursor-pointer whitespace-nowrap"
          >
            <Pencil className="w-3.5 h-3.5" />
            Dibujar
          </button>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-[#1C1917] bg-white border border-[#E2D9C8] rounded-lg hover:border-[#144E6B] cursor-pointer whitespace-nowrap"
          >
            <ImageIcon className="w-3.5 h-3.5" />
            Subir foto
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={handleImageUpload}
            className="hidden"
          />
        </div>
      </div>

      {drawingOpen && (
        <div className="space-y-2.5 pt-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              {INK_COLORS.map((c) => (
                <button
                  key={c.hex}
                  type="button"
                  onClick={() => setInkColor(c.hex)}
                  aria-label={`Color ${c.name}`}
                  className={`w-6 h-6 rounded-full border cursor-pointer ${
                    inkColor === c.hex ? 'ring-2 ring-[#144E6B] border-white' : 'border-[#D4C7B2]'
                  }`}
                  style={{ backgroundColor: c.hex }}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={initCanvasBackground}
              className="inline-flex items-center gap-1 text-xs text-[#57534E] hover:text-[#1C1917] cursor-pointer"
            >
              <Eraser className="w-3.5 h-3.5" />
              Limpiar
            </button>
          </div>

          <canvas
            ref={canvasRef}
            width={360}
            height={220}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="w-full rounded-lg border border-[#E2D9C8] touch-none cursor-crosshair"
          />

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setDrawingOpen(false)}
              className="px-3 py-1.5 text-xs text-[#57534E] cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={saveCanvas}
              className="px-3.5 py-1.5 text-xs font-medium text-white bg-[#144E6B] rounded-lg hover:bg-[#0E3A50] cursor-pointer"
            >
              Usar este dibujo
            </button>
          </div>
        </div>
      )}

      {value && !drawingOpen && (
        <div className="flex items-start gap-3 pt-1">
          <img
            src={value}
            alt="Dibujo o imagen del estudiante"
            className="w-24 h-20 object-cover rounded-lg border border-[#E2D9C8] bg-white"
          />
          <button
            type="button"
            onClick={() => onChange('')}
            className="inline-flex items-center gap-1 text-xs text-[#9A4426] hover:underline cursor-pointer mt-1"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Quitar imagen
          </button>
        </div>
      )}
    </div>
  );
}
