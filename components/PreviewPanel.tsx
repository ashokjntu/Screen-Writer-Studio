
import React, { forwardRef } from 'react';
import { Scene, ScreenplayElement } from '../types';

interface PreviewPanelProps {
  scenes: Scene[];
  writerFontClass: string;
}

const PreviewPanel = forwardRef<HTMLDivElement, PreviewPanelProps>(({ scenes, writerFontClass }, ref) => {

  const getLineStyle = (type: ScreenplayElement): string => {
    switch (type) {
      case ScreenplayElement.SCENE_HEADING: return 'uppercase font-bold mt-6 mb-2';
      case ScreenplayElement.ACTION: return 'my-2';
      case ScreenplayElement.CHARACTER: return 'text-center uppercase mt-4 mb-1';
      case ScreenplayElement.PARENTHETICAL: return 'text-center text-sm text-gray-500';
      case ScreenplayElement.DIALOGUE: return 'mx-auto max-w-md';
      case ScreenplayElement.TRANSITION: return 'text-right uppercase mt-4';
      default: return '';
    }
  };
  
  return (
    <div className="bg-white dark:bg-gray-800/50 rounded-lg shadow-sm h-full border border-gray-200 dark:border-gray-700">
      <div ref={ref} className={`h-full overflow-y-auto p-8 text-sm leading-relaxed text-gray-800 dark:text-gray-200 ${writerFontClass}`}>
        {!scenes || scenes.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <p className="text-gray-400 italic">Script preview appears here</p>
          </div>
        ) : (
          scenes.map(scene => (
            <div key={scene.id} className="mb-4">
              {scene.lines.map(line => (
                <div key={line.id} className={`${getLineStyle(line.type)} whitespace-pre-wrap`}>
                  {line.content || <>&nbsp;</>}
                </div>
              ))}
            </div>
          ))
        )}
        <div className="h-12"></div>
      </div>
    </div>
  );
});

export default PreviewPanel;