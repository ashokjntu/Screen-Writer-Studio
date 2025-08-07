export enum ScreenplayElement {
  SCENE_HEADING = 'SCENE HEADING',
  ACTION = 'ACTION',
  CHARACTER = 'CHARACTER',
  PARENTHETICAL = 'PARENTHETICAL',
  DIALOGUE = 'DIALOGUE',
  TRANSITION = 'TRANSITION',
}

export const ScreenplayElementCycle: ScreenplayElement[] = [
  ScreenplayElement.ACTION,
  ScreenplayElement.CHARACTER,
  ScreenplayElement.DIALOGUE,
  ScreenplayElement.PARENTHETICAL,
  ScreenplayElement.TRANSITION,
  ScreenplayElement.SCENE_HEADING,
];


export interface ScreenplayLine {
  id: string;
  type: ScreenplayElement;
  content: string;
}

export interface Scene {
  id: string;
  lines: ScreenplayLine[];
}
