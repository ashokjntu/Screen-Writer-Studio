
import { Scene, ScreenplayElement } from './types';

export const INITIAL_SCENES: Scene[] = [
  {
    id: 'scene-1',
    lines: [
      { id: 'line-1-1', type: ScreenplayElement.SCENE_HEADING, content: 'INT. COFFEE SHOP - DAY' },
      { id: 'line-1-2', type: ScreenplayElement.ACTION, content: 'Sunlight streams through the window of a bustling cafe. ANNA (30s), focused, types on her laptop.' },
      { id: 'line-1-3', type: ScreenplayElement.CHARACTER, content: 'LEO' },
      { id: 'line-1-4', type: ScreenplayElement.DIALOGUE, content: 'Is this seat taken?' },
      { id: 'line-1-5', type: ScreenplayElement.ACTION, content: 'Anna looks up, startled, at LEO (30s), who gestures to the empty chair with a charming smile.' },
      { id: 'line-1-6', type: ScreenplayElement.CHARACTER, content: 'ANNA' },
      { id: 'line-1-7', type: ScreenplayElement.PARENTHETICAL, content: '(without looking up)' },
      { id: 'line-1-8', type: ScreenplayElement.DIALOGUE, content: 'Be my guest.' },
      { id: 'line-1-9', type: ScreenplayElement.TRANSITION, content: 'CUT TO:' },
    ]
  },
  {
    id: 'scene-2',
    lines: [
       { id: 'line-2-1', type: ScreenplayElement.SCENE_HEADING, content: 'EXT. PARK - LATER' }
    ]
  }
];
