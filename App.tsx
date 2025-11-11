import React from 'react';
import ColoringBookGenerator from './components/ColoringBookGenerator';
import Chatbot from './components/Chatbot';

const App: React.FC = () => {
  return (
    <div className="min-h-screen bg-rose-50 text-gray-800 font-sans">
      <header className="bg-white shadow-md">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-2">
             <svg className="w-8 h-8 text-rose-500" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2c-.28 0-.5.22-.5.5v2.09c-4.13.43-7.5 3.99-7.5 8.41 0 4.67 3.83 8.5 8.5 8.5s8.5-3.83 8.5-8.5c0-4.42-3.37-8-7.5-8.41V2.5c0-.28-.22-.5-.5-.5zM7.5 13.5c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm9 0c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2z"/>
              </svg>
            <h1 className="text-2xl font-bold text-gray-700 tracking-tight">
              AI Coloring Book Creator
            </h1>
          </div>
        </div>
      </header>
      <main className="container mx-auto p-4 md:p-8">
        <ColoringBookGenerator />
      </main>
      <Chatbot />
    </div>
  );
};

export default App;
