import React, { useState, useRef, useEffect } from 'react';
import { StudyPlan, StudyModule, ChatMessage } from '../types';
import { generateStudyModules, conductLesson } from '../services/geminiService';

const EDUCATION_LEVELS = [
  "1º Ano Fundamental", "2º Ano Fundamental", "3º Ano Fundamental", 
  "4º Ano Fundamental", "5º Ano Fundamental", "6º Ano Fundamental", 
  "7º Ano Fundamental", "8º Ano Fundamental", "9º Ano Fundamental",
  "1º Ano Ensino Médio", "2º Ano Ensino Médio", "3º Ano Ensino Médio",
  "Ensino Superior / Faculdade"
];

const COMMON_SUBJECTS = [
  "Matemática", "Português", "História", "Geografia", "Ciências/Biologia", "Física", "Química", "Inglês"
];

const TeacherMode: React.FC = () => {
  // Setup State
  const [level, setLevel] = useState(EDUCATION_LEVELS[0]);
  const [subject, setSubject] = useState(COMMON_SUBJECTS[0]);
  const [customSubject, setCustomSubject] = useState("");
  const [isSettingUp, setIsSettingUp] = useState(true);
  const [isLoadingPlan, setIsLoadingPlan] = useState(false);

  // Classroom State
  const [plan, setPlan] = useState<StudyPlan | null>(null);
  const [activeModuleIndex, setActiveModuleIndex] = useState(0);
  
  // Chat State
  const [chatInput, setChatInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleStartPlan = async () => {
    const finalSubject = level === "Ensino Superior / Faculdade" ? customSubject : subject;
    if (!finalSubject.trim()) return;

    setIsLoadingPlan(true);
    const modules = await generateStudyModules(level, finalSubject);
    
    setPlan({
      level,
      subject: finalSubject,
      modules
    });
    
    setIsLoadingPlan(false);
    setIsSettingUp(false);
    
    // Initial Greeting from Teacher
    const initialMsg: ChatMessage = {
      id: "init",
      role: 'model',
      text: `Olá! Eu sou seu professor de **${finalSubject}**. \n\nVamos começar pelo **Módulo 1: ${modules[0].title}**. \n\n${modules[0].description}\n\nQuando estiver pronto para começar, diga "estou pronto" ou faça sua primeira pergunta!`,
      timestamp: new Date()
    };
    setMessages([initialMsg]);
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || !plan) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: chatInput,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMsg]);
    setChatInput("");
    setIsTyping(true);

    // Build simple history string
    const history = messages.map(m => `${m.role === 'user' ? 'Aluno' : 'Professor'}: ${m.text}`).join('\n');
    const activeModule = plan.modules[activeModuleIndex];

    const response = await conductLesson(
      plan.level,
      plan.subject,
      activeModule.title,
      userMsg.text,
      history
    );

    const aiMsg: ChatMessage = {
      id: (Date.now() + 1).toString(),
      role: 'model',
      text: response,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, aiMsg]);
    setIsTyping(false);
  };

  const changeModule = (index: number) => {
    if (index === activeModuleIndex || !plan) return;
    setActiveModuleIndex(index);
    // Add a separator message in chat
    const separatorMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'model',
      text: `--- \n\n**Iniciando Módulo ${plan.modules[index].number}: ${plan.modules[index].title}**\n\n${plan.modules[index].description}`,
      timestamp: new Date()
    };
    setMessages(prev => [...prev, separatorMsg]);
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
          // @ts-ignore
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

  if (isSettingUp) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-6 bg-[#F7F9FA] dark:bg-gray-900 overflow-y-auto">
        <div className="bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-lg max-w-lg w-full transition-colors">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-brand-orange/10 dark:bg-brand-orange/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <i className="fas fa-chalkboard-teacher text-3xl text-brand-orange"></i>
            </div>
            <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Modo Professor</h2>
            <p className="text-gray-500 dark:text-gray-400 mt-2">Vamos criar um plano de estudos personalizado com 10 módulos para você.</p>
          </div>

          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Qual seu nível de ensino?</label>
              <select 
                value={level} 
                onChange={(e) => setLevel(e.target.value)}
                className="w-full p-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-white focus:border-brand-orange focus:ring-1 focus:ring-brand-orange outline-none transition-colors"
              >
                {EDUCATION_LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">O que você quer estudar?</label>
              {level === "Ensino Superior / Faculdade" ? (
                <input
                  type="text"
                  value={customSubject}
                  onChange={(e) => setCustomSubject(e.target.value)}
                  placeholder="Ex: Cálculo I, Anatomia, Direito Civil..."
                  className="w-full p-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-white focus:border-brand-orange focus:ring-1 focus:ring-brand-orange outline-none transition-colors"
                />
              ) : (
                <select 
                  value={subject} 
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full p-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-white focus:border-brand-orange focus:ring-1 focus:ring-brand-orange outline-none transition-colors"
                >
                  {COMMON_SUBJECTS.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              )}
            </div>

            <button
              onClick={handleStartPlan}
              disabled={isLoadingPlan}
              className="w-full bg-brand-orange text-white py-4 rounded-xl font-bold hover:bg-orange-600 transition shadow-lg shadow-orange-200 dark:shadow-none disabled:opacity-70 flex items-center justify-center"
            >
              {isLoadingPlan ? (
                <>
                  <i className="fas fa-circle-notch animate-spin mr-2"></i> Elaborando Plano...
                </>
              ) : (
                "Começar Aula"
              )}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col md:flex-row bg-white dark:bg-gray-800">
      {/* Sidebar - Plan Modules */}
      <div className="w-full md:w-80 bg-gray-50 dark:bg-gray-900 border-r border-gray-200 dark:border-gray-700 flex flex-col h-1/3 md:h-full transition-colors">
        <div className="p-4 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900">
          <h3 className="text-xs font-bold text-brand-orange uppercase tracking-wider mb-1">Plano de Ensino</h3>
          <h2 className="font-bold text-gray-800 dark:text-white leading-tight">{plan?.subject}</h2>
          <span className="text-xs text-gray-500 dark:text-gray-400">{plan?.level}</span>
        </div>
        
        <div className="flex-1 overflow-y-auto p-2 space-y-2">
          {plan?.modules.map((mod, idx) => (
            <button
              key={mod.number}
              onClick={() => changeModule(idx)}
              className={`w-full text-left p-3 rounded-lg border transition-all ${
                activeModuleIndex === idx
                  ? 'bg-white dark:bg-gray-800 border-brand-orange shadow-md ring-1 ring-brand-orange/20'
                  : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 opacity-80 hover:opacity-100'
              }`}
            >
              <div className="flex justify-between items-start mb-1">
                <span className={`text-xs font-bold px-2 py-0.5 rounded ${
                   activeModuleIndex === idx 
                   ? 'bg-brand-orange text-white' 
                   : 'bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
                }`}>
                  Módulo {mod.number}
                </span>
                {idx < activeModuleIndex && <i className="fas fa-check-circle text-green-500"></i>}
              </div>
              <h4 className={`text-sm font-semibold mb-1 ${activeModuleIndex === idx ? 'text-gray-900 dark:text-white' : 'text-gray-600 dark:text-gray-400'}`}>
                {mod.title}
              </h4>
              <p className="text-xs text-gray-500 dark:text-gray-500 line-clamp-2">{mod.description}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col h-2/3 md:h-full relative bg-[#F7F9FA] dark:bg-gray-800 transition-colors">
        {/* Chat Header */}
        <div className="h-14 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 flex items-center px-4 justify-between shrink-0 shadow-sm z-10">
          <div className="flex items-center">
            <div className="w-8 h-8 rounded-full bg-brand-orange text-white flex items-center justify-center mr-3">
              <i className="fas fa-chalkboard-teacher text-sm"></i>
            </div>
            <div>
              <span className="block text-sm font-bold text-gray-800 dark:text-white">Professor IA</span>
              <span className="block text-xs text-green-500 flex items-center">
                <span className="w-1.5 h-1.5 bg-green-500 rounded-full mr-1"></span> Online
              </span>
            </div>
          </div>
          <button 
            onClick={() => { setIsSettingUp(true); setPlan(null); setMessages([]); }}
            className="text-xs text-gray-500 dark:text-gray-400 hover:text-red-500 transition"
          >
            <i className="fas fa-sign-out-alt mr-1"></i> Encerrar Aula
          </button>
        </div>

        {/* Chat Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((msg) => (
            <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[85%] rounded-2xl p-4 shadow-sm text-sm md:text-base leading-relaxed ${
                msg.role === 'user'
                  ? 'bg-brand-orange text-white rounded-br-none'
                  : 'bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100 border border-gray-200 dark:border-gray-600 rounded-bl-none'
              }`}>
                {renderText(msg.text)}
              </div>
            </div>
          ))}
          {isTyping && (
             <div className="flex justify-start">
               <div className="bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-2xl rounded-bl-none p-4 shadow-sm">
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

        {/* Chat Input */}
        <div className="p-4 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 shrink-0">
          <form onSubmit={handleSendMessage} className="relative">
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Digite sua resposta ou dúvida para o professor..."
              className="w-full p-4 pr-14 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:border-brand-orange focus:ring-2 focus:ring-orange-200 dark:focus:ring-orange-900 outline-none transition-all shadow-sm"
              disabled={isTyping}
            />
            <button 
              type="submit"
              disabled={!chatInput.trim() || isTyping}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 p-2 text-brand-orange hover:bg-orange-50 dark:hover:bg-orange-900/20 rounded-lg transition disabled:opacity-50"
            >
              <i className="fas fa-paper-plane text-lg"></i>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default TeacherMode;