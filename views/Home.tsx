import React, { useState, useRef, useEffect } from 'react';
import { POPULAR_SUBJECTS } from '../constants';
import { ChatMessage, Subject } from '../types';
import { askAcademicQuestion } from '../services/geminiService';

const Home: React.FC = () => {
  const [query, setQuery] = useState('');
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSearch = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!query.trim()) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: query,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMsg]);
    setQuery('');
    setIsLoading(true);

    const answer = await askAcademicQuestion(userMsg.text, selectedSubject?.name);

    const aiMsg: ChatMessage = {
      id: (Date.now() + 1).toString(),
      role: 'model',
      text: answer,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, aiMsg]);
    setIsLoading(false);
  };

  // Advanced renderer for Markdown + LaTeX (Math)
  const renderText = (text: string) => {
    // Split by block math ($$...$$) and inline math ($...$)
    const parts = text.split(/(\$\$[\s\S]*?\$\$|\$[\s\S]*?\$)/g);

    return parts.map((part, index) => {
      // Block Math
      if (part.startsWith('$$') && part.endsWith('$$')) {
        const formula = part.slice(2, -2);
        try {
          // @ts-ignore - Katex is loaded via CDN in index.html
          const html = window.katex ? window.katex.renderToString(formula, { displayMode: true }) : formula;
          return <div key={index} dangerouslySetInnerHTML={{ __html: html }} className="my-3 text-center overflow-x-auto" />;
        } catch {
          return <div key={index} className="bg-gray-100 dark:bg-gray-800 p-2 rounded">{part}</div>;
        }
      } 
      // Inline Math
      else if (part.startsWith('$') && part.endsWith('$')) {
        const formula = part.slice(1, -1);
        try {
          // @ts-ignore
          const html = window.katex ? window.katex.renderToString(formula, { displayMode: false }) : formula;
          return <span key={index} dangerouslySetInnerHTML={{ __html: html }} />;
        } catch {
          return <span key={index}>{part}</span>;
        }
      } 
      // Regular Text
      else {
        return (
          <span key={index} dangerouslySetInnerHTML={{
             __html: part
               .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') // Bold
               .replace(/\n/g, '<br />') // Newlines
          }} />
        );
      }
    });
  };

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-8 min-h-full flex flex-col">
      {messages.length === 0 ? (
        // Initial State
        <div className="flex-1 flex flex-col justify-center items-center text-center mt-8 mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-800 dark:text-white mb-4 transition-colors">
            Olá, o que vamos <span className="text-brand-orange">aprender hoje?</span>
          </h2>
          <p className="text-gray-500 dark:text-gray-400 mb-8 max-w-lg transition-colors">
            Faça uma pergunta sobre qualquer matéria ou escolha um tópico abaixo para começar.
          </p>

          <div className="w-full max-w-2xl mb-12">
            <form onSubmit={handleSearch} className="relative group">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Ex: Como calcular a área de um triângulo?"
                className="w-full p-4 pl-12 rounded-full border border-gray-300 dark:border-gray-600 shadow-sm focus:border-brand-orange focus:ring-2 focus:ring-orange-200 dark:focus:ring-orange-900 outline-none transition-all text-gray-900 dark:text-gray-100 bg-white dark:bg-gray-800"
              />
              <i className="fas fa-search absolute left-5 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500 group-focus-within:text-brand-orange"></i>
              <button 
                type="submit"
                className="absolute right-2 top-2 bg-brand-orange text-white p-2.5 rounded-full hover:bg-orange-600 transition disabled:opacity-50"
                disabled={!query.trim()}
              >
                <i className="fas fa-arrow-right"></i>
              </button>
            </form>
          </div>

          <div className="w-full">
            <h3 className="text-left text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-4 transition-colors">Matérias Populares</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {POPULAR_SUBJECTS.map((sub) => (
                <button
                  key={sub.id}
                  onClick={() => setSelectedSubject(sub === selectedSubject ? null : sub)}
                  className={`flex flex-col items-center justify-center p-4 rounded-xl border transition-all ${
                    selectedSubject?.id === sub.id
                      ? 'border-brand-orange bg-orange-50 dark:bg-orange-900/30 ring-2 ring-orange-200 dark:ring-orange-900'
                      : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:shadow-md hover:border-gray-300 dark:hover:border-gray-600'
                  }`}
                >
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center mb-3 ${sub.color.split(' ')[0]}`}>
                    <i className={`fas ${sub.icon} ${sub.color.split(' ')[1]}`}></i>
                  </div>
                  <span className="font-medium text-gray-700 dark:text-gray-200 text-sm transition-colors">{sub.name}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        // Chat Interface
        <div className="flex-1 flex flex-col h-full">
          <div className="flex items-center justify-between mb-4 border-b border-gray-200 dark:border-gray-700 pb-4 transition-colors">
            <h2 className="font-bold text-xl text-gray-800 dark:text-white transition-colors">
              {selectedSubject ? `Dúvidas de ${selectedSubject.name}` : 'Tira-dúvidas Geral'}
            </h2>
            <button 
              onClick={() => { setMessages([]); setQuery(''); setSelectedSubject(null); }} 
              className="text-sm text-gray-500 hover:text-brand-orange dark:text-gray-400 dark:hover:text-brand-orange transition-colors"
            >
              <i className="fas fa-undo mr-1"></i> Nova Pesquisa
            </button>
          </div>

          <div className="flex-1 overflow-y-auto mb-4 space-y-6 pr-2 custom-scrollbar">
            {messages.map((msg) => (
              <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] md:max-w-[75%] rounded-2xl p-4 shadow-sm transition-colors ${
                  msg.role === 'user' 
                    ? 'bg-brand-orange text-white rounded-br-none' 
                    : 'bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 text-gray-800 dark:text-gray-100 rounded-bl-none'
                }`}>
                  {msg.role === 'model' && (
                    <div className="flex items-center mb-2 text-xs font-bold text-brand-orange uppercase">
                      <i className="fas fa-robot mr-1"></i> Help IA
                    </div>
                  )}
                  <div className="text-sm md:text-base leading-relaxed">
                    {renderText(msg.text)}
                  </div>
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-2xl rounded-bl-none p-4 shadow-sm transition-colors">
                  <div className="flex space-x-2">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-75"></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-150"></div>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <form onSubmit={handleSearch} className="relative mt-auto">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Continue perguntando..."
              className="w-full p-3 pl-4 pr-12 rounded-xl border border-gray-300 dark:border-gray-600 focus:border-brand-orange focus:ring-1 focus:ring-brand-orange outline-none bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 shadow-sm transition-all"
              disabled={isLoading}
            />
            <button 
              type="submit" 
              className="absolute right-2 top-1/2 transform -translate-y-1/2 text-brand-orange hover:text-orange-700 dark:hover:text-orange-400 p-2 disabled:opacity-50"
              disabled={isLoading || !query.trim()}
            >
              <i className="fas fa-paper-plane"></i>
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default Home;