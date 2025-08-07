import React, { useRef, useEffect, useCallback } from 'react';
import { ScreenplayLine, ScreenplayElement } from '../types';
import MagicWandIcon from './icons/MagicWandIcon';

interface LineEditorProps {
  line: ScreenplayLine;
  isAILoading: boolean;
  onUpdateContent: (lineId: string, content: string) => void;
  onFocus: (lineId: string) => void;
  onKeyDown: (e: React.KeyboardEvent<HTMLTextAreaElement>, line: ScreenplayLine) => void;
  onInvokeAI: (lineId: string) => void;
  setRef: (element: HTMLTextAreaElement | null) => void;
}

const getElementStyles = (type: ScreenplayElement): { wrapper: string; textarea: string } => {
  const baseTextarea = "w-full bg-transparent p-0 resize-none focus:outline-none text-inherit placeholder-gray-500/50 dark:placeholder-gray-400/50 overflow-y-hidden";
  
  switch (type) {
    case ScreenplayElement.SCENE_HEADING:
      return { wrapper: 'my-4', textarea: `${baseTextarea} uppercase font-bold` };
    case ScreenplayElement.ACTION:
      return { wrapper: 'my-2', textarea: baseTextarea };
    case ScreenplayElement.CHARACTER:
      return { wrapper: 'mt-4 mb-1', textarea: `${baseTextarea} text-center uppercase` };
    case ScreenplayElement.PARENTHETICAL:
      return { wrapper: 'w-full', textarea: `${baseTextarea} text-center text-sm text-gray-500 dark:text-gray-400` };
    case ScreenplayElement.DIALOGUE:
      return { wrapper: 'mx-auto max-w-md', textarea: baseTextarea };
    case ScreenplayElement.TRANSITION:
      return { wrapper: 'my-4', textarea: `${baseTextarea} text-right uppercase` };
    default:
      return { wrapper: 'my-2', textarea: baseTextarea };
  }
};

const LineEditor: React.FC<LineEditorProps> = ({ line, isAILoading, onUpdateContent, onFocus, onKeyDown, onInvokeAI, setRef }) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  
  const autoResizeTextarea = useCallback(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = 'auto';
      textarea.style.height = `${textarea.scrollHeight}px`;
    }
  }, []);

  useEffect(() => {
    if (textareaRef.current) {
        setRef(textareaRef.current);
    }
    return () => setRef(null);
  }, [setRef]);

  useEffect(() => {
    autoResizeTextarea();
  }, [line.content, autoResizeTextarea]);

  const { wrapper: wrapperStyle, textarea: textareaStyle } = getElementStyles(line.type);

  return (
    <div className={`${wrapperStyle} group relative pr-8`}>
      <textarea
        ref={textareaRef}
        rows={1}
        value={line.content}
        onChange={(e) => onUpdateContent(line.id, e.target.value)}
        onFocus={() => onFocus(line.id)}
        onKeyDown={(e) => onKeyDown(e, line)}
        className={textareaStyle}
        placeholder={line.type}
        disabled={isAILoading}
      />
      <div className="absolute right-0 top-0 h-full flex items-center">
        {isAILoading ? (
            <div className="w-4 h-4 border-2 border-blue-400 border-t-transparent rounded-full animate-spin"></div>
        ) : (
            <button 
                onClick={() => onInvokeAI(line.id)}
                className="opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity text-gray-400 dark:text-gray-500 hover:text-blue-500 dark:hover:text-blue-400"
                title={line.content ? "Rewrite with AI" : "Suggest with AI"}
            >
                <MagicWandIcon className="w-4 h-4" />
            </button>
        )}
      </div>
    </div>
  );
};

export default LineEditor;
