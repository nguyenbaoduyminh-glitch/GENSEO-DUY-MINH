import { Project, Settings } from '../types';

const PROJECTS_KEY = 'genseo_projects';
const SETTINGS_KEY = 'genseo_settings';

export const storage = {
  getProjects: (): Project[] => {
    const data = localStorage.getItem(PROJECTS_KEY);
    return data ? JSON.parse(data) : [];
  },
  saveProject: (project: Project) => {
    const projects = storage.getProjects();
    const index = projects.findIndex(p => p.id === project.id);
    if (index > -1) {
      projects[index] = project;
    } else {
      projects.unshift(project);
    }
    localStorage.setItem(PROJECTS_KEY, JSON.stringify(projects));
  },
  deleteProject: (id: string) => {
    const projects = storage.getProjects().filter(p => p.id !== id);
    localStorage.setItem(PROJECTS_KEY, JSON.stringify(projects));
  },
  clearHistory: () => {
    localStorage.removeItem(PROJECTS_KEY);
  },
  getSettings: (): Partial<Settings> => {
    const data = localStorage.getItem(SETTINGS_KEY);
    return data ? JSON.parse(data) : {};
  },
  saveSettings: (settings: Settings) => {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  }
};
