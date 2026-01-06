import { Subject, TCCSection } from './types';

export const POPULAR_SUBJECTS: Subject[] = [
  { id: 'mat', name: 'Matemática', icon: 'fa-calculator', color: 'bg-blue-100 text-blue-600 dark:bg-blue-900/40 dark:text-blue-300' },
  { id: 'por', name: 'Português', icon: 'fa-book', color: 'bg-red-100 text-red-600 dark:bg-red-900/40 dark:text-red-300' },
  { id: 'his', name: 'História', icon: 'fa-landmark', color: 'bg-yellow-100 text-yellow-600 dark:bg-yellow-900/40 dark:text-yellow-300' },
  { id: 'geo', name: 'Geografia', icon: 'fa-globe-americas', color: 'bg-green-100 text-green-600 dark:bg-green-900/40 dark:text-green-300' },
  { id: 'bio', name: 'Biologia', icon: 'fa-dna', color: 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/40 dark:text-emerald-300' },
  { id: 'fis', name: 'Física', icon: 'fa-atom', color: 'bg-indigo-100 text-indigo-600 dark:bg-indigo-900/40 dark:text-indigo-300' },
  { id: 'ing', name: 'Inglês', icon: 'fa-flag-usa', color: 'bg-purple-100 text-purple-600 dark:bg-purple-900/40 dark:text-purple-300' },
  { id: 'dir', name: 'Direito', icon: 'fa-balance-scale', color: 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300' },
];

export const DEFAULT_TCC_SECTIONS: TCCSection[] = [
  { id: 'intro', title: '1. Introdução', content: '', isExpanded: false },
  { id: 'obj', title: '2. Objetivos', content: '', isExpanded: false },
  { id: 'met', title: '3. Metodologia', content: '', isExpanded: false },
  { id: 'ref', title: '4. Referencial Teórico', content: '', isExpanded: false },
  { id: 'con', title: '5. Conclusão', content: '', isExpanded: false },
];