import React, { useState, useCallback } from 'react';
import { generateColoringPage, generateFunFacts } from '../services/geminiService';
import { DownloadIcon, SparklesIcon } from './icons';

// In-browser TS declaration for jspdf loaded from CDN
declare const jspdf: any;

interface GeneratedPage {
  src: string;
  fact: string;
}

const LoadingMessage = () => {
  const messages = [
    "Warming up the magical crayons...",
    "Sketching brave dinosaurs...",
    "Adding fun facts and figures...",
    "Coloring in the lines of imagination...",
    "Assembling your adventure book...",
  ];
  const [message, setMessage] = useState(messages[0]);

  React.useEffect(() => {
    const intervalId = setInterval(() => {
      setMessage(messages[Math.floor(Math.random() * messages.length)]);
    }, 2000);
    return () => clearInterval(intervalId);
  }, []);

  return <p className="text-lg text-rose-600">{message}</p>;
};

const ColoringBookGenerator: React.FC = () => {
  const [theme, setTheme] = useState<string>('space dinosaurs');
  const [name, setName] = useState<string>('Alex');
  const [pageCount, setPageCount] = useState<number>(5);
  const [coverStyle, setCoverStyle] = useState<string>('Whimsical');
  const [dedication, setDedication] = useState<string>('');
  const [generatedPages, setGeneratedPages] = useState<GeneratedPage[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

 const generatePrompts = useCallback((
    currentTheme: string, 
    currentName: string, 
    currentPageCount: number, 
    currentCoverStyle: string, 
    currentDedication: string
  ) => {
    const pageStyle = "Coloring book page for a child. Thick black outlines, no shading, simple shapes, clean lines, black and white, white background.";
    
    let coverStyleDesc = 'in a whimsical and magical style with swirls and stars.';
    if (currentCoverStyle === 'Bold & Fun') {
      coverStyleDesc = 'using bold, playful characters and vibrant patterns.';
    } else if (currentCoverStyle === 'Storybook') {
      coverStyleDesc = 'in a gentle, classic storybook illustration style.';
    }
    const dedicationText = currentDedication ? ` It should also include this short dedication message below the title: "${currentDedication}"` : '';

    const coverPrompt = `A coloring book cover for a child named '${currentName}'. Theme: '${currentTheme}'. The title "'${currentName}'s Awesome Adventure'" should be large, fun, block letters ready to be colored in. Design the cover ${coverStyleDesc}.${dedicationText} ${pageStyle}`;
    
    const pagePromptTemplates = [
      `A friendly ${currentTheme} character waving hello.`, `Two cute ${currentTheme} characters playing together in a scene.`, `A single ${currentTheme} character with a funny hat exploring a magical place.`, `A group of happy ${currentTheme} characters having a picnic.`, `A sleepy ${currentTheme} character under the moon and stars.`, `A brave ${currentTheme} character climbing a mountain.`, `A curious ${currentTheme} character looking through a magnifying glass.`, `A ${currentTheme} character celebrating a birthday with a cake.`, `Two ${currentTheme} characters reading a book together.`, `A ${currentTheme} character flying a kite on a windy day.`, `A silly ${currentTheme} character dancing in the rain.`, `A ${currentTheme} character building a sandcastle on a beach.`, `A family of ${currentTheme} characters enjoying a meal.`, `A ${currentTheme} character planting a flower in a garden.`, `A musical ${currentTheme} character playing a guitar.`,
    ];
    
    const pagePrompts = [];
    for (let i = 0; i < currentPageCount; i++) {
      pagePrompts.push(`${pagePromptTemplates[i % pagePromptTemplates.length]} ${pageStyle}`);
    }

    return [coverPrompt, ...pagePrompts];
  }, []);


  const handleGenerate = async () => {
    if (!theme || !name) {
      setError('Please provide both a theme and a name.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setGeneratedPages([]);

    const prompts = generatePrompts(theme, name, pageCount, coverStyle, dedication);
    
    try {
      const imagePromises = prompts.map(prompt => generateColoringPage(prompt));
      const factsPromise = generateFunFacts(theme, pageCount).catch(err => {
        console.warn("Fun fact generation failed, proceeding without them.", err);
        return Array(pageCount).fill('Have fun coloring!');
      });
      
      const [imageResults, factResults] = await Promise.all([
          Promise.all(imagePromises),
          factsPromise
      ]);

      const coverPage: GeneratedPage = { src: imageResults[0], fact: '' };
      const innerPages: GeneratedPage[] = imageResults.slice(1).map((src, index) => ({
          src: src,
          fact: factResults[index] || 'Have fun coloring!',
      }));

      setGeneratedPages([coverPage, ...innerPages]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownloadPdf = () => {
    if (generatedPages.length === 0) return;

    const { jsPDF } = jspdf;
    const doc = new jsPDF('p', 'mm', 'a4');
    const pageWidth = 210;
    const pageHeight = 297;
    const margin = 10;
    const imgWidth = pageWidth - margin * 2;
    const imgHeight = (imgWidth / 4) * 3;

    generatedPages.forEach((page, index) => {
      if (index > 0) {
        doc.addPage();
      }
      const yPos = (pageHeight - imgHeight) / 2 - 10;
      doc.addImage(page.src, 'PNG', margin, yPos, imgWidth, imgHeight);

      if (index > 0 && page.fact) {
          doc.setFontSize(12);
          doc.setTextColor(80);
          doc.setFont('helvetica', 'normal');
          const textYPos = yPos + imgHeight + 12;
          doc.text(page.fact, pageWidth / 2, textYPos, { maxWidth: imgWidth - 10, align: 'center' });
      }
    });

    doc.save(`${name}_${theme}_Coloring_Book.pdf`);
  };

  return (
    <div className="bg-white p-6 md:p-8 rounded-2xl shadow-lg border border-rose-100">
      <div className="max-w-3xl mx-auto">
        <h2 className="text-3xl font-bold text-center text-gray-800 mb-2">Create Your Coloring Book</h2>
        <p className="text-center text-gray-500 mb-8">Enter a theme and a name to generate a magical, one-of-a-kind coloring book!</p>
        
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="theme" className="block text-sm font-medium text-gray-700 mb-1">Theme</label>
              <input type="text" id="theme" value={theme} onChange={(e) => setTheme(e.target.value)} placeholder="e.g., magical forest animals" className="w-full px-4 py-2 bg-gray-50 text-gray-800 border border-gray-300 rounded-lg focus:ring-rose-500 focus:border-rose-500 placeholder:text-gray-500" />
            </div>
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">Child's Name</label>
              <input type="text" id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g., Lily" className="w-full px-4 py-2 bg-gray-50 text-gray-800 border border-gray-300 rounded-lg focus:ring-rose-500 focus:border-rose-500 placeholder:text-gray-500" />
            </div>
          </div>

          <div className="border-t border-gray-200 pt-6">
            <h3 className="text-lg font-medium text-gray-800 mb-4">Customization Options</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="pageCount" className="block text-sm font-medium text-gray-700 mb-1">Number of Pages</label>
                <select id="pageCount" value={pageCount} onChange={e => setPageCount(Number(e.target.value))} className="w-full px-4 py-2 bg-gray-50 text-gray-800 border border-gray-300 rounded-lg focus:ring-rose-500 focus:border-rose-500">
                  {Array.from({ length: 16 }, (_, i) => i + 5).map(num => (
                    <option key={num} value={num}>{num} pages</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="dedication" className="block text-sm font-medium text-gray-700 mb-1">Optional Dedication</label>
                <input type="text" id="dedication" value={dedication} onChange={e => setDedication(e.target.value)} placeholder="e.g., Happy Birthday, sweetie!" maxLength={50} className="w-full px-4 py-2 bg-gray-50 text-gray-800 border border-gray-300 rounded-lg focus:ring-rose-500 focus:border-rose-500 placeholder:text-gray-500" />
              </div>
            </div>
            <div className="mt-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">Cover Style</label>
              <div className="flex flex-wrap gap-x-6 gap-y-2">
                {['Whimsical', 'Bold & Fun', 'Storybook'].map(style => (
                  <label key={style} className="flex items-center gap-2 cursor-pointer">
                    <input type="radio" name="coverStyle" value={style} checked={coverStyle === style} onChange={e => setCoverStyle(e.target.value)} className="w-4 h-4 text-rose-600 border-gray-300 focus:ring-rose-500" />
                    <span className="text-sm text-gray-700">{style}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
          
          <button
            onClick={handleGenerate}
            disabled={isLoading}
            className="w-full flex items-center justify-center gap-2 bg-rose-500 text-white font-bold py-3 px-4 rounded-lg hover:bg-rose-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-rose-500 disabled:bg-rose-300 transition-colors"
          >
            {isLoading ? (
              <>
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Generating...
              </>
            ) : (
              <>
                <SparklesIcon />
                Generate My Book
              </>
            )}
          </button>
        </div>

        {isLoading && <div className="text-center mt-8"><LoadingMessage /></div>}
        {error && <div className="mt-6 text-center text-red-600 bg-red-100 p-3 rounded-lg">{error}</div>}

        {generatedPages.length > 0 && !isLoading && (
          <div className="mt-12">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-2xl font-bold text-gray-800">Your Coloring Book is Ready!</h3>
              <button
                onClick={handleDownloadPdf}
                className="flex items-center justify-center gap-2 bg-green-500 text-white font-bold py-2 px-4 rounded-lg hover:bg-green-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-colors"
              >
                <DownloadIcon />
                Download PDF
              </button>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {generatedPages.map((page, index) => (
                <div key={index} className="border border-gray-200 rounded-lg p-2 bg-white shadow-sm transition-transform hover:scale-105 flex flex-col">
                  <img src={page.src} alt={`Generated page ${index + 1}`} className="w-full h-auto rounded-md" />
                   <div className="p-2 text-center flex-grow flex flex-col justify-center">
                      <p className="text-xs font-semibold text-gray-500 mt-2">{index === 0 ? 'Cover Page' : `Page ${index}`}</p>
                      {page.fact && (
                        <p className="text-xs text-yellow-900 bg-yellow-100 border border-yellow-200 rounded-lg p-2 mt-2">
                          {page.fact}
                        </p>
                      )}
                    </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ColoringBookGenerator;