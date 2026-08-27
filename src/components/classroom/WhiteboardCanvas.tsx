import React, { useRef, useState, useEffect, useCallback } from 'react';
import {
  Pencil,
  Highlighter,
  Eraser,
  Square,
  Circle as CircleIcon,
  Triangle,
  Star,
  ArrowRight,
  ArrowLeftRight,
  Minus,
  Type,
  RotateCcw,
  RotateCw,
  Trash2,
  Download,
  StickyNote,
  Sparkles,
  Grid,
  Palette,
  Maximize2,
  Check,
  X,
  Layers,
  FileText,
  MousePointer2,
  Plus,
  ChevronLeft,
  ChevronRight,
  Copy,
  Code,
  ZoomIn,
  ZoomOut,
  Move,
} from 'lucide-react';

interface WhiteboardCanvasProps {
  roomId: string;
}

type Tool =
  | 'pen'
  | 'highlighter'
  | 'eraser'
  | 'laser'
  | 'rect'
  | 'roundedRect'
  | 'circle'
  | 'triangle'
  | 'star'
  | 'diamond'
  | 'line'
  | 'arrow'
  | 'doubleArrow'
  | 'text'
  | 'sticky'
  | 'codeStamp';

type GridType = 'dots' | 'grid' | 'lines' | 'isometric' | 'blank' | 'blueprint';

interface ActiveSticky {
  id: string;
  x: number;
  y: number;
  text: string;
  color: string;
}

interface WhiteboardSlide {
  id: string;
  title: string;
  dataUrl?: string;
  stickies: ActiveSticky[];
  gridStyle: GridType;
}

export const WhiteboardCanvas: React.FC<WhiteboardCanvasProps> = ({ roomId }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Multi-Slide System
  const [slides, setSlides] = useState<WhiteboardSlide[]>([
    {
      id: 'slide_1',
      title: 'Slide 1',
      stickies: [
        {
          id: 'st_1',
          x: 40,
          y: 60,
          text: '📌 Virtual Classroom Whiteboard\n• Draw architecture diagrams\n• Live multi-page notes & shapes\n• Draggable stickies & code stamps',
          color: '#fef08a',
        },
      ],
      gridStyle: 'dots',
    },
  ]);
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);

  const [tool, setTool] = useState<Tool>('pen');
  const [color, setColor] = useState<string>('#4f46e5');
  const [lineWidth, setLineWidth] = useState<number>(3);
  const [gridStyle, setGridStyle] = useState<GridType>('dots');
  const [isDrawing, setIsDrawing] = useState(false);
  const [startPos, setStartPos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [history, setHistory] = useState<ImageData[]>([]);
  const [historyStep, setHistoryStep] = useState<number>(-1);
  const [previewSnapshot, setPreviewSnapshot] = useState<ImageData | null>(null);

  // Zoom & Pan
  const [zoomLevel, setZoomLevel] = useState<number>(1);

  // Text Tool State
  const [textInputState, setTextInputState] = useState<{
    visible: boolean;
    x: number;
    y: number;
    text: string;
    fontSize: number;
  }>({
    visible: false,
    x: 0,
    y: 0,
    text: '',
    fontSize: 16,
  });

  // Sticky Notes State (Synced to current slide)
  const [stickies, setStickies] = useState<ActiveSticky[]>(slides[0].stickies);
  const [draggingStickyId, setDraggingStickyId] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  // Code / Math Stamp Modal
  const [codeStampModalOpen, setCodeStampModalOpen] = useState(false);
  const [codeSnippetText, setCodeSnippetText] = useState(
    `function binarySearch(arr, target) {\n  let left = 0, right = arr.length - 1;\n  while (left <= right) {\n    const mid = Math.floor((left + right) / 2);\n    if (arr[mid] === target) return mid;\n    if (arr[mid] < target) left = mid + 1;\n    else right = mid - 1;\n  }\n  return -1;\n}`
  );

  // Laser Pointer trail
  const [laserPos, setLaserPos] = useState<{ x: number; y: number } | null>(null);
  const [copiedToast, setCopiedToast] = useState(false);

  const colors = [
    '#0f172a', // Slate Black
    '#4f46e5', // Indigo
    '#2563eb', // Blue
    '#059669', // Emerald
    '#d97706', // Amber
    '#e11d48', // Rose
    '#9333ea', // Purple
    '#ea580c', // Orange
    '#06b6d4', // Cyan
    '#64748b', // Slate Gray
  ];

  const stickyColors = [
    { label: 'Yellow', bg: '#fef08a', text: '#854d0e', border: '#fde047' },
    { label: 'Green', bg: '#bbf7d0', text: '#166534', border: '#86efac' },
    { label: 'Blue', bg: '#bae6fd', text: '#075985', border: '#7dd3fc' },
    { label: 'Pink', bg: '#fbcfe8', text: '#9d174d', border: '#f472b6' },
    { label: 'Purple', bg: '#e9d5ff', text: '#6b21a8', border: '#d8b4fe' },
    { label: 'Orange', bg: '#fed7aa', text: '#9a3412', border: '#fdba74' },
  ];

  // Draw Background Grid Pattern
  const drawBackground = useCallback(
    (ctx: CanvasRenderingContext2D, width: number, height: number, type: GridType) => {
      if (type === 'blueprint') {
        ctx.fillStyle = '#090d16';
        ctx.fillRect(0, 0, width, height);

        // Blueprint graph
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 1;
        for (let x = 0; x < width; x += 25) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, height);
          ctx.stroke();
        }
        for (let y = 0; y < height; y += 25) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(width, y);
          ctx.stroke();
        }
        return;
      }

      // Default white background
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, width, height);

      if (type === 'dots') {
        ctx.fillStyle = '#cbd5e1';
        for (let x = 24; x < width; x += 28) {
          for (let y = 24; y < height; y += 28) {
            ctx.fillRect(x, y, 2, 2);
          }
        }
      } else if (type === 'grid') {
        ctx.strokeStyle = '#f1f5f9';
        ctx.lineWidth = 1;
        for (let x = 0; x < width; x += 32) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, height);
          ctx.stroke();
        }
        for (let y = 0; y < height; y += 32) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(width, y);
          ctx.stroke();
        }
      } else if (type === 'lines') {
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 1;
        for (let y = 36; y < height; y += 32) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(width, y);
          ctx.stroke();
        }
      } else if (type === 'isometric') {
        ctx.strokeStyle = '#f1f5f9';
        ctx.lineWidth = 1;
        const spacing = 30;
        for (let x = -height; x < width + height; x += spacing) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x + height, height);
          ctx.stroke();

          ctx.beginPath();
          ctx.moveTo(x + height, 0);
          ctx.lineTo(x, height);
          ctx.stroke();
        }
      }
    },
    []
  );

  // Initialize and keep canvas sized with ResizeObserver
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const resizeObserver = new ResizeObserver(() => {
      const rect = container.getBoundingClientRect();
      const currentWidth = canvas.width;
      const currentHeight = canvas.height;

      const newWidth = Math.max(800, Math.round(rect.width));
      const newHeight = Math.max(500, Math.round(rect.height));

      if (currentWidth !== newWidth || currentHeight !== newHeight) {
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Save current contents
        let tempCanvas: HTMLCanvasElement | null = null;
        if (currentWidth > 0 && currentHeight > 0) {
          tempCanvas = document.createElement('canvas');
          tempCanvas.width = currentWidth;
          tempCanvas.height = currentHeight;
          const tempCtx = tempCanvas.getContext('2d');
          if (tempCtx) {
            tempCtx.drawImage(canvas, 0, 0);
          }
        }

        canvas.width = newWidth;
        canvas.height = newHeight;

        drawBackground(ctx, newWidth, newHeight, gridStyle);

        if (tempCanvas) {
          ctx.drawImage(tempCanvas, 0, 0);
        }

        const initialState = ctx.getImageData(0, 0, newWidth, newHeight);
        setHistory([initialState]);
        setHistoryStep(0);
      }
    });

    resizeObserver.observe(container);
    return () => resizeObserver.disconnect();
  }, [drawBackground, gridStyle]);

  const saveHistoryState = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const newHistory = history.slice(0, historyStep + 1);
    newHistory.push(imgData);
    setHistory(newHistory);
    setHistoryStep(newHistory.length - 1);
  }, [history, historyStep]);

  const handleUndo = () => {
    if (historyStep > 0) {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const prevStep = historyStep - 1;
      ctx.putImageData(history[prevStep], 0, 0);
      setHistoryStep(prevStep);
    }
  };

  const handleRedo = () => {
    if (historyStep < history.length - 1) {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const nextStep = historyStep + 1;
      ctx.putImageData(history[nextStep], 0, 0);
      setHistoryStep(nextStep);
    }
  };

  const handleClear = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    drawBackground(ctx, canvas.width, canvas.height, gridStyle);
    setStickies([]);
    saveHistoryState();
  };

  const handleGridChange = (newGrid: GridType) => {
    setGridStyle(newGrid);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    drawBackground(ctx, canvas.width, canvas.height, newGrid);
    saveHistoryState();
  };

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = `SkillSwap_Whiteboard_${roomId}_Slide_${currentSlideIndex + 1}_${Date.now()}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  const handleCopyToClipboard = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      canvas.toBlob(async (blob) => {
        if (blob && navigator.clipboard && navigator.clipboard.write) {
          await navigator.clipboard.write([
            new ClipboardItem({ 'image/png': blob }),
          ]);
          setCopiedToast(true);
          setTimeout(() => setCopiedToast(false), 2500);
        }
      });
    } catch {
      // Fallback
    }
  };

  // Preset Architecture & Flow Templates
  const handleInsertTemplate = (
    type: 'architecture' | 'microservices' | 'flowchart' | 'kanban' | 'erDiagram' | 'venn'
  ) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.save();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#4f46e5';
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 13px sans-serif';

    if (type === 'architecture') {
      // Box 1: Client
      ctx.fillStyle = '#e0e7ff';
      ctx.fillRect(80, 150, 160, 80);
      ctx.strokeRect(80, 150, 160, 80);
      ctx.fillStyle = '#1e1b4b';
      ctx.fillText('💻 Client / React App', 95, 195);

      // Arrow 1
      ctx.beginPath();
      ctx.moveTo(240, 190);
      ctx.lineTo(340, 190);
      ctx.stroke();

      // Box 2: API Gateway
      ctx.fillStyle = '#dbeafe';
      ctx.fillRect(340, 150, 180, 80);
      ctx.strokeRect(340, 150, 180, 80);
      ctx.fillStyle = '#1e3a8a';
      ctx.fillText('⚡ Node / Express API', 355, 195);

      // Arrow 2
      ctx.beginPath();
      ctx.moveTo(520, 190);
      ctx.lineTo(620, 190);
      ctx.stroke();

      // Box 3: Database
      ctx.fillStyle = '#dcfce7';
      ctx.fillRect(620, 150, 170, 80);
      ctx.strokeRect(620, 150, 170, 80);
      ctx.fillStyle = '#14532d';
      ctx.fillText('🗄️ PostgreSQL Database', 635, 195);
    } else if (type === 'microservices') {
      // Gateway -> Auth / Products / Orders
      ctx.fillStyle = '#e0e7ff';
      ctx.fillRect(60, 160, 150, 70);
      ctx.strokeRect(60, 160, 150, 70);
      ctx.fillStyle = '#1e1b4b';
      ctx.fillText('🌐 API Gateway', 80, 200);

      const services = [
        { name: '🔒 Auth Service', y: 70, color: '#fef3c7' },
        { name: '📦 Orders Service', y: 160, color: '#dcfce7' },
        { name: '💳 Payment Service', y: 250, color: '#fee2e2' },
      ];

      services.forEach((s) => {
        ctx.beginPath();
        ctx.moveTo(210, 195);
        ctx.lineTo(320, s.y + 35);
        ctx.stroke();

        ctx.fillStyle = s.color;
        ctx.fillRect(320, s.y, 160, 60);
        ctx.strokeRect(320, s.y, 160, 60);
        ctx.fillStyle = '#0f172a';
        ctx.fillText(s.name, 335, s.y + 35);
      });
    } else if (type === 'flowchart') {
      ctx.fillStyle = '#fef3c7';
      ctx.fillRect(150, 60, 160, 50);
      ctx.strokeRect(150, 60, 160, 50);
      ctx.fillStyle = '#78350f';
      ctx.fillText('1. Start / User Action', 165, 90);

      // Arrow down
      ctx.beginPath();
      ctx.moveTo(230, 110);
      ctx.lineTo(230, 160);
      ctx.stroke();

      // Diamond Decision
      ctx.beginPath();
      ctx.moveTo(230, 160);
      ctx.lineTo(300, 200);
      ctx.lineTo(230, 240);
      ctx.lineTo(160, 200);
      ctx.closePath();
      ctx.fillStyle = '#fee2e2';
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#7f1d1d';
      ctx.fillText('Valid Input?', 195, 205);
    } else if (type === 'kanban') {
      const cols = ['📋 BACKLOG', '⏳ IN PROGRESS', '✅ COMPLETED'];
      cols.forEach((col, idx) => {
        const x = 60 + idx * 230;
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(x, 70, 210, 300);
        ctx.strokeRect(x, 70, 210, 300);
        ctx.fillStyle = '#334155';
        ctx.fillText(col, x + 20, 100);
      });
    } else if (type === 'erDiagram') {
      // Table 1: Users
      ctx.fillStyle = '#f1f5f9';
      ctx.fillRect(80, 100, 180, 140);
      ctx.strokeRect(80, 100, 180, 140);
      ctx.fillStyle = '#312e81';
      ctx.fillText('TABLE: users', 95, 125);
      ctx.font = '11px monospace';
      ctx.fillStyle = '#475569';
      ctx.fillText('• id (PK, UUID)', 95, 150);
      ctx.fillText('• username (VARCHAR)', 95, 170);
      ctx.fillText('• email (VARCHAR)', 95, 190);
      ctx.fillText('• credits (INT)', 95, 210);

      // Arrow
      ctx.font = 'bold 13px sans-serif';
      ctx.beginPath();
      ctx.moveTo(260, 170);
      ctx.lineTo(360, 170);
      ctx.stroke();

      // Table 2: Sessions
      ctx.fillStyle = '#f1f5f9';
      ctx.fillRect(360, 100, 190, 140);
      ctx.strokeRect(360, 100, 190, 140);
      ctx.fillStyle = '#312e81';
      ctx.fillText('TABLE: sessions', 375, 125);
      ctx.font = '11px monospace';
      ctx.fillStyle = '#475569';
      ctx.fillText('• id (PK, UUID)', 375, 150);
      ctx.fillText('• teacher_id (FK)', 375, 170);
      ctx.fillText('• learner_id (FK)', 375, 190);
      ctx.fillText('• credit_cost (INT)', 375, 210);
    } else if (type === 'venn') {
      ctx.fillStyle = 'rgba(99, 102, 241, 0.25)';
      ctx.beginPath();
      ctx.arc(220, 180, 90, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = 'rgba(16, 185, 129, 0.25)';
      ctx.beginPath();
      ctx.arc(330, 180, 90, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#1e1b4b';
      ctx.fillText('Skill A', 160, 185);
      ctx.fillText('Skill B', 360, 185);
      ctx.fillText('Overlap', 255, 185);
    }

    ctx.restore();
    saveHistoryState();
  };

  // Stamp Code Block onto Canvas
  const handleStampCodeBlock = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const lines = codeSnippetText.split('\n');
    const boxWidth = 360;
    const boxHeight = lines.length * 18 + 45;
    const posX = 100;
    const posY = 100;

    ctx.save();
    // Header
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(posX, posY, boxWidth, 28);
    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 11px monospace';
    ctx.fillText('⚡ Code Snippet • JavaScript / Python', posX + 12, posY + 18);

    // Code Body
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(posX, posY + 28, boxWidth, boxHeight - 28);
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1;
    ctx.strokeRect(posX, posY, boxWidth, boxHeight);

    ctx.fillStyle = '#38bdf8';
    ctx.font = '12px "JetBrains Mono", Consolas, monospace';
    lines.forEach((line, idx) => {
      ctx.fillText(line, posX + 12, posY + 48 + idx * 18);
    });

    ctx.restore();
    saveHistoryState();
    setCodeStampModalOpen(false);
  };

  // Mouse / Pointer Coordinates
  const getCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left) / zoomLevel,
      y: (e.clientY - rect.top) / zoomLevel,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const coords = getCoords(e);
    setStartPos(coords);

    if (tool === 'laser') {
      setLaserPos(coords);
      return;
    }

    if (tool === 'text') {
      setTextInputState({
        visible: true,
        x: coords.x,
        y: coords.y,
        text: '',
        fontSize: 16,
      });
      return;
    }

    if (tool === 'sticky') {
      const newSticky: ActiveSticky = {
        id: 'st_' + Date.now(),
        x: coords.x,
        y: coords.y,
        text: 'New Note',
        color: '#fef08a',
      };
      setStickies((prev) => [...prev, newSticky]);
      setTool('pen');
      return;
    }

    setIsDrawing(true);
    setPreviewSnapshot(ctx.getImageData(0, 0, canvas.width, canvas.height));

    ctx.beginPath();
    ctx.moveTo(coords.x, coords.y);
    ctx.strokeStyle = tool === 'eraser' ? (gridStyle === 'blueprint' ? '#090d16' : '#ffffff') : color;
    ctx.lineWidth = tool === 'eraser' ? lineWidth * 4 : tool === 'highlighter' ? lineWidth * 3 : lineWidth;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.globalAlpha = tool === 'highlighter' ? 0.35 : 1.0;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const coords = getCoords(e);

    if (tool === 'laser') {
      setLaserPos(coords);
      return;
    }

    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (tool === 'pen' || tool === 'highlighter' || tool === 'eraser') {
      ctx.lineTo(coords.x, coords.y);
      ctx.stroke();
      return;
    }

    // Geometric Shapes Live Preview
    if (previewSnapshot) {
      ctx.putImageData(previewSnapshot, 0, 0);
      ctx.beginPath();
      ctx.strokeStyle = color;
      ctx.lineWidth = lineWidth;
      ctx.globalAlpha = 1.0;

      const w = coords.x - startPos.x;
      const h = coords.y - startPos.y;

      if (tool === 'rect') {
        ctx.strokeRect(startPos.x, startPos.y, w, h);
      } else if (tool === 'roundedRect') {
        ctx.roundRect?.(startPos.x, startPos.y, w, h, 12);
        ctx.stroke();
      } else if (tool === 'circle') {
        const radius = Math.hypot(w, h);
        ctx.arc(startPos.x, startPos.y, radius, 0, 2 * Math.PI);
        ctx.stroke();
      } else if (tool === 'triangle') {
        ctx.moveTo(startPos.x + w / 2, startPos.y);
        ctx.lineTo(coords.x, coords.y);
        ctx.lineTo(startPos.x, coords.y);
        ctx.closePath();
        ctx.stroke();
      } else if (tool === 'star') {
        const cx = startPos.x;
        const cy = startPos.y;
        const spikes = 5;
        const outerR = Math.hypot(w, h);
        const innerR = outerR / 2;
        let rot = (Math.PI / 2) * 3;
        const step = Math.PI / spikes;

        ctx.moveTo(cx, cy - outerR);
        for (let i = 0; i < spikes; i++) {
          let x = cx + Math.cos(rot) * outerR;
          let y = cy + Math.sin(rot) * outerR;
          ctx.lineTo(x, y);
          rot += step;

          x = cx + Math.cos(rot) * innerR;
          y = cy + Math.sin(rot) * innerR;
          ctx.lineTo(x, y);
          rot += step;
        }
        ctx.lineTo(cx, cy - outerR);
        ctx.closePath();
        ctx.stroke();
      } else if (tool === 'diamond') {
        const midX = (startPos.x + coords.x) / 2;
        const midY = (startPos.y + coords.y) / 2;
        ctx.moveTo(midX, startPos.y);
        ctx.lineTo(coords.x, midY);
        ctx.lineTo(midX, coords.y);
        ctx.lineTo(startPos.x, midY);
        ctx.closePath();
        ctx.stroke();
      } else if (tool === 'line') {
        ctx.moveTo(startPos.x, startPos.y);
        ctx.lineTo(coords.x, coords.y);
        ctx.stroke();
      } else if (tool === 'arrow') {
        ctx.moveTo(startPos.x, startPos.y);
        ctx.lineTo(coords.x, coords.y);
        ctx.stroke();

        const angle = Math.atan2(h, w);
        ctx.beginPath();
        ctx.moveTo(coords.x, coords.y);
        ctx.lineTo(
          coords.x - 14 * Math.cos(angle - Math.PI / 6),
          coords.y - 14 * Math.sin(angle - Math.PI / 6)
        );
        ctx.moveTo(coords.x, coords.y);
        ctx.lineTo(
          coords.x - 14 * Math.cos(angle + Math.PI / 6),
          coords.y - 14 * Math.sin(angle + Math.PI / 6)
        );
        ctx.stroke();
      } else if (tool === 'doubleArrow') {
        ctx.moveTo(startPos.x, startPos.y);
        ctx.lineTo(coords.x, coords.y);
        ctx.stroke();

        const angle = Math.atan2(h, w);
        ctx.beginPath();
        // Head 1
        ctx.moveTo(coords.x, coords.y);
        ctx.lineTo(
          coords.x - 14 * Math.cos(angle - Math.PI / 6),
          coords.y - 14 * Math.sin(angle - Math.PI / 6)
        );
        ctx.moveTo(coords.x, coords.y);
        ctx.lineTo(
          coords.x - 14 * Math.cos(angle + Math.PI / 6),
          coords.y - 14 * Math.sin(angle + Math.PI / 6)
        );

        // Head 2
        ctx.moveTo(startPos.x, startPos.y);
        ctx.lineTo(
          startPos.x + 14 * Math.cos(angle - Math.PI / 6),
          startPos.y + 14 * Math.sin(angle - Math.PI / 6)
        );
        ctx.moveTo(startPos.x, startPos.y);
        ctx.lineTo(
          startPos.x + 14 * Math.cos(angle + Math.PI / 6),
          startPos.y + 14 * Math.sin(angle + Math.PI / 6)
        );
        ctx.stroke();
      }
    }
  };

  const handlePointerUp = () => {
    if (tool === 'laser') {
      setLaserPos(null);
      return;
    }

    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.closePath();
    ctx.globalAlpha = 1.0;
    setIsDrawing(false);
    setPreviewSnapshot(null);
    saveHistoryState();
  };

  // Commit text input to canvas
  const handleCommitText = () => {
    if (!textInputState.text.trim()) {
      setTextInputState({ visible: false, x: 0, y: 0, text: '', fontSize: 16 });
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.font = `bold ${textInputState.fontSize}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillStyle = color;
    ctx.fillText(textInputState.text, textInputState.x, textInputState.y + textInputState.fontSize);
    setTextInputState({ visible: false, x: 0, y: 0, text: '', fontSize: 16 });
    saveHistoryState();
  };

  // Multi-Slide Handlers
  const handleAddSlide = () => {
    const newSlide: WhiteboardSlide = {
      id: 'slide_' + (slides.length + 1),
      title: `Slide ${slides.length + 1}`,
      stickies: [],
      gridStyle: 'dots',
    };
    setSlides((prev) => [...prev, newSlide]);
    setCurrentSlideIndex(slides.length);
    setStickies([]);
    handleClear();
  };

  const handleSwitchSlide = (index: number) => {
    if (index < 0 || index >= slides.length) return;
    setCurrentSlideIndex(index);
    setStickies(slides[index].stickies || []);
  };

  const updateSticky = (id: string, updates: Partial<ActiveSticky>) => {
    setStickies((prev) => prev.map((st) => (st.id === id ? { ...st, ...updates } : st)));
  };

  const deleteSticky = (id: string) => {
    setStickies((prev) => prev.filter((st) => st.id !== id));
  };

  return (
    <div
      ref={containerRef}
      className="h-full flex flex-col bg-slate-100 rounded-2xl overflow-hidden border border-slate-200 shadow-sm relative select-none"
    >
      {/* Top Floating Whiteboard Toolbar */}
      <div className="p-2.5 bg-white/95 backdrop-blur-md border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 z-20 shadow-2xs">
        {/* Drawing Tools Selector */}
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
          {[
            { id: 'pen', label: 'Pen', icon: Pencil },
            { id: 'highlighter', label: 'Highlighter', icon: Highlighter },
            { id: 'eraser', label: 'Eraser', icon: Eraser },
            { id: 'laser', label: 'Laser Pointer', icon: MousePointer2 },
            { id: 'rect', label: 'Rectangle', icon: Square },
            { id: 'circle', label: 'Circle', icon: CircleIcon },
            { id: 'triangle', label: 'Triangle', icon: Triangle },
            { id: 'star', label: 'Star', icon: Star },
            { id: 'arrow', label: 'Arrow', icon: ArrowRight },
            { id: 'doubleArrow', label: 'Double Arrow', icon: ArrowLeftRight },
            { id: 'line', label: 'Line', icon: Minus },
            { id: 'text', label: 'Text Note', icon: Type },
            { id: 'sticky', label: 'Sticky Note', icon: StickyNote },
          ].map((t) => {
            const Icon = t.icon;
            const active = tool === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setTool(t.id as Tool)}
                className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                  active ? 'bg-indigo-600 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-200'
                }`}
                title={t.label}
              >
                <Icon className="w-4 h-4" />
              </button>
            );
          })}
        </div>

        {/* Color Palette */}
        <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl">
          {colors.map((c) => (
            <button
              key={c}
              onClick={() => setColor(c)}
              className={`w-5 h-5 rounded-full transition-transform cursor-pointer ${
                color === c ? 'scale-125 ring-2 ring-indigo-500 ring-offset-1' : 'hover:scale-110'
              }`}
              style={{ backgroundColor: c }}
            />
          ))}
        </div>

        {/* Line Thickness */}
        <div className="flex items-center gap-1 bg-slate-100 px-2 py-1 rounded-xl text-xs font-bold text-slate-600">
          <span>Width:</span>
          {[2, 4, 8, 14].map((w) => (
            <button
              key={w}
              onClick={() => setLineWidth(w)}
              className={`px-1.5 py-0.5 rounded-md text-xs transition-colors cursor-pointer ${
                lineWidth === w ? 'bg-indigo-600 text-white' : 'hover:bg-slate-200 text-slate-700'
              }`}
            >
              {w}px
            </button>
          ))}
        </div>

        {/* Background Grid Style Selector */}
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
          <button
            onClick={() => handleGridChange('dots')}
            className={`px-2 py-0.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
              gridStyle === 'dots' ? 'bg-white text-indigo-600 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
            }`}
            title="Dot Grid"
          >
            Dots
          </button>
          <button
            onClick={() => handleGridChange('grid')}
            className={`px-2 py-0.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
              gridStyle === 'grid' ? 'bg-white text-indigo-600 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
            }`}
            title="Graph Grid"
          >
            Grid
          </button>
          <button
            onClick={() => handleGridChange('isometric')}
            className={`px-2 py-0.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
              gridStyle === 'isometric' ? 'bg-white text-indigo-600 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
            }`}
            title="Isometric"
          >
            Isometric
          </button>
          <button
            onClick={() => handleGridChange('blueprint')}
            className={`px-2 py-0.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
              gridStyle === 'blueprint' ? 'bg-slate-900 text-amber-300 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
            }`}
            title="Dark Blueprint"
          >
            Dark
          </button>
        </div>

        {/* Preset Templates */}
        <div className="flex items-center gap-1 bg-indigo-50 border border-indigo-200/60 p-1 rounded-xl">
          <span className="text-[11px] font-bold text-indigo-700 px-1">Templates:</span>
          <button
            onClick={() => handleInsertTemplate('architecture')}
            className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-white text-indigo-700 hover:bg-indigo-100 transition-colors shadow-2xs cursor-pointer"
          >
            Architecture
          </button>
          <button
            onClick={() => handleInsertTemplate('microservices')}
            className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-white text-indigo-700 hover:bg-indigo-100 transition-colors shadow-2xs cursor-pointer"
          >
            Microservices
          </button>
          <button
            onClick={() => handleInsertTemplate('flowchart')}
            className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-white text-indigo-700 hover:bg-indigo-100 transition-colors shadow-2xs cursor-pointer"
          >
            Flowchart
          </button>
          <button
            onClick={() => handleInsertTemplate('kanban')}
            className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-white text-indigo-700 hover:bg-indigo-100 transition-colors shadow-2xs cursor-pointer"
          >
            Kanban
          </button>
          <button
            onClick={() => handleInsertTemplate('erDiagram')}
            className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-white text-indigo-700 hover:bg-indigo-100 transition-colors shadow-2xs cursor-pointer"
          >
            DB Schema
          </button>
        </div>

        {/* Code Stamp Button */}
        <button
          onClick={() => setCodeStampModalOpen(true)}
          className="px-2.5 py-1 rounded-xl bg-slate-900 text-white hover:bg-slate-800 text-xs font-bold flex items-center gap-1.5 shadow-xs cursor-pointer"
          title="Insert Code Stamp"
        >
          <Code className="w-3.5 h-3.5 text-sky-400" />
          <span>Code Stamp</span>
        </button>

        {/* Slide Controls */}
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs font-bold text-slate-700">
          <button
            onClick={() => handleSwitchSlide(currentSlideIndex - 1)}
            disabled={currentSlideIndex <= 0}
            className="p-1 rounded hover:bg-slate-200 disabled:opacity-30 cursor-pointer"
            title="Previous Slide"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
          <span className="px-1 text-[11px]">
            Slide {currentSlideIndex + 1}/{slides.length}
          </span>
          <button
            onClick={() => handleSwitchSlide(currentSlideIndex + 1)}
            disabled={currentSlideIndex >= slides.length - 1}
            className="p-1 rounded hover:bg-slate-200 disabled:opacity-30 cursor-pointer"
            title="Next Slide"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={handleAddSlide}
            className="p-1 text-indigo-600 hover:bg-indigo-100 rounded cursor-pointer"
            title="Add New Slide"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* History & Export */}
        <div className="flex items-center gap-1">
          <button
            onClick={handleUndo}
            disabled={historyStep <= 0}
            className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 disabled:opacity-30 cursor-pointer"
            title="Undo"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            onClick={handleRedo}
            disabled={historyStep >= history.length - 1}
            className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 disabled:opacity-30 cursor-pointer"
            title="Redo"
          >
            <RotateCw className="w-4 h-4" />
          </button>
          <button
            onClick={handleClear}
            className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
            title="Clear Board"
          >
            <Trash2 className="w-4 h-4" />
          </button>
          <button
            onClick={handleCopyToClipboard}
            className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer"
            title="Copy Canvas Image"
          >
            <Copy className="w-4 h-4" />
          </button>
          <button
            onClick={handleDownload}
            className="px-2.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center gap-1 shadow-xs cursor-pointer"
            title="Export PNG"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export</span>
          </button>
        </div>
      </div>

      {/* Canvas Drawing Area */}
      <div className="flex-1 overflow-hidden relative bg-white cursor-crosshair">
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          style={{ touchAction: 'none' }}
          className="w-full h-full block"
        />

        {/* Copy confirmation toast */}
        {copiedToast && (
          <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-40 bg-slate-900 text-white px-4 py-2 rounded-xl text-xs font-bold shadow-xl flex items-center gap-1.5 animate-in fade-in slide-in-from-top-2">
            <Check className="w-4 h-4 text-emerald-400" />
            Whiteboard snapshot copied to clipboard!
          </div>
        )}

        {/* Laser pointer beacon */}
        {laserPos && (
          <div
            className="pointer-events-none absolute w-6 h-6 rounded-full bg-rose-500/90 ring-4 ring-rose-300 ring-offset-1 animate-ping transform -translate-x-1/2 -translate-y-1/2 z-30"
            style={{ left: laserPos.x, top: laserPos.y }}
          />
        )}

        {/* In-Canvas Floating Text Box */}
        {textInputState.visible && (
          <div
            className="absolute z-30 bg-white border-2 border-indigo-500 rounded-xl p-2.5 shadow-2xl flex items-center gap-2 animate-in zoom-in-95"
            style={{ left: Math.min(textInputState.x, 600), top: Math.min(textInputState.y, 450) }}
          >
            <input
              type="text"
              autoFocus
              value={textInputState.text}
              onChange={(e) => setTextInputState((prev) => ({ ...prev, text: e.target.value }))}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleCommitText();
                if (e.key === 'Escape')
                  setTextInputState({ visible: false, x: 0, y: 0, text: '', fontSize: 16 });
              }}
              placeholder="Type whiteboard text & press Enter..."
              className="px-2.5 py-1 text-sm font-semibold text-slate-800 focus:outline-none border-b border-indigo-200 w-64"
            />
            <button
              onClick={handleCommitText}
              className="p-1.5 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 cursor-pointer"
              title="Add text"
            >
              <Check className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() =>
                setTextInputState({ visible: false, x: 0, y: 0, text: '', fontSize: 16 })
              }
              className="p-1.5 rounded-lg bg-slate-100 text-slate-500 hover:bg-slate-200 cursor-pointer"
              title="Cancel"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Render Floating Draggable Sticky Notes */}
        {stickies.map((sticky) => (
          <div
            key={sticky.id}
            className="absolute z-20 w-60 p-3 rounded-2xl shadow-lg border border-black/10 transition-shadow group flex flex-col justify-between"
            style={{
              left: sticky.x,
              top: sticky.y,
              backgroundColor: sticky.color,
            }}
          >
            <div
              className="flex items-center justify-between pb-1 border-b border-black/10 mb-1.5 cursor-grab active:cursor-grabbing"
              onPointerDown={(e) => {
                setDraggingStickyId(sticky.id);
                setDragOffset({
                  x: e.clientX - sticky.x,
                  y: e.clientY - sticky.y,
                });
              }}
            >
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-black/60 flex items-center gap-1">
                <StickyNote className="w-3 h-3" /> Note
              </span>
              <div className="flex items-center gap-1 opacity-80 group-hover:opacity-100">
                {stickyColors.map((sc) => (
                  <button
                    key={sc.bg}
                    onClick={() => updateSticky(sticky.id, { color: sc.bg })}
                    className="w-3 h-3 rounded-full border border-black/20 hover:scale-125 transition-transform cursor-pointer"
                    style={{ backgroundColor: sc.bg }}
                  />
                ))}
                <button
                  onClick={() => deleteSticky(sticky.id)}
                  className="text-black/50 hover:text-rose-600 p-0.5 rounded-sm ml-1 cursor-pointer"
                  title="Delete note"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <textarea
              rows={3}
              value={sticky.text}
              onChange={(e) => updateSticky(sticky.id, { text: e.target.value })}
              className="w-full bg-transparent text-xs font-semibold text-slate-800 focus:outline-none resize-none placeholder-black/40"
              placeholder="Write a sticky note..."
            />
          </div>
        ))}
      </div>

      {/* Code Stamp Modal */}
      {codeStampModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl">
            <div className="p-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between text-white">
              <div className="flex items-center gap-2">
                <Code className="w-4 h-4 text-sky-400" />
                <h3 className="text-sm font-bold">Stamp Code Snippet onto Canvas</h3>
              </div>
              <button
                onClick={() => setCodeStampModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 space-y-3">
              <p className="text-xs text-slate-400">
                Paste any code snippet, algorithm, or SQL query to render directly as an architecture code card on the whiteboard:
              </p>
              <textarea
                rows={7}
                value={codeSnippetText}
                onChange={(e) => setCodeSnippetText(e.target.value)}
                className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs font-mono text-sky-300 focus:outline-none focus:border-sky-500"
              />
            </div>
            <div className="p-4 bg-slate-950 border-t border-slate-800 flex items-center justify-end gap-2">
              <button
                onClick={() => setCodeStampModalOpen(false)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold rounded-xl"
              >
                Cancel
              </button>
              <button
                onClick={handleStampCodeBlock}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl flex items-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Stamp onto Whiteboard</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
