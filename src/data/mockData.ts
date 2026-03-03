export type SLAStatus = "On-Time" | "Approaching" | "Breached";
export type TicketStatus = "Pending" | "In Progress" | "Completed";
export type UserRole = "user" | "manager";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar: string;
}

export type ProjectStatus = "active" | "closed";

export interface Project {
  id: string;
  name: string;
  key: string;
  description: string;
  status: ProjectStatus;
}

export interface Ticket {
  id: string;
  key: string;
  title: string;
  description: string;
  status: TicketStatus;
  projectId: string;
  assigneeIds: string[];
  parentTicketId?: string;
  slaHours: number;
  dueDate: string;
  slaStatus: SLAStatus;
  createdAt: string;
  attachments: string[];
}

export const users: User[] = [
  { id: "u1", name: "Alex Chen", email: "alex@company.com", role: "manager", avatar: "AC" },
  { id: "u2", name: "Sarah Kim", email: "sarah@company.com", role: "user", avatar: "SK" },
  { id: "u3", name: "James Wilson", email: "james@company.com", role: "user", avatar: "JW" },
  { id: "u4", name: "Maria Garcia", email: "maria@company.com", role: "user", avatar: "MG" },
  { id: "u5", name: "David Lee", email: "david@company.com", role: "user", avatar: "DL" },
];

export const projects: Project[] = [
  { id: "p1", name: "Platform Redesign", key: "PLT", description: "Complete platform UI/UX overhaul", status: "active" },
  { id: "p2", name: "API Gateway", key: "API", description: "Build centralized API gateway service", status: "active" },
  { id: "p3", name: "Mobile App", key: "MOB", description: "Native mobile application development", status: "active" },
  { id: "p4", name: "Data Pipeline", key: "DAT", description: "Real-time data processing pipeline", status: "active" },
];

export const tickets: Ticket[] = [
  {
    id: "t1", key: "PLT-101", title: "Design new navigation system", description: "Create a new sidebar navigation with collapsible groups and search.",
    status: "In Progress", projectId: "p1", assigneeIds: ["u2", "u3"], slaHours: 48, dueDate: "2026-03-05",
    slaStatus: "On-Time", createdAt: "2026-03-01", attachments: ["nav-wireframe.pdf"],
  },
  {
    id: "t2", key: "PLT-102", title: "Implement dark mode", description: "Add theme toggle and dark mode support across all components.",
    status: "Pending", projectId: "p1", assigneeIds: ["u2"], slaHours: 24, dueDate: "2026-03-04",
    slaStatus: "Approaching", createdAt: "2026-03-02", attachments: [],
  },
  {
    id: "t3", key: "API-201", title: "Rate limiting middleware", description: "Implement token bucket rate limiting for all API endpoints.",
    status: "Completed", projectId: "p2", assigneeIds: ["u3"], slaHours: 72, dueDate: "2026-03-06",
    slaStatus: "On-Time", createdAt: "2026-02-28", attachments: ["rate-limit-spec.md"],
  },
  {
    id: "t4", key: "API-202", title: "Authentication service", description: "Build JWT-based auth service with refresh token rotation.",
    status: "In Progress", projectId: "p2", assigneeIds: ["u3", "u4"], slaHours: 96, dueDate: "2026-03-08",
    slaStatus: "On-Time", createdAt: "2026-03-01", attachments: [],
  },
  {
    id: "t5", key: "MOB-301", title: "Push notification system", description: "Integrate Firebase Cloud Messaging for push notifications.",
    status: "Pending", projectId: "p3", assigneeIds: ["u4"], slaHours: 36, dueDate: "2026-03-03",
    slaStatus: "Breached", createdAt: "2026-03-01", attachments: ["fcm-guide.pdf"],
  },
  {
    id: "t6", key: "MOB-302", title: "Offline data sync", description: "Implement offline-first architecture with background sync.",
    status: "In Progress", projectId: "p3", assigneeIds: ["u4", "u5"], slaHours: 120, dueDate: "2026-03-10",
    slaStatus: "On-Time", createdAt: "2026-02-25", attachments: [],
  },
  {
    id: "t7", key: "DAT-401", title: "Kafka consumer setup", description: "Configure Kafka consumer groups for real-time event processing.",
    status: "Pending", projectId: "p4", assigneeIds: ["u5"], slaHours: 48, dueDate: "2026-03-04",
    slaStatus: "Approaching", createdAt: "2026-03-02", attachments: [],
  },
  {
    id: "t8", key: "DAT-402", title: "Data transformation layer", description: "Build ETL pipeline for transforming raw events into analytics-ready format.",
    status: "Completed", projectId: "p4", assigneeIds: ["u5", "u2"], slaHours: 72, dueDate: "2026-03-07",
    slaStatus: "On-Time", createdAt: "2026-02-27", attachments: ["etl-diagram.png"],
  },
  {
    id: "t9", key: "PLT-103", title: "Update button component styles", description: "Sub-task of PLT-101: Refresh all button variants.",
    status: "Pending", projectId: "p1", assigneeIds: ["u2"], parentTicketId: "t1", slaHours: 12, dueDate: "2026-03-04",
    slaStatus: "Approaching", createdAt: "2026-03-02", attachments: [],
  },
  {
    id: "t10", key: "PLT-104", title: "Sidebar icon set", description: "Sub-task of PLT-101: Choose and implement sidebar icon set.",
    status: "Completed", projectId: "p1", assigneeIds: ["u3"], parentTicketId: "t1", slaHours: 8, dueDate: "2026-03-03",
    slaStatus: "On-Time", createdAt: "2026-03-02", attachments: [],
  },
];

export function getProjectById(id: string) {
  return projects.find((p) => p.id === id);
}

export function getUserById(id: string) {
  return users.find((u) => u.id === id);
}

export function getSubTickets(ticketId: string) {
  return tickets.filter((t) => t.parentTicketId === ticketId);
}

export function getTicketsByProject(projectId: string) {
  return tickets.filter((t) => t.projectId === projectId);
}
