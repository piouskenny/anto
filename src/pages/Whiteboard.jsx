import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Eraser,
  ImagePlus,
  PenTool,
  Send,
  Trash2,
  Undo2,
} from 'lucide-react';
import { useSpace } from '../context/SpaceContext';

const COLORS = [
  { name: 'Cobalt Blue', value: '#2563EB' },
  { name: 'Sky Blue', value: '#60A5FA' },
  { name: 'Midnight', value: '#1E293B' },
  { name: 'Lavender', value: '#8B5CF6' },
  { name: 'Rose', value: '#EC4899' },
  { name: 'Emerald', value: '#10B981' },
];

export default function Whiteboard({ onBack }) {
  const { whiteboardState, profiles, saveWhiteboard, uploadPhoto, showToast } = useSpace();
  const canvasRef = useRef(null);
  const isDrawingRef = useRef(false);
  const lastPointRef = useRef(null);
  const historyRef = useRef([]);

  const [color, setColor] = useState('#2563EB');
  const [brushSize, setBrushSize] = useState(5);
  const [eraser, setEraser] = useState(false);
  const [canUndo, setCanUndo] = useState(false);
  const [savingToGallery, setSavingToGallery] = useState(false);

  const fillCanvasWhite = useCallback((ctx, width, height) => {
    ctx.save();
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }, []);

  // Initialize canvas and load synced snapshot
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    fillCanvasWhite(ctx, canvas.width, canvas.height);

    if (whiteboardState?.canvas_data_url) {
      const img = new Image();
      img.onload = () => {
        fillCanvasWhite(ctx, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      };
      img.src = whiteboardState.canvas_data_url;
    }
  }, [whiteboardState?.canvas_data_url, fillCanvasWhite]);

  const pushHistory = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    historyRef.current.push(canvas.toDataURL('image/png'));
    if (historyRef.current.length > 20) historyRef.current.shift();
    setCanUndo(historyRef.current.length > 0);
  };

  const getCoords = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const handlePointerDown = (e) => {
    e.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.setPointerCapture(e.pointerId);
    pushHistory();
    isDrawingRef.current = true;
    const pt = getCoords(e);
    lastPointRef.current = pt;

    const ctx = canvas.getContext('2d');
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, (eraser ? brushSize * 2 : brushSize) / 2, 0, Math.PI * 2);
    ctx.fillStyle = eraser ? '#FFFFFF' : color;
    ctx.fill();
  };

  const handlePointerMove = (e) => {
    if (!isDrawingRef.current) return;
    e.preventDefault();
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const pt = getCoords(e);
    const prev = lastPointRef.current || pt;

    ctx.beginPath();
    ctx.moveTo(prev.x, prev.y);
    ctx.lineTo(pt.x, pt.y);
    ctx.strokeStyle = eraser ? '#FFFFFF' : color;
    ctx.lineWidth = eraser ? brushSize * 2.2 : brushSize;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();

    lastPointRef.current = pt;
  };

  const handlePointerUp = () => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    lastPointRef.current = null;
    const canvas = canvasRef.current;
    if (canvas) {
      saveWhiteboard(canvas.toDataURL('image/png'), true);
    }
  };

  const handleUndo = () => {
    const canvas = canvasRef.current;
    if (!canvas || historyRef.current.length === 0) return;
    const prevUrl = historyRef.current.pop();
    setCanUndo(historyRef.current.length > 0);
    const ctx = canvas.getContext('2d');
    const img = new Image();
    img.onload = () => {
      fillCanvasWhite(ctx, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      saveWhiteboard(canvas.toDataURL('image/png'), true);
    };
    img.src = prevUrl;
  };

  const handleClear = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    pushHistory();
    const ctx = canvas.getContext('2d');
    fillCanvasWhite(ctx, canvas.width, canvas.height);
    saveWhiteboard(canvas.toDataURL('image/png'), true);
    showToast('Canvas cleared');
  };

  const handleSendDoodle = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    saveWhiteboard(canvas.toDataURL('image/png'), false);
  };

  const handleSaveToGallery = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    setSavingToGallery(true);
    try {
      await uploadPhoto(canvas.toDataURL('image/png'), 'Whiteboard doodle 💙');
    } finally {
      setSavingToGallery(false);
    }
  };

  const lastEditor =
    profiles.find((p) => p.id === whiteboardState?.updated_by)?.display_name || null;

  return (
    <div className="space-y-4 animate-fade-up">
      {/* Header */}
      <div className="flex items-center justify-between pt-1">
        <div className="flex items-center gap-2.5">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="our-glass-pill flex h-9 w-9 items-center justify-center rounded-2xl text-[#1E293B] hover:text-[#2563EB]"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
          )}
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-[#1E293B]">
              Shared Whiteboard
            </h1>
            <p className="text-xs font-medium text-[#64748B]">
              {lastEditor ? `Last doodle by ${lastEditor}` : 'Draw something together'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleSendDoodle}
          className="our-glass-button inline-flex items-center gap-1.5 rounded-2xl px-3.5 py-2.5 text-xs font-bold"
        >
          <Send className="h-3.5 w-3.5" />
          Send Doodle
        </button>
      </div>

      {/* Canvas Card */}
      <div className="our-card overflow-hidden p-3">
        <canvas
          ref={canvasRef}
          width={720}
          height={820}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          style={{ touchAction: 'none' }}
          className="aspect-[720/820] w-full rounded-2xl border border-blue-100 bg-white cursor-crosshair"
        />
      </div>

      {/* Drawing Controls */}
      <div className="our-card p-4 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {COLORS.map((c) => {
              const active = !eraser && color === c.value;
              return (
                <button
                  key={c.value}
                  type="button"
                  title={c.name}
                  onClick={() => {
                    setEraser(false);
                    setColor(c.value);
                  }}
                  style={{ backgroundColor: c.value }}
                  className={`h-7 w-7 rounded-full transition ${
                    active ? 'ring-2 ring-offset-2 ring-[#2563EB] scale-110' : 'opacity-85'
                  }`}
                />
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setEraser((e) => !e)}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
              eraser
                ? 'our-glass-pill-active'
                : 'our-glass-soft-btn'
            }`}
          >
            {eraser ? <Eraser className="h-3.5 w-3.5" /> : <PenTool className="h-3.5 w-3.5" />}
            {eraser ? 'Eraser On' : 'Brush'}
          </button>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold text-[#64748B]">Size</span>
          <input
            type="range"
            min="2"
            max="24"
            value={brushSize}
            onChange={(e) => setBrushSize(Number(e.target.value))}
            className="flex-1 accent-[#2563EB]"
          />
          <span className="w-8 text-right text-xs font-bold text-[#1E293B]">
            {brushSize}px
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={handleUndo}
            disabled={!canUndo}
            className="our-glass-pill inline-flex items-center justify-center gap-1.5 rounded-2xl py-2.5 text-xs font-bold text-[#1E293B] disabled:opacity-40"
          >
            <Undo2 className="h-3.5 w-3.5" />
            Undo
          </button>

          <button
            type="button"
            onClick={handleClear}
            className="our-glass-pill inline-flex items-center justify-center gap-1.5 rounded-2xl py-2.5 text-xs font-bold text-rose-600 hover:bg-rose-50/70"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear
          </button>

          <button
            type="button"
            onClick={handleSaveToGallery}
            disabled={savingToGallery}
            className="our-glass-soft-btn inline-flex items-center justify-center gap-1.5 rounded-2xl py-2.5 text-xs font-bold disabled:opacity-50"
          >
            <ImagePlus className="h-3.5 w-3.5" />
            {savingToGallery ? 'Saving...' : 'To Gallery'}
          </button>
        </div>
      </div>
    </div>
  );
}
