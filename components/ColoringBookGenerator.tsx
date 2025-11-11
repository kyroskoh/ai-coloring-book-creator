import React, { useState, useCallback } from 'react';
import { generateColoringPage } from '../services/geminiService';
import { DownloadIcon, SparklesIcon } from './icons';

// In-browser TS declaration for jspdf loaded from CDN
declare const jspdf: any;

const LoadingMessage = () => {
  const messages = [
    "Warming up the magical crayons...",
    "Sketching brave dinosaurs...",
    "Drawing sparkling spaceships...",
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
  const [generatedImages, setGeneratedImages] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const generatePrompts = useCallback((currentTheme: string, currentName: string) => {
    const pageStyle = "Coloring book page for a child. Thick black outlines, no shading, simple shapes, clean lines, black and white, white background.";
    
    return [
      `A whimsical and fun coloring book cover for a child named '${currentName}'. The theme is '${currentTheme}'. The title '${currentName}'s ${currentTheme} Adventure' should be in large, fun, block letters ready to be colored in. Include characters from the theme. ${pageStyle}`,
      `A friendly ${currentTheme} character waving hello. ${pageStyle}`,
      `Two cute ${currentTheme} characters playing together in a scene. ${pageStyle}`,
      `A single ${currentTheme} character with a funny hat exploring a magical place. ${pageStyle}`,
      `A group of happy ${currentTheme} characters having a picnic. ${pageStyle}`,
      `A sleepy ${currentTheme} character under the moon and stars. ${pageStyle}`,
    ];
  }, []);

  const handleGenerate = async () => {
    if (!theme || !name) {
      setError('Please provide both a theme and a name.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setGeneratedImages([]);

    const prompts = generatePrompts(theme, name);
    try {
      const imagePromises = prompts.map(prompt => generateColoringPage(prompt));
      const results = await Promise.all(imagePromises);
      setGeneratedImages(results);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownloadPdf = () => {
    if (generatedImages.length === 0) return;

    const { jsPDF } = jspdf;
    const doc = new jsPDF('p', 'mm', 'a4');
    const pageWidth = 210;
    const pageHeight = 297;
    const margin = 10;
    const imgWidth = pageWidth - margin * 2;
    const imgHeight = (imgWidth / 4) * 3; // 4:3 aspect ratio

    generatedImages.forEach((imgData, index) => {
      if (index > 0) {
        doc.addPage();
      }
      const yPos = (pageHeight - imgHeight) / 2;
      doc.addImage(imgData, 'PNG', margin, yPos, imgWidth, imgHeight);
    });

    doc.save(`${name}_${theme}_Coloring_Book.pdf`);
  };

  return (
    <div className="bg-white p-6 md:p-8 rounded-2xl shadow-lg border border-rose-100">
      <div className="max-w-2xl mx-auto">
        <h2 className="text-3xl font-bold text-center text-gray-800 mb-2">Create Your Coloring Book</h2>
        <p className="text-center text-gray-500 mb-8">Enter a theme and a name to generate a magical, one-of-a-kind coloring book!</p>
        
        <div className="space-y-6">
          <div>
            <label htmlFor="theme" className="block text-sm font-medium text-gray-700 mb-1">Theme</label>
            <input
              type="text"
              id="theme"
              value={theme}
              onChange={(e) => setTheme(e.target.value)}
              placeholder="e.g., magical forest animals"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-rose-500 focus:border-rose-500"
            />
          </div>
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">Child's Name</label>
            <input
              type="text"
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Lily"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-rose-500 focus:border-rose-500"
            />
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

        {isLoading && (
          <div className="text-center mt-8">
            <LoadingMessage />
          </div>
        )}

        {error && <div className="mt-6 text-center text-red-600 bg-red-100 p-3 rounded-lg">{error}</div>}

        {generatedImages.length > 0 && !isLoading && (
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
              {generatedImages.map((src, index) => (
                <div key={index} className="border border-gray-200 rounded-lg p-2 bg-white shadow-sm transition-transform hover:scale-105">
                  <img src={src} alt={`Generated page ${index + 1}`} className="w-full h-auto rounded-md" />
                  <p className="text-center text-xs text-gray-500 mt-2">{index === 0 ? 'Cover' : `Page ${index}`}</p>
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
