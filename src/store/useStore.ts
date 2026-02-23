import { create } from 'zustand';
import { Project, Settings } from '../types';
import { storage } from '../lib/storage';

interface AppState {
  projects: Project[];
  currentProject: Project | null;
  settings: Settings;
  setProjects: (projects: Project[]) => void;
  setCurrentProject: (project: Project | null) => void;
  setSettings: (settings: Settings) => void;
  loadInitial: () => void;
  saveProject: (project: Project) => void;
  deleteProject: (id: string) => void;
  clearHistory: () => void;
}

const defaultSettings: Settings = {
  textModel: 'gemini-3-flash-preview',
  imageModel: 'gemini-2.5-flash-image',
};

export const useStore = create<AppState>((set, get) => ({
  projects: [],
  currentProject: null,
  settings: defaultSettings,

  setProjects: (projects) => set({ projects }),
  setCurrentProject: (currentProject) => set({ currentProject }),
  setSettings: (settings) => {
    set({ settings });
    storage.saveSettings(settings);
  },

  loadInitial: () => {
    const projects = storage.getProjects();
    const settings = storage.getSettings();
    set({ 
      projects, 
      settings: { ...defaultSettings, ...settings } 
    });
  },

  saveProject: (project) => {
    storage.saveProject(project);
    const projects = storage.getProjects();
    set({ projects, currentProject: project });
  },

  deleteProject: (id) => {
    storage.deleteProject(id);
    const projects = storage.getProjects();
    set((state) => ({
      projects,
      currentProject: state.currentProject?.id === id ? null : state.currentProject
    }));
  },

  clearHistory: () => {
    storage.clearHistory();
    set({ projects: [], currentProject: null });
  }
}));
