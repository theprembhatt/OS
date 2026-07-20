"use client";

import { create } from "zustand";
import { v4 as uuidv4 } from "uuid";
import type {
  WorkspaceId,
  Note,
  Database,
  DatabaseRow,
  DatabaseView,
  Property,
  PropertyValue,
  CalendarEvent,
  ViewType,
  TeamMember,
} from "./types";

interface AppState {
  activeWorkspace: WorkspaceId;
  activeView: ViewType;
  sidebarOpen: boolean;
  searchOpen: boolean;

  notes: Note[];
  databases: Database[];
  calendarEvents: CalendarEvent[];
  teamMembers: TeamMember[];

  setActiveWorkspace: (id: WorkspaceId) => void;
  setActiveView: (view: ViewType) => void;
  toggleSidebar: () => void;
  toggleSearch: () => void;

  createNote: (workspaceId: WorkspaceId, title?: string, parentId?: string | null) => Note;
  updateNote: (id: string, updates: Partial<Note>) => void;
  deleteNote: (id: string) => void;
  duplicateNote: (id: string) => Note | null;

  createDatabase: (workspaceId: WorkspaceId, title?: string) => Database;
  updateDatabase: (id: string, updates: Partial<Database>) => void;
  deleteDatabase: (id: string) => void;
  addDatabaseRow: (databaseId: string) => DatabaseRow;
  updateDatabaseRow: (databaseId: string, rowId: string, properties: Record<string, PropertyValue>) => void;
  deleteDatabaseRow: (databaseId: string, rowId: string) => void;
  addDatabaseProperty: (databaseId: string, property: Omit<Property, "id">) => void;
  updateDatabaseProperty: (databaseId: string, propertyId: string, updates: Partial<Property>) => void;
  deleteDatabaseProperty: (databaseId: string, propertyId: string) => void;
  addDatabaseView: (databaseId: string, view: Omit<DatabaseView, "id">) => void;
  updateDatabaseView: (databaseId: string, viewId: string, updates: Partial<DatabaseView>) => void;
  deleteDatabaseView: (databaseId: string, viewId: string) => void;

  createCalendarEvent: (event: Omit<CalendarEvent, "id">) => CalendarEvent;
  updateCalendarEvent: (id: string, updates: Partial<CalendarEvent>) => void;
  deleteCalendarEvent: (id: string) => void;

  getWorkspaceNotes: (workspaceId: WorkspaceId) => Note[];
  getWorkspaceDatabases: (workspaceId: WorkspaceId) => Database[];
  getWorkspaceEvents: (workspaceId: WorkspaceId) => CalendarEvent[];
  getWorkspaceTeam: (workspaceId: WorkspaceId) => TeamMember[];
}

const defaultProperties: Property[] = [
  { id: "prop-title", name: "Title", type: "text" },
  { id: "prop-status", name: "Status", type: "select", options: [
    { id: "opt-1", name: "Not Started", color: "#E8E5E0" },
    { id: "opt-2", name: "In Progress", color: "#FFE699" },
    { id: "opt-3", name: "Completed", color: "#A6DA95" },
  ]},
  { id: "prop-priority", name: "Priority", type: "select", options: [
    { id: "opt-4", name: "Low", color: "#A6DA95" },
    { id: "opt-5", name: "Medium", color: "#FFE699" },
    { id: "opt-6", name: "High", color: "#FF7369" },
  ]},
  { id: "prop-date", name: "Due Date", type: "date" },
  { id: "prop-tags", name: "Tags", type: "multi_select", options: [
    { id: "opt-7", name: "Design", color: "#C990DC" },
    { id: "opt-8", name: "Development", color: "#73D0FF" },
    { id: "opt-9", name: "Research", color: "#FFA665" },
  ]},
];

const defaultViews: DatabaseView[] = [
  { id: "view-table", name: "Table", type: "table", filters: [], sorts: [], groupBy: null },
  { id: "view-board", name: "Board", type: "board", filters: [], sorts: [], groupBy: "prop-status" },
  { id: "view-list", name: "List", type: "list", filters: [], sorts: [], groupBy: null },
];

const sampleNotes: Note[] = [
  {
    id: "note-1",
    workspaceId: "life",
    title: "Welcome to Life",
    content: "<h2>Welcome to your personal life management system</h2><p>Life helps you organize your thoughts, tasks, and goals. Start by creating notes, setting up databases, or planning your calendar.</p><p>Here are some things you can do:</p><ul><li>Create nested pages for better organization</li><li>Use tags to categorize your notes</li><li>Link notes together for easy reference</li><li>Use the calendar to schedule important events</li></ul>",
    parentId: null,
    icon: "sparkles",
    tags: ["welcome", "getting-started"],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    isPublished: false,
    isFavorite: true,
    isArchived: false,
  },
  {
    id: "note-2",
    workspaceId: "life",
    title: "Morning Routine",
    content: "<h2>Daily Morning Routine</h2><p>A consistent morning routine sets the tone for a productive day.</p><h3>6:00 AM - Wake Up</h3><p>No snooze button. Get up immediately.</p><h3>6:15 AM - Meditation</h3><p>10 minutes of mindful breathing.</p><h3>6:30 AM - Exercise</h3><p>30 minutes of movement.</p><h3>7:00 AM - Journal</h3><p>Write three things you're grateful for.</p>",
    parentId: null,
    icon: "sunrise",
    tags: ["routine", "productivity"],
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 86400000).toISOString(),
    isPublished: false,
    isFavorite: true,
    isArchived: false,
  },
  {
    id: "note-3",
    workspaceId: "work",
    title: "Project Roadmap Q3",
    content: "<h2>Q3 Project Roadmap</h2><p>Key initiatives and milestones for the third quarter.</p><h3>July</h3><ul><li>Launch redesigned dashboard</li><li>Complete API v2 migration</li><li>Hire 2 senior engineers</li></ul><h3>August</h3><ul><li>Beta release of mobile app</li><li>User research for Q4 planning</li></ul><h3>September</h3><ul><li>Production launch of mobile app</li><li>Q4 roadmap finalization</li></ul>",
    parentId: null,
    icon: "map",
    tags: ["planning", "roadmap"],
    createdAt: new Date(Date.now() - 172800000).toISOString(),
    updatedAt: new Date(Date.now() - 172800000).toISOString(),
    isPublished: false,
    isFavorite: false,
    isArchived: false,
  },
  {
    id: "note-4",
    workspaceId: "work",
    title: "Meeting Notes - Sprint Planning",
    content: "<h2>Sprint Planning - Week 28</h2><p><strong>Attendees:</strong> Sarah, Mike, Lisa, Tom</p><h3>Discussion Points</h3><ul><li>Review of previous sprint velocity</li><li>Priority adjustments based on customer feedback</li><li>Resource allocation for new features</li></ul><h3>Action Items</h3><ul><li>Tom: Finalize design specs by Wednesday</li><li>Lisa: Update API documentation</li><li>Mike: Code review for PR #234</li></ul>",
    parentId: null,
    icon: "users",
    tags: ["meeting", "sprint"],
    createdAt: new Date(Date.now() - 259200000).toISOString(),
    updatedAt: new Date(Date.now() - 259200000).toISOString(),
    isPublished: false,
    isFavorite: false,
    isArchived: false,
  },
];

const sampleRows: DatabaseRow[] = [
  {
    id: "row-1",
    properties: {
      "prop-title": "Redesign Dashboard",
      "prop-status": "In Progress",
      "prop-priority": "High",
      "prop-date": "2025-08-15",
      "prop-tags": ["Design"],
    },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "row-2",
    properties: {
      "prop-title": "API v2 Migration",
      "prop-status": "Completed",
      "prop-priority": "High",
      "prop-date": "2025-07-30",
      "prop-tags": ["Development"],
    },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "row-3",
    properties: {
      "prop-title": "User Research Sessions",
      "prop-status": "Not Started",
      "prop-priority": "Medium",
      "prop-date": "2025-08-20",
      "prop-tags": ["Research"],
    },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "row-4",
    properties: {
      "prop-title": "Mobile App Beta",
      "prop-status": "In Progress",
      "prop-priority": "High",
      "prop-date": "2025-09-01",
      "prop-tags": ["Development", "Design"],
    },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "row-5",
    properties: {
      "prop-title": "Documentation Update",
      "prop-status": "Not Started",
      "prop-priority": "Low",
      "prop-date": "2025-08-10",
      "prop-tags": ["Research"],
    },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

const sampleEvents: CalendarEvent[] = [
  {
    id: "evt-1",
    workspaceId: "life",
    title: "Morning Meditation",
    description: "Daily mindfulness practice",
    startDate: new Date(new Date().setHours(6, 15, 0, 0)).toISOString(),
    endDate: new Date(new Date().setHours(6, 30, 0, 0)).toISOString(),
    allDay: false,
    color: "sage",
  },
  {
    id: "evt-2",
    workspaceId: "work",
    title: "Sprint Planning",
    description: "Weekly sprint planning meeting",
    startDate: new Date(new Date().setHours(10, 0, 0, 0)).toISOString(),
    endDate: new Date(new Date().setHours(11, 0, 0, 0)).toISOString(),
    allDay: false,
    color: "peacock",
  },
  {
    id: "evt-3",
    workspaceId: "work",
    title: "Design Review",
    description: "Review dashboard redesign mockups",
    startDate: new Date(new Date().setHours(14, 0, 0, 0)).toISOString(),
    endDate: new Date(new Date().setHours(15, 0, 0, 0)).toISOString(),
    allDay: false,
    color: "lavender",
  },
  {
    id: "evt-4",
    workspaceId: "life",
    title: "Gym Session",
    description: "Strength training workout",
    startDate: new Date(new Date().setHours(17, 0, 0, 0)).toISOString(),
    endDate: new Date(new Date().setHours(18, 0, 0, 0)).toISOString(),
    allDay: false,
    color: "tomato",
  },
  {
    id: "evt-5",
    workspaceId: "work",
    title: "Team Standup",
    description: "Daily standup meeting",
    startDate: new Date(new Date(Date.now() + 86400000).setHours(9, 0, 0, 0)).toISOString(),
    endDate: new Date(new Date(Date.now() + 86400000).setHours(9, 15, 0, 0)).toISOString(),
    allDay: false,
    color: "tangerine",
  },
  {
    id: "evt-6",
    workspaceId: "life",
    title: "Dentist Appointment",
    description: "Regular checkup",
    startDate: new Date(Date.now() + 3 * 86400000).toISOString(),
    endDate: new Date(Date.now() + 3 * 86400000).toISOString(),
    allDay: true,
    color: "flamingo",
  },
];

const sampleTeam: TeamMember[] = [
  { id: "user-1", name: "You", email: "you@example.com", avatar: "", role: "owner", lastActive: new Date().toISOString() },
  { id: "user-2", name: "Sarah Chen", email: "sarah@example.com", avatar: "", role: "admin", lastActive: new Date(Date.now() - 3600000).toISOString(), workspaceId: "work" },
  { id: "user-3", name: "Mike Johnson", email: "mike@example.com", avatar: "", role: "editor", lastActive: new Date(Date.now() - 7200000).toISOString(), workspaceId: "work" },
  { id: "user-4", name: "Lisa Park", email: "lisa@example.com", avatar: "", role: "viewer", lastActive: new Date(Date.now() - 86400000).toISOString(), workspaceId: "work" },
];

export const useAppStore = create<AppState>((set, get) => ({
  activeWorkspace: "life",
  activeView: "notes",
  sidebarOpen: true,
  searchOpen: false,

  notes: sampleNotes,
  databases: [
    {
      id: "db-1",
      workspaceId: "work",
      title: "Project Tracker",
      icon: "kanban",
      properties: defaultProperties,
      rows: sampleRows,
      views: defaultViews,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ],
  calendarEvents: sampleEvents,
  teamMembers: sampleTeam,

  setActiveWorkspace: (id) => set({ activeWorkspace: id }),
  setActiveView: (view) => set({ activeView: view }),
  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
  toggleSearch: () => set((s) => ({ searchOpen: !s.searchOpen })),

  createNote: (workspaceId, title = "Untitled", parentId = null) => {
    const note: Note = {
      id: uuidv4(),
      workspaceId,
      title,
      content: "",
      parentId,
      icon: "file-text",
      tags: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isPublished: false,
      isFavorite: false,
      isArchived: false,
    };
    set((s) => ({ notes: [...s.notes, note] }));
    return note;
  },

  updateNote: (id, updates) =>
    set((s) => ({
      notes: s.notes.map((n) =>
        n.id === id ? { ...n, ...updates, updatedAt: new Date().toISOString() } : n
      ),
    })),

  deleteNote: (id) =>
    set((s) => ({ notes: s.notes.filter((n) => n.id !== id) })),

  duplicateNote: (id) => {
    const note = get().notes.find((n) => n.id === id);
    if (!note) return null;
    const dup: Note = {
      ...note,
      id: uuidv4(),
      title: note.title + " (Copy)",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    set((s) => ({ notes: [...s.notes, dup] }));
    return dup;
  },

  createDatabase: (workspaceId, title = "Untitled Database") => {
    const db: Database = {
      id: uuidv4(),
      workspaceId,
      title,
      icon: "database",
      properties: [...defaultProperties],
      rows: [],
      views: [...defaultViews],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    set((s) => ({ databases: [...s.databases, db] }));
    return db;
  },

  updateDatabase: (id, updates) =>
    set((s) => ({
      databases: s.databases.map((d) =>
        d.id === id ? { ...d, ...updates, updatedAt: new Date().toISOString() } : d
      ),
    })),

  deleteDatabase: (id) =>
    set((s) => ({ databases: s.databases.filter((d) => d.id !== id) })),

  addDatabaseRow: (databaseId) => {
    const db = get().databases.find((d) => d.id === databaseId);
    if (!db) return {} as DatabaseRow;
    const properties: Record<string, PropertyValue> = {};
    db.properties.forEach((p) => {
      if (p.type === "checkbox") properties[p.id] = false;
      else if (p.type === "multi_select") properties[p.id] = [];
      else if (p.type === "number") properties[p.id] = 0;
      else properties[p.id] = "";
    });
    const row: DatabaseRow = {
      id: uuidv4(),
      properties,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    set((s) => ({
      databases: s.databases.map((d) =>
        d.id === databaseId
          ? { ...d, rows: [...d.rows, row], updatedAt: new Date().toISOString() }
          : d
      ),
    }));
    return row;
  },

  updateDatabaseRow: (databaseId, rowId, properties) =>
    set((s) => ({
      databases: s.databases.map((d) =>
        d.id === databaseId
          ? {
              ...d,
              rows: d.rows.map((r) =>
                r.id === rowId
                  ? { ...r, properties: { ...r.properties, ...properties }, updatedAt: new Date().toISOString() }
                  : r
              ),
              updatedAt: new Date().toISOString(),
            }
          : d
      ),
    })),

  deleteDatabaseRow: (databaseId, rowId) =>
    set((s) => ({
      databases: s.databases.map((d) =>
        d.id === databaseId
          ? { ...d, rows: d.rows.filter((r) => r.id !== rowId), updatedAt: new Date().toISOString() }
          : d
      ),
    })),

  addDatabaseProperty: (databaseId, property) => {
    const newProp: Property = { ...property, id: uuidv4() };
    set((s) => ({
      databases: s.databases.map((d) =>
        d.id === databaseId
          ? { ...d, properties: [...d.properties, newProp], updatedAt: new Date().toISOString() }
          : d
      ),
    }));
  },

  updateDatabaseProperty: (databaseId, propertyId, updates) =>
    set((s) => ({
      databases: s.databases.map((d) =>
        d.id === databaseId
          ? {
              ...d,
              properties: d.properties.map((p) =>
                p.id === propertyId ? { ...p, ...updates } : p
              ),
              updatedAt: new Date().toISOString(),
            }
          : d
      ),
    })),

  deleteDatabaseProperty: (databaseId, propertyId) =>
    set((s) => ({
      databases: s.databases.map((d) =>
        d.id === databaseId
          ? {
              ...d,
              properties: d.properties.filter((p) => p.id !== propertyId),
              updatedAt: new Date().toISOString(),
            }
          : d
      ),
    })),

  addDatabaseView: (databaseId, view) => {
    const newView: DatabaseView = { ...view, id: uuidv4() };
    set((s) => ({
      databases: s.databases.map((d) =>
        d.id === databaseId
          ? { ...d, views: [...d.views, newView], updatedAt: new Date().toISOString() }
          : d
      ),
    }));
  },

  updateDatabaseView: (databaseId, viewId, updates) =>
    set((s) => ({
      databases: s.databases.map((d) =>
        d.id === databaseId
          ? {
              ...d,
              views: d.views.map((v) =>
                v.id === viewId ? { ...v, ...updates } : v
              ),
              updatedAt: new Date().toISOString(),
            }
          : d
      ),
    })),

  deleteDatabaseView: (databaseId, viewId) =>
    set((s) => ({
      databases: s.databases.map((d) =>
        d.id === databaseId
          ? { ...d, views: d.views.filter((v) => v.id !== viewId), updatedAt: new Date().toISOString() }
          : d
      ),
    })),

  createCalendarEvent: (event) => {
    const newEvent: CalendarEvent = { ...event, id: uuidv4() };
    set((s) => ({ calendarEvents: [...s.calendarEvents, newEvent] }));
    return newEvent;
  },

  updateCalendarEvent: (id, updates) =>
    set((s) => ({
      calendarEvents: s.calendarEvents.map((e) =>
        e.id === id ? { ...e, ...updates } : e
      ),
    })),

  deleteCalendarEvent: (id) =>
    set((s) => ({ calendarEvents: s.calendarEvents.filter((e) => e.id !== id) })),

  getWorkspaceNotes: (workspaceId) =>
    get().notes.filter((n) => n.workspaceId === workspaceId && !n.isArchived),

  getWorkspaceDatabases: (workspaceId) =>
    get().databases.filter((d) => d.workspaceId === workspaceId),

  getWorkspaceEvents: (workspaceId) =>
    get().calendarEvents.filter((e) => e.workspaceId === workspaceId),

  getWorkspaceTeam: (workspaceId) =>
    get().teamMembers.filter((m) => m.workspaceId === workspaceId),
}));
