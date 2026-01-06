import React from 'react';

const Materials: React.FC = () => {
  const materials = [
    { id: 1, title: 'Normas ABNT 2024 Resumo', type: 'PDF', author: 'Ana Silva', likes: 120 },
    { id: 2, title: 'Modelo de Fichamento', type: 'DOCX', author: 'Carlos Edu', likes: 85 },
    { id: 3, title: 'Artigo: Inteligência Artificial', type: 'PDF', author: 'Revista Tec', likes: 340 },
    { id: 4, title: 'Manual de TCC da Estácio', type: 'PDF', author: 'Coordenação', likes: 56 },
  ];

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <div className="flex justify-between items-end mb-8">
        <div>
          <h2 className="text-2xl font-bold text-gray-800 dark:text-white transition-colors">Materiais de Estudo</h2>
          <p className="text-gray-500 dark:text-gray-400 transition-colors">Compartilhe e encontre arquivos para auxiliar no seu TCC.</p>
        </div>
        <button className="bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition">
          <i className="fas fa-cloud-upload-alt mr-2"></i> Enviar Arquivo
        </button>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {materials.map(item => (
          <div key={item.id} className="bg-white dark:bg-gray-800 p-5 rounded-xl border border-gray-200 dark:border-gray-700 hover:shadow-md transition cursor-pointer group">
            <div className="flex items-start justify-between mb-4">
              <div className="p-3 bg-gray-100 dark:bg-gray-700 rounded-lg group-hover:bg-brand-orange/10 dark:group-hover:bg-brand-orange/20 transition-colors">
                <i className={`fas ${item.type === 'PDF' ? 'fa-file-pdf text-red-500' : 'fa-file-word text-blue-500'} text-2xl`}></i>
              </div>
              <span className="text-xs font-semibold bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded text-gray-600 dark:text-gray-300 transition-colors">{item.type}</span>
            </div>
            <h3 className="font-bold text-gray-800 dark:text-gray-100 mb-2 truncate transition-colors" title={item.title}>{item.title}</h3>
            <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400 mt-4 transition-colors">
              <span className="flex items-center"><i className="far fa-user mr-1"></i> {item.author}</span>
              <span className="flex items-center text-brand-orange"><i className="far fa-thumbs-up mr-1"></i> {item.likes}</span>
            </div>
          </div>
        ))}
        
        {/* Placeholder for empty states could go here */}
        <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl p-6 flex flex-col items-center justify-center text-gray-400 dark:text-gray-500 min-h-[160px] transition-colors">
          <i className="fas fa-plus text-3xl mb-2"></i>
          <span>Carregar mais materiais</span>
        </div>
      </div>
    </div>
  );
};

export default Materials;