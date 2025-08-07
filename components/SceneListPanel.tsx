
import React, { useState, useRef } from 'react';
import { Scene, ScreenplayElement } from '../types';
import PlusIcon from './icons/PlusIcon';
import TrashIcon from './icons/TrashIcon';
import GripVerticalIcon from './icons/GripVerticalIcon';

interface SceneListPanelProps {
  scenes: Scene[];
  activeSceneId: string | null;
  onSelectScene: (id: string) => void;
  onAddScene: () => void;
  onDeleteScene: (id:string) => void;
  onReorderScenes: (scenes: Scene[]) => void;
}

const SceneListPanel: React.FC<SceneListPanelProps> = ({
  scenes,
  activeSceneId,
  onSelectScene,
  onAddScene,
  onDeleteScene,
  onReorderScenes,
}) => {
  const [draggedItemId, setDraggedItemId] = useState<string | null>(null);
  const dragOverItem = useRef<string | null>(null);

  const getSceneTitle = (scene: Scene) => {
    const heading = scene.lines.find(l => l.type === ScreenplayElement.SCENE_HEADING);
    if (!heading || !heading.content) return 'Untitled Scene';
    // Return first 3 words of scene heading
    return heading.content.split(' ').slice(0, 3).join(' ') + (heading.content.split(' ').length > 3 ? '...' : '');
  };

  const handleDragStart = (e: React.DragEvent<HTMLDivElement>, id: string) => {
    setDraggedItemId(id);
    e.dataTransfer.effectAllowed = 'move';
  };
  
  const handleDragOver = (e: React.DragEvent<HTMLDivElement>, id: string) => {
    e.preventDefault();
    dragOverItem.current = id;
  };

  const handleDrop = () => {
    if (!draggedItemId || !dragOverItem.current || draggedItemId === dragOverItem.current) return;
    
    const newScenes = [...scenes];
    const dragItemIndex = newScenes.findIndex(s => s.id === draggedItemId);
    const hoverItemIndex = newScenes.findIndex(s => s.id === dragOverItem.current);

    const [draggedItem] = newScenes.splice(dragItemIndex, 1);
    newScenes.splice(hoverItemIndex, 0, draggedItem);
    
    onReorderScenes(newScenes);

    setDraggedItemId(null);
    dragOverItem.current = null;
  };
  
  const handleDragEnd = () => {
    setDraggedItemId(null);
    dragOverItem.current = null;
  };

  return (
    <div className="bg-white dark:bg-gray-800/50 rounded-lg shadow-sm h-full flex flex-col border border-gray-200 dark:border-gray-700">
      <div className="flex justify-between items-center p-4 border-b border-gray-200 dark:border-gray-700">
        <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-200">Scenes</h2>
        <button
          onClick={onAddScene}
          className="p-2 rounded-md bg-blue-600 hover:bg-blue-500 text-white transition-colors"
          title="Add new scene"
        >
          <PlusIcon className="w-5 h-5" />
        </button>
      </div>
      <div className="flex-grow overflow-y-auto p-2 space-y-1">
        {scenes.map((scene, index) => (
          <div
            key={scene.id}
            draggable
            onDragStart={(e) => handleDragStart(e, scene.id)}
            onDragOver={(e) => handleDragOver(e, scene.id)}
            onDrop={handleDrop}
            onDragEnd={handleDragEnd}
            className={`flex items-center space-x-2 p-2 rounded-md cursor-pointer transition-all duration-200 group
              ${activeSceneId === scene.id ? 'bg-blue-500/20 dark:bg-blue-500/30' : 'hover:bg-gray-200/50 dark:hover:bg-gray-700/50'}
              ${draggedItemId === scene.id ? 'opacity-50' : 'opacity-100'}
            `}
          >
            <div className="text-gray-400 dark:text-gray-500 cursor-grab touch-none" title="Drag to reorder">
                <GripVerticalIcon className="w-5 h-5" />
            </div>
            <div className="flex-grow truncate" onClick={() => onSelectScene(scene.id)}>
              <span className="text-sm font-medium text-gray-500 dark:text-gray-400 mr-2">{index + 1}.</span>
              <span className="text-sm text-gray-800 dark:text-gray-200 font-courier">{getSceneTitle(scene)}</span>
            </div>
            {scenes.length > 1 && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteScene(scene.id);
                  }}
                  className="p-1 rounded-full text-gray-400 dark:text-gray-500 hover:bg-red-500/20 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
                  title="Delete scene"
                >
                  <TrashIcon className="w-4 h-4" />
                </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default SceneListPanel;
