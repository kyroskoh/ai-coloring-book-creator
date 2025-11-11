import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI, Chat } from '@google/genai';
import { type ChatMessage } from '../types';
import { SendIcon, ChatBubbleIcon, CloseIcon, RobotIcon } from './icons';

const Chatbot: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const chatInstance = useRef<Chat | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);
  
  const initializeChat = () => {
    if (!process.env.API_KEY) {
      console.error("API_KEY is not set.");
      setMessages(prev => [...prev, { role: 'model', content: 'Chat service is not configured. Missing API Key.', isError: true }]);
      return false;
    }
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    chatInstance.current = ai.chats.create({
      model: 'gemini-2.5-flash',
      config: {
        systemInstruction: 'You are a friendly and helpful assistant for a children\'s coloring book app. Keep your answers short, cheerful, and easy for a child to understand.',
      },
    });
    return true;
  }
  
  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: ChatMessage = { role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      if (!chatInstance.current) {
         if(!initializeChat()) {
            setIsLoading(false);
            return;
         }
      }

      const response = await chatInstance.current!.sendMessage({ message: input });
      const modelMessage: ChatMessage = { role: 'model', content: response.text };
      setMessages(prev => [...prev, modelMessage]);

    } catch (error) {
      console.error('Gemini chat error:', error);
      const errorMessage: ChatMessage = { role: 'model', content: 'Oops! I had a little trouble thinking. Please try again.', isError: true };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSend();
    }
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 bg-rose-500 text-white rounded-full p-4 shadow-lg hover:bg-rose-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-rose-500 z-50 transition-transform hover:scale-110"
        aria-label="Toggle Chat"
      >
        {isOpen ? <CloseIcon /> : <ChatBubbleIcon />}
      </button>

      {isOpen && (
        <div className="fixed bottom-24 right-6 w-full max-w-sm h-full max-h-[600px] bg-white rounded-2xl shadow-2xl flex flex-col z-40 border border-gray-200">
          <header className="bg-rose-500 text-white p-4 rounded-t-2xl flex items-center justify-between">
            <div className="flex items-center gap-3">
              <RobotIcon />
              <h3 className="text-lg font-bold">Friendly Helper</h3>
            </div>
          </header>

          <div className="flex-1 p-4 overflow-y-auto bg-rose-50/50">
            <div className="flex flex-col space-y-4">
              {messages.map((msg, index) => (
                <div key={index} className={`flex items-end gap-2 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  {msg.role === 'model' && <div className="w-8 h-8 rounded-full bg-rose-200 flex items-center justify-center flex-shrink-0"><RobotIcon className="w-5 h-5 text-rose-600" /></div>}
                  <div className={`max-w-xs px-4 py-2 rounded-2xl ${msg.role === 'user' ? 'bg-blue-500 text-white rounded-br-none' : (msg.isError ? 'bg-red-100 text-red-800 rounded-bl-none' : 'bg-gray-200 text-gray-800 rounded-bl-none')}`}>
                    <p className="text-sm">{msg.content}</p>
                  </div>
                </div>
              ))}
               {isLoading && (
                 <div className="flex items-end gap-2 justify-start">
                   <div className="w-8 h-8 rounded-full bg-rose-200 flex items-center justify-center flex-shrink-0"><RobotIcon className="w-5 h-5 text-rose-600" /></div>
                   <div className="max-w-xs px-4 py-2 rounded-2xl bg-gray-200 text-gray-800 rounded-bl-none">
                     <div className="flex items-center gap-1">
                        <span className="h-2 w-2 bg-rose-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                        <span className="h-2 w-2 bg-rose-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                        <span className="h-2 w-2 bg-rose-400 rounded-full animate-bounce"></span>
                      </div>
                   </div>
                 </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          </div>

          <div className="p-4 border-t border-gray-200 bg-white rounded-b-2xl">
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Ask a question..."
                className="flex-1 px-4 py-2 border border-gray-300 rounded-full focus:ring-rose-500 focus:border-rose-500"
                disabled={isLoading}
              />
              <button
                onClick={handleSend}
                disabled={isLoading || !input.trim()}
                className="bg-rose-500 text-white rounded-full p-3 hover:bg-rose-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-rose-500 disabled:bg-rose-300"
              >
                <SendIcon />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Chatbot;
