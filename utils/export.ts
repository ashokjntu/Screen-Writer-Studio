import jsPDF from 'jspdf';
import { Scene, ScreenplayElement } from '../types';

const formatScreenplayForText = (scenes: Scene[]): string => {
  let output = '';
  scenes.forEach(scene => {
    scene.lines.forEach(line => {
      let lineText = '';
      switch (line.type) {
        case ScreenplayElement.SCENE_HEADING:
          lineText = line.content.toUpperCase();
          break;
        case ScreenplayElement.ACTION:
          lineText = line.content;
          break;
        case ScreenplayElement.CHARACTER:
          lineText = `    ${line.content.toUpperCase()}`;
          break;
        case ScreenplayElement.PARENTHETICAL:
          lineText = `        (${line.content})`;
          break;
        case ScreenplayElement.DIALOGUE:
          lineText = `            ${line.content}`;
          break;
        case ScreenplayElement.TRANSITION:
          lineText = line.content.toUpperCase().padStart(60);
          break;
        default:
          lineText = line.content;
      }
      output += lineText + '\n';
    });
    output += '\n\n';
  });
  return output;
};


export const exportToText = (scenes: Scene[]) => {
  const textContent = formatScreenplayForText(scenes);
  const blob = new Blob([textContent], { type: 'text/plain;charset=utf-8' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = 'screenplay.txt';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export const exportToPdf = (scenes: Scene[]) => {
  const doc = new jsPDF({
    unit: 'pt',
    format: 'a4'
  });

  const page = { width: doc.internal.pageSize.getWidth(), height: doc.internal.pageSize.getHeight() };
  const margin = { top: 72, right: 72, bottom: 72, left: 108 };
  const contentWidth = page.width - margin.left - margin.right;
  const lineHeight = 12; // 12pt font
  
  let y = margin.top;
  doc.setFont('Courier', 'normal');
  doc.setFontSize(12);

  const checkPageBreak = (neededHeight: number = lineHeight) => {
    if (y + neededHeight > page.height - margin.bottom) {
      doc.addPage();
      y = margin.top;
    }
  };

  scenes.forEach((scene, sceneIndex) => {
    if (sceneIndex > 0) {
      y += lineHeight * 2;
      checkPageBreak();
    }

    scene.lines.forEach(line => {
      checkPageBreak(lineHeight * 2); 
      
      let textLines: string[] = [];
      let textOptions: any = {};
      let xPos = margin.left;
      let spacingAfter = lineHeight * 1.2;

      doc.setFont('Courier', 'normal'); // Reset font style

      switch (line.type) {
        case ScreenplayElement.SCENE_HEADING:
          textLines = doc.splitTextToSize(line.content.toUpperCase(), contentWidth);
          doc.setFont('Courier', 'bold');
          spacingAfter = lineHeight * 2; // Add extra space after a scene heading
          break;
        case ScreenplayElement.ACTION:
          textLines = doc.splitTextToSize(line.content, contentWidth);
          break;
        case ScreenplayElement.CHARACTER:
          xPos = page.width / 2;
          textLines = doc.splitTextToSize(line.content.toUpperCase(), contentWidth / 2); // Character names shouldn't wrap too wide
          textOptions = { align: 'center' };
          spacingAfter = lineHeight * 0.8;
          break;
        case ScreenplayElement.PARENTHETICAL:
           xPos = margin.left + 72;
           textLines = doc.splitTextToSize(`(${line.content})`, contentWidth - 90);
           spacingAfter = lineHeight * 0.8;
           break;
        case ScreenplayElement.DIALOGUE:
           xPos = margin.left + 36;
           textLines = doc.splitTextToSize(line.content, contentWidth - 72);
           break;
        case ScreenplayElement.TRANSITION:
           xPos = page.width - margin.right;
           textLines = doc.splitTextToSize(line.content.toUpperCase(), contentWidth);
           textOptions = { align: 'right' };
           doc.setFont('Courier', 'bold');
           break;
        default:
           textLines = doc.splitTextToSize(line.content, contentWidth);
           break;
      }
      
      checkPageBreak(textLines.length * lineHeight);
      doc.text(textLines, xPos, y, textOptions);
      y += textLines.length * lineHeight; // Move y down by the height of the text just written
      y += spacingAfter - lineHeight; // Add the spacing after
    });
  });

  doc.save('screenplay.pdf');
};
