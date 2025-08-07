import React, { useState, useCallback, useEffect, useRef } from 'react';
import { Scene, ScreenplayLine, ScreenplayElement } from './types';
import { INITIAL_SCENES } from './constants';
import { exportToPdf, exportToText } from './utils/export';

import SceneListPanel from './components/SceneListPanel';
import EditorPanel from './components/EditorPanel';
import PreviewPanel from './components/PreviewPanel';

import SunIcon from './components/icons/SunIcon';
import MoonIcon from './components/icons/MoonIcon';
import DownloadIcon from './components/icons/DownloadIcon';
import ArrowsPointingOutIcon from './components/icons/ArrowsPointingOutIcon';
import ArrowsPointingInIcon from './components/icons/ArrowsPointingInIcon';

function App() {
  const [scenes, setScenes] = useState<Scene[]>([]);
  const [activeSceneId, setActiveSceneId] = useState<string | null>(null);

  const [theme, setTheme] = useState('dark');
  const [isFocusMode, setFocusMode] = useState(false);
  
  const [isExportMenuOpen, setExportMenuOpen] = useState(false);
  const exportMenuRef = useRef<HTMLDivElement>(null);

  // Load from local storage on mount
  useEffect(() => {
    try {
      const savedScenes = localStorage.getItem('screenplay_scenes');
      const savedActiveSceneId = localStorage.getItem('screenplay_activeSceneId');
      
      if (savedScenes) {
        const parsedScenes = JSON.parse(savedScenes);
        setScenes(parsedScenes);
        if (savedActiveSceneId && parsedScenes.some((s: Scene) => s.id === savedActiveSceneId)) {
          setActiveSceneId(savedActiveSceneId);
        } else if (parsedScenes.length > 0) {
          setActiveSceneId(parsedScenes[0].id);
        }
      } else {
        setScenes(INITIAL_SCENES);
        setActiveSceneId(INITIAL_SCENES[0]?.id || null);
      }
      
      const savedTheme = localStorage.getItem('screenplay_theme') || 'dark';
      setTheme(savedTheme);
      document.documentElement.className = savedTheme;

      const savedFocusMode = localStorage.getItem('screenplay_focusMode');
      setFocusMode(savedFocusMode === 'true');

    } catch (e) {
      console.error("Failed to load from local storage", e);
      setScenes(INITIAL_SCENES);
    }
  }, []);

  // Save to local storage
  useEffect(() => { scenes.length > 0 && localStorage.setItem('screenplay_scenes', JSON.stringify(scenes)); }, [scenes]);
  useEffect(() => { activeSceneId && localStorage.setItem('screenplay_activeSceneId', activeSceneId); }, [activeSceneId]);
  useEffect(() => { localStorage.setItem('screenplay_theme', theme); document.documentElement.className = theme; }, [theme]);
  useEffect(() => { localStorage.setItem('screenplay_focusMode', String(isFocusMode)); }, [isFocusMode]);
  
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (exportMenuRef.current && !exportMenuRef.current.contains(event.target as Node)) setExportMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleUpdateLine = useCallback((sceneId: string, updatedLine: ScreenplayLine) => {
    setScenes(prevScenes =>
      prevScenes.map(scene =>
        scene.id === sceneId
          ? { ...scene, lines: scene.lines.map(l => l.id === updatedLine.id ? updatedLine : l) }
          : scene
      )
    );
  }, []);

  const handleAddLine = useCallback((sceneId: string, currentLineId: string, newLine: ScreenplayLine) => {
      setScenes(prevScenes => {
          return prevScenes.map(scene => {
              if (scene.id !== sceneId) return scene;
              const lineIndex = scene.lines.findIndex(l => l.id === currentLineId);
              const newLines = [...scene.lines];
              newLines.splice(lineIndex + 1, 0, newLine);
              return { ...scene, lines: newLines };
          });
      });
  }, []);

  const handleDeleteLine = useCallback((sceneId: string, lineId: string) => {
      setScenes(prevScenes =>
          prevScenes.map(scene => {
              if (scene.id !== sceneId) return scene;
              // Prevent deleting the last line
              if (scene.lines.length <= 1) return scene;
              return { ...scene, lines: scene.lines.filter(l => l.id !== lineId) };
          })
      );
  }, []);
  
  const handleAddScene = useCallback(() => {
    const newScene: Scene = {
      id: `scene-${Date.now()}`,
      lines: [{ id: `line-${Date.now()}`, type: ScreenplayElement.SCENE_HEADING, content: 'INT. NEW SCENE - DAY' }]
    };
    setScenes(prev => [...prev, newScene]);
    setActiveSceneId(newScene.id);
  }, []);

  const handleDeleteScene = useCallback((sceneId: string) => {
    if (scenes.length <= 1) return; // Don't delete the last scene
    setScenes(prev => {
        const newScenes = prev.filter(s => s.id !== sceneId);
        if (activeSceneId === sceneId) {
            setActiveSceneId(newScenes[0]?.id || null);
        }
        return newScenes;
    });
  }, [scenes, activeSceneId]);

  const handleReorderScenes = useCallback((reorderedScenes: Scene[]) => {
      setScenes(reorderedScenes);
  }, []);

  const toggleTheme = () => setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));
  const activeScene = scenes.find(s => s.id === activeSceneId);
  const writerFontClass = 'font-courier';

  return (
    <div className="min-h-screen flex flex-col bg-gray-100 dark:bg-gray-800">
      <header className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700/50 sticky top-0 z-30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-3 flex justify-between items-center">
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white tracking-tight">Pro Screenwriter's Studio</h1>
          <div className="flex items-center space-x-2 sm:space-x-3">
             <div className="relative" ref={exportMenuRef}>
              <button onClick={() => setExportMenuOpen(p => !p)} className="flex items-center space-x-2 px-3 py-2 text-sm font-medium bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 rounded-md transition-colors">
                <DownloadIcon className="w-5 h-5" />
                <span className="hidden sm:inline">Export</span>
              </button>
              {isExportMenuOpen && (
                <div className="absolute right-0 mt-2 w-40 bg-white dark:bg-gray-700 rounded-md shadow-lg ring-1 ring-black ring-opacity-5 py-1 z-30">
                  <button onClick={() => { exportToPdf(scenes); setExportMenuOpen(false); }} className="block w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-600">Export as PDF</button>
                  <button onClick={() => { exportToText(scenes); setExportMenuOpen(false); }} className="block w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-600">Export as Text</button>
                </div>
              )}
            </div>
            <button onClick={() => setFocusMode(p => !p)} className="p-2 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 rounded-md transition-colors" title={isFocusMode ? "Exit Focus Mode" : "Enter Focus Mode"}>
              {isFocusMode ? <ArrowsPointingInIcon className="w-5 h-5"/> : <ArrowsPointingOutIcon className="w-5 h-5"/>}
            </button>
            <button onClick={toggleTheme} className="p-2 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 rounded-md transition-colors" title="Toggle theme">
              {theme === 'dark' ? <SunIcon className="w-5 h-5 text-yellow-400" /> : <MoonIcon className="w-5 h-5 text-blue-500" />}
            </button>
          </div>
        </div>
      </header>

      <main className={`flex-grow container mx-auto px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-1 ${isFocusMode ? '' : 'lg:grid-cols-12'} gap-8 items-start`}>
        {!isFocusMode && (
          <div className="lg:col-span-3 h-[calc(100vh-10rem)] sticky top-24">
            <SceneListPanel 
                scenes={scenes}
                activeSceneId={activeSceneId}
                onSelectScene={setActiveSceneId}
                onAddScene={handleAddScene}
                onDeleteScene={handleDeleteScene}
                onReorderScenes={handleReorderScenes}
            />
          </div>
        )}
        <div className={`${isFocusMode ? 'w-full max-w-4xl mx-auto' : 'lg:col-span-6'}`}>
          {activeScene ? (
            <EditorPanel
                key={activeScene.id}
                scenes={scenes}
                scene={activeScene}
                onUpdateLine={handleUpdateLine}
                onAddLine={handleAddLine}
                onDeleteLine={handleDeleteLine}
                writerFontClass={writerFontClass}
            />
          ) : (
             <div className="flex items-center justify-center h-96 bg-gray-200 dark:bg-gray-800/50 rounded-lg">
                <p className="text-gray-500">Select a scene or create a new one to begin.</p>
             </div>
          )}
        </div>
        {!isFocusMode && (
           <div className="hidden lg:block lg:col-span-3 h-[calc(100vh-10rem)] sticky top-24">
            <PreviewPanel scenes={scenes} writerFontClass={writerFontClass}/>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
