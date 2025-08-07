import React, { useState, useCallback, useRef, useEffect } from 'react';
import { Scene, ScreenplayLine, ScreenplayElement, ScreenplayElementCycle } from '../types';
import LineEditor from './LineEditor';
import FloatingToolbar from './FloatingToolbar';
import { invokeAI } from '../services/geminiService';

interface EditorPanelProps {
  scenes: Scene[];
  scene: Scene;
  writerFontClass: string;
  onUpdateLine: (sceneId: string, line: ScreenplayLine) => void;
  onAddLine: (sceneId: string, currentLineId: string, newLine: ScreenplayLine) => void;
  onDeleteLine: (sceneId: string, lineId: string) => void;
}

const EditorPanel: React.FC<EditorPanelProps> = ({ scenes, scene, writerFontClass, onUpdateLine, onAddLine, onDeleteLine }) => {
  const [activeLineId, setActiveLineId] = useState<string | null>(scene.lines[0]?.id || null);
  const [nextFocusedLineId, setNextFocusedLineId] = useState<string | null>(null);
  const [isToolbarVisible, setToolbarVisible] = useState(false);
  const [aiLoadingLineId, setAiLoadingLineId] = useState<string | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const lineRefs = useRef<Record<string, HTMLTextAreaElement | null>>({});

  useEffect(() => {
    if (nextFocusedLineId && scene.lines.find(l => l.id === nextFocusedLineId)) {
      setActiveLineId(nextFocusedLineId);
      setNextFocusedLineId(null);
    }
  }, [scene.lines, nextFocusedLineId]);

  useEffect(() => {
    if (activeLineId) {
      const ref = lineRefs.current[activeLineId];
      if (ref) {
        ref.focus();
        const len = ref.value.length;
        ref.setSelectionRange(len, len);
      }
    }
  }, [activeLineId]);

  const handleFocus = useCallback((lineId: string) => {
    setActiveLineId(lineId);
    setToolbarVisible(true);
  }, []);
  
  const handleUpdateLineContent = useCallback((lineId: string, content: string) => {
    const line = scene.lines.find(l => l.id === lineId);
    if (line) {
        const newType = (content.toUpperCase().startsWith('INT.') || content.toUpperCase().startsWith('EXT.')) ? ScreenplayElement.SCENE_HEADING : line.type;
        onUpdateLine(scene.id, { ...line, content, type: newType });
    }
  }, [scene, onUpdateLine]);
  
  const handleUpdateLineType = useCallback((newType: ScreenplayElement) => {
    if (!activeLineId) return;
    const line = scene.lines.find(l => l.id === activeLineId);
    if (line) {
      onUpdateLine(scene.id, { ...line, type: newType });
    }
  }, [activeLineId, scene, onUpdateLine]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLTextAreaElement>, line: ScreenplayLine) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        let nextType = ScreenplayElement.ACTION;
        switch (line.type) {
            case ScreenplayElement.SCENE_HEADING: nextType = ScreenplayElement.ACTION; break;
            case ScreenplayElement.ACTION: nextType = line.content.trim().length > 0 ? ScreenplayElement.ACTION : ScreenplayElement.CHARACTER; break;
            case ScreenplayElement.CHARACTER: nextType = ScreenplayElement.DIALOGUE; break;
            case ScreenplayElement.DIALOGUE: nextType = line.content.trim().length > 0 ? ScreenplayElement.CHARACTER : ScreenplayElement.ACTION; break;
            case ScreenplayElement.PARENTHETICAL: nextType = ScreenplayElement.DIALOGUE; break;
            case ScreenplayElement.TRANSITION: nextType = ScreenplayElement.SCENE_HEADING; break;
        }
        const newLine: ScreenplayLine = { id: `line-${Date.now()}`, type: nextType, content: '' };
        onAddLine(scene.id, line.id, newLine);
        setNextFocusedLineId(newLine.id);
    }

    if(e.key === 'Tab' && !e.shiftKey) {
        e.preventDefault();
        const currentIndex = ScreenplayElementCycle.indexOf(line.type);
        const nextIndex = (currentIndex + 1) % ScreenplayElementCycle.length;
        const nextType = ScreenplayElementCycle[nextIndex];
        onUpdateLine(scene.id, { ...line, type: nextType });
        setNextFocusedLineId(line.id);
    }
    
    if (e.key === 'Backspace' && line.content === '') {
        e.preventDefault();
        const lineIndex = scene.lines.findIndex(l => l.id === line.id);
        if (scene.lines.length > 1) {
            const nextLineToFocus = lineIndex > 0 ? scene.lines[lineIndex - 1] : null;
            if (nextLineToFocus) {
                setNextFocusedLineId(nextLineToFocus.id);
            }
            onDeleteLine(scene.id, line.id);
        }
    }

  }, [scene, onUpdateLine, onAddLine, onDeleteLine]);

  const handleInvokeAI = useCallback(async (lineId: string) => {
      const line = scene.lines.find(l => l.id === lineId);
      if (!line) return;

      setAiLoadingLineId(lineId);
      try {
          const newContent = await invokeAI(scenes, scene.id, line);
          onUpdateLine(scene.id, { ...line, content: newContent });
      } catch (error) {
          console.error("AI invocation failed", error);
          // Optionally, show an error to the user
      } finally {
          setAiLoadingLineId(null);
          setNextFocusedLineId(lineId);
      }
  }, [scenes, scene.id, onUpdateLine]);

  const activeLine = scene.lines.find(l => l.id === activeLineId);

  return (
    <div 
      ref={panelRef} 
      className={`bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8 md:p-12 h-full relative ${writerFontClass}`}
      onClick={(e) => {
        if (e.target === panelRef.current && scene.lines.length > 0) {
            const lastLineId = scene.lines[scene.lines.length-1].id
            setActiveLineId(lastLineId)
        }
      }}
    >
        {activeLine && isToolbarVisible && (
             <FloatingToolbar
                currentType={activeLine.type}
                onChangeType={handleUpdateLineType}
            />
        )}
      {scene.lines.map((line) => (
        <LineEditor
          key={line.id}
          line={line}
          isAILoading={aiLoadingLineId === line.id}
          onUpdateContent={handleUpdateLineContent}
          onFocus={handleFocus}
          onKeyDown={handleKeyDown}
          onInvokeAI={handleInvokeAI}
          setRef={(el) => lineRefs.current[line.id] = el}
        />
      ))}
    </div>
  );
};

export default EditorPanel;
