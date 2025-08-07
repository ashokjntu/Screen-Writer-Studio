import React from 'react';
import { ScreenplayElement } from '../types';

interface FloatingToolbarProps {
  currentType: ScreenplayElement;
  onChangeType: (newType: ScreenplayElement) => void;
}

const ELEMENT_LABELS: Record<ScreenplayElement, string> = {
    [ScreenplayElement.SCENE_HEADING]: 'Scene',
    [ScreenplayElement.ACTION]: 'Action',
    [ScreenplayElement.CHARACTER]: 'Character',
    [ScreenplayElement.DIALOGUE]: 'Dialogue',
    [ScreenplayElement.PARENTHETICAL]: '(..)' ,
    [ScreenplayElement.TRANSITION]: 'Transition',
}

const FloatingToolbar: React.FC<FloatingToolbarProps> = ({ currentType, onChangeType }) => {
  const screenplayElements = Object.values(ScreenplayElement);

  return (
    <div
      className="absolute z-20 top-4 left-1/2 -translate-x-1/2 flex justify-center"
      onMouseDown={(e) => e.preventDefault()} // Prevent textarea from losing focus
    >
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-white rounded-lg shadow-2xl p-1 flex items-center space-x-1">
          {screenplayElements.map(el => (
            <button
              key={el}
              onClick={() => onChangeType(el)}
              className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors duration-150
                ${currentType === el 
                    ? 'bg-blue-600 text-white' 
                    : 'bg-transparent text-gray-500 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                }`
              }
              title={el}
            >
              {ELEMENT_LABELS[el]}
            </button>
          ))}
        </div>
    </div>
  );
};

export default FloatingToolbar;