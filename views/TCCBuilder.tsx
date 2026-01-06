import React, { useState } from 'react';
import { DEFAULT_TCC_SECTIONS } from '../constants';
import { TCCProject, TCCSection } from '../types';
import { generateTCCContent } from '../services/geminiService';

const TCCBuilder: React.FC = () => {
  const [project, setProject] = useState<TCCProject>({
    title: 'Meu Trabalho de Conclusão',
    theme: '',
    sections: DEFAULT_TCC_SECTIONS
  });
  
  const [activeSectionId, setActiveSectionId] = useState<string>(DEFAULT_TCC_SECTIONS[0].id);
  const [instruction, setInstruction] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [showThemeModal, setShowThemeModal] = useState(true);
  
  // State for adding new section
  const [isAddingSection, setIsAddingSection] = useState(false);
  const [newSectionName, setNewSectionName] = useState('');

  const activeSection = project.sections.find(s => s.id === activeSectionId);

  const handleUpdateSectionContent = (newContent: string) => {
    setProject(prev => ({
      ...prev,
      sections: prev.sections.map(s => s.id === activeSectionId ? { ...s, content: newContent } : s)
    }));
  };

  const handleGenerate = async () => {
    if (!activeSection || !instruction.trim()) return;
    setIsGenerating(true);

    const result = await generateTCCContent(
      project.theme,
      activeSection.title,
      instruction,
      activeSection.content
    );

    handleUpdateSectionContent(result);
    setIsGenerating(false);
    setInstruction('');
  };

  const handleThemeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (project.theme.trim()) {
      setShowThemeModal(false);
    }
  };

  // --- New Features: Manage Sections ---

  const handleAddSection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSectionName.trim()) return;
    
    const newSection: TCCSection = {
      id: Date.now().toString(),
      title: newSectionName,
      content: '',
      isExpanded: false
    };

    setProject(prev => ({
      ...prev,
      sections: [...prev.sections, newSection]
    }));
    
    setNewSectionName('');
    setIsAddingSection(false);
    setActiveSectionId(newSection.id);
  };

  const handleDeleteSection = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (project.sections.length <= 1) {
      alert("Seu TCC deve ter pelo menos uma seção.");
      return;
    }
    
    if (confirm("Tem certeza que deseja excluir esta seção? O conteúdo será perdido.")) {
      const newSections = project.sections.filter(s => s.id !== id);
      setProject(prev => ({ ...prev, sections: newSections }));
      
      // If we deleted the active section, switch to the first available
      if (id === activeSectionId) {
        setActiveSectionId(newSections[0].id);
      }
    }
  };

  const handleMoveSection = (index: number, direction: 'up' | 'down', e: React.MouseEvent) => {
    e.stopPropagation();
    const newSections = [...project.sections];
    
    if (direction === 'up') {
      if (index === 0) return;
      [newSections[index - 1], newSections[index]] = [newSections[index], newSections[index - 1]];
    } else {
      if (index === newSections.length - 1) return;
      [newSections[index + 1], newSections[index]] = [newSections[index], newSections[index + 1]];
    }
    
    setProject(prev => ({ ...prev, sections: newSections }));
  };

  return (
    <div className="flex flex-col h-full bg-white dark:bg-gray-800 md:flex-row transition-colors duration-300">
      {/* Sidebar: Navigation/Outline */}
      <div className="w-full md:w-80 border-r border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 flex flex-col h-1/3 md:h-full overflow-y-auto transition-colors">
        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
           <h3 className="font-bold text-gray-700 dark:text-gray-200 text-sm uppercase tracking-wide mb-1">Estrutura do TCC</h3>
           <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{project.title}</p>
        </div>
        
        <div className="flex-1 p-2 space-y-1">
          {project.sections.map((section, index) => (
            <div
              key={section.id}
              className={`group flex items-center justify-between w-full px-3 py-2 rounded-md transition-colors border ${
                activeSectionId === section.id
                  ? 'bg-white dark:bg-gray-800 border-brand-orange shadow-sm'
                  : 'bg-transparent border-transparent hover:bg-gray-200 dark:hover:bg-gray-800'
              }`}
            >
              <button
                onClick={() => setActiveSectionId(section.id)}
                className={`flex-1 text-left text-sm truncate mr-2 ${
                  activeSectionId === section.id ? 'text-brand-orange font-semibold' : 'text-gray-600 dark:text-gray-400'
                }`}
              >
                {section.title}
              </button>
              
              <div className={`flex items-center space-x-1 ${activeSectionId === section.id ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'} transition-opacity`}>
                 {/* Move Up */}
                 <button 
                  onClick={(e) => handleMoveSection(index, 'up', e)}
                  disabled={index === 0}
                  className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 disabled:opacity-20"
                 >
                   <i className="fas fa-arrow-up text-xs"></i>
                 </button>
                 
                 {/* Move Down */}
                 <button 
                  onClick={(e) => handleMoveSection(index, 'down', e)}
                  disabled={index === project.sections.length - 1}
                  className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 disabled:opacity-20"
                 >
                   <i className="fas fa-arrow-down text-xs"></i>
                 </button>

                 {/* Delete */}
                 <button 
                  onClick={(e) => handleDeleteSection(section.id, e)}
                  className="p-1 text-gray-400 hover:text-red-500 transition-colors ml-1"
                  title="Excluir Seção"
                 >
                   <i className="far fa-trash-alt text-xs"></i>
                 </button>
              </div>
            </div>
          ))}

          {isAddingSection ? (
            <form onSubmit={handleAddSection} className="mt-2 p-2 bg-white dark:bg-gray-800 rounded border border-brand-orange">
              <input 
                autoFocus
                type="text" 
                value={newSectionName}
                onChange={(e) => setNewSectionName(e.target.value)}
                placeholder="Nome da Seção..."
                className="w-full text-sm outline-none bg-transparent dark:text-white mb-2"
              />
              <div className="flex justify-end space-x-2">
                <button type="button" onClick={() => setIsAddingSection(false)} className="text-xs text-gray-500 hover:text-gray-700">Cancelar</button>
                <button type="submit" className="text-xs bg-brand-orange text-white px-2 py-1 rounded">Adicionar</button>
              </div>
            </form>
          ) : (
            <button 
              onClick={() => setIsAddingSection(true)}
              className="w-full mt-4 flex items-center justify-center px-3 py-2 border border-dashed border-gray-300 dark:border-gray-600 rounded-md text-gray-500 dark:text-gray-400 hover:border-brand-orange hover:text-brand-orange dark:hover:text-brand-orange transition text-sm"
            >
              <i className="fas fa-plus mr-2"></i> Adicionar Seção
            </button>
          )}
        </div>
      </div>

      {/* Main Area: Editor & AI Assistant */}
      <div className="flex-1 flex flex-col h-2/3 md:h-full relative">
        {/* Editor Toolbar */}
        <div className="h-12 border-b border-gray-200 dark:border-gray-700 flex items-center px-4 justify-between bg-white dark:bg-gray-800 shrink-0 transition-colors">
          <span className="font-semibold text-gray-800 dark:text-gray-200 truncate pr-4">{activeSection?.title}</span>
          <div className="flex space-x-2 shrink-0">
            <button className="p-1.5 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded" title="Copiar">
              <i className="far fa-copy"></i>
            </button>
            <button className="p-1.5 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded" title="Baixar .DOCX">
              <i className="fas fa-download"></i>
            </button>
          </div>
        </div>

        {/* Editor Content */}
        <div className="flex-1 overflow-y-auto p-8 bg-white dark:bg-gray-800 transition-colors">
          <textarea
            className="w-full h-full resize-none outline-none text-gray-800 dark:text-gray-100 bg-transparent leading-relaxed text-lg placeholder-gray-300 dark:placeholder-gray-600 font-serif"
            placeholder={`Comece a escrever a ${activeSection?.title} ou use a IA abaixo...`}
            value={activeSection?.content}
            onChange={(e) => handleUpdateSectionContent(e.target.value)}
          ></textarea>
        </div>

        {/* AI Assistant Panel (Bottom) */}
        <div className="border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 p-4 shrink-0 transition-colors">
          <div className="flex flex-col space-y-2 max-w-4xl mx-auto">
            <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 px-1">
              <span className="font-bold text-brand-orange"><i className="fas fa-magic mr-1"></i>Orientador IA</span>
              <span>Tema: {project.theme}</span>
            </div>
            
            <div className="flex gap-2">
              <textarea
                value={instruction}
                onChange={(e) => setInstruction(e.target.value)}
                placeholder="Ex: Escreva 3 parágrafos sobre a importância deste tema no contexto atual..."
                className="flex-1 p-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-100 focus:border-brand-orange focus:ring-1 focus:ring-brand-orange outline-none text-sm resize-none h-20 shadow-sm transition-colors"
              />
              <button
                onClick={handleGenerate}
                disabled={isGenerating || !instruction.trim()}
                className="bg-brand-orange text-white px-6 rounded-xl font-medium hover:bg-orange-600 transition disabled:opacity-50 disabled:cursor-not-allowed flex flex-col items-center justify-center gap-1 w-24"
              >
                {isGenerating ? (
                  <i className="fas fa-circle-notch animate-spin"></i>
                ) : (
                  <>
                    <i className="fas fa-pen-fancy"></i>
                    <span className="text-xs">Gerar</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Theme Setup Modal */}
      {showThemeModal && (
        <div className="absolute inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-6 w-full max-w-md transition-colors">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-brand-orange/10 dark:bg-brand-orange/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-graduation-cap text-3xl text-brand-orange"></i>
              </div>
              <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Vamos começar seu TCC!</h2>
              <p className="text-gray-500 dark:text-gray-300 mt-2">Para te ajudar melhor, qual é o tema ou título provisório do seu trabalho?</p>
            </div>
            <form onSubmit={handleThemeSubmit}>
              <input
                type="text"
                required
                value={project.theme}
                onChange={(e) => setProject(prev => ({ ...prev, theme: e.target.value }))}
                placeholder="Ex: Impacto da IA na Educação"
                className="w-full p-4 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-white mb-6 focus:border-brand-orange focus:ring-2 focus:ring-orange-200 dark:focus:ring-orange-900 outline-none text-center text-lg transition-colors"
              />
              <button
                type="submit"
                className="w-full bg-brand-orange text-white py-3 rounded-xl font-bold hover:bg-orange-600 transition shadow-lg shadow-orange-200 dark:shadow-none"
              >
                Iniciar Projeto
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default TCCBuilder;