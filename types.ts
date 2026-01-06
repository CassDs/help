export enum ViewState {
  HOME = 'HOME',
  TCC = 'TCC',
  MATERIALS = 'MATERIALS',
  TEACHER = 'TEACHER'
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
}

export interface Subject {
  id: string;
  name: string;
  icon: string; // FontAwesome class
  color: string;
}

export interface TCCSection {
  id: string;
  title: string;
  content: string;
  isExpanded: boolean;
}

export interface TCCProject {
  title: string;
  theme: string;
  sections: TCCSection[];
}

export interface StudyModule {
  number: number;
  title: string;
  description: string;
  status: 'locked' | 'active' | 'completed';
}

export interface StudyPlan {
  level: string;
  subject: string;
  modules: StudyModule[];
}