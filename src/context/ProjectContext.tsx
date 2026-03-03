import React, { createContext, useContext, useState } from "react";
import { projects as initialProjects, Project } from "@/data/mockData";

interface ProjectContextType {
  projects: Project[];
  addProject: (project: Project) => void;
  updateProject: (id: string, updates: Partial<Project>) => void;
  closeProject: (id: string) => void;
  reopenProject: (id: string) => void;
  getProjectById: (id: string) => Project | undefined;
  activeProjects: Project[];
  closedProjects: Project[];
}

const ProjectContext = createContext<ProjectContextType>({
  projects: [],
  addProject: () => {},
  updateProject: () => {},
  closeProject: () => {},
  reopenProject: () => {},
  getProjectById: () => undefined,
  activeProjects: [],
  closedProjects: [],
});

export const useProjects = () => useContext(ProjectContext);

export function ProjectProvider({ children }: { children: React.ReactNode }) {
  const [projects, setProjects] = useState<Project[]>(initialProjects);

  const addProject = (project: Project) => {
    setProjects((prev) => [...prev, project]);
  };

  const updateProject = (id: string, updates: Partial<Project>) => {
    setProjects((prev) => prev.map((p) => (p.id === id ? { ...p, ...updates } : p)));
  };

  const closeProject = (id: string) => {
    setProjects((prev) => prev.map((p) => (p.id === id ? { ...p, status: "closed" as const } : p)));
  };

  const reopenProject = (id: string) => {
    setProjects((prev) => prev.map((p) => (p.id === id ? { ...p, status: "active" as const } : p)));
  };

  const getProjectById = (id: string) => projects.find((p) => p.id === id);

  const activeProjects = projects.filter((p) => p.status === "active");
  const closedProjects = projects.filter((p) => p.status === "closed");

  return (
    <ProjectContext.Provider value={{ projects, addProject, updateProject, closeProject, reopenProject, getProjectById, activeProjects, closedProjects }}>
      {children}
    </ProjectContext.Provider>
  );
}
