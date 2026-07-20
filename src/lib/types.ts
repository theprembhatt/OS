export type WorkspaceId = "life" | "work";

export interface Workspace {
  id: WorkspaceId;
  name: string;
  icon: string;
  description: string;
  color: string;
}

export type PageType = "note" | "database" | "calendar";

export interface Note {
  id: string;
  workspaceId: WorkspaceId;
  title: string;
  content: string;
  parentId: string | null;
  icon: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
  isPublished: boolean;
  isFavorite: boolean;
  isArchived: boolean;
}

export type PropertyType =
  | "text"
  | "number"
  | "date"
  | "select"
  | "multi_select"
  | "checkbox"
  | "url"
  | "email"
  | "relation";

export interface Property {
  id: string;
  name: string;
  type: PropertyType;
  options?: SelectOption[];
  relatedDatabaseId?: string;
}

export interface SelectOption {
  id: string;
  name: string;
  color: string;
}

export type DatabaseViewType = "table" | "board" | "list" | "calendar";

export interface DatabaseView {
  id: string;
  name: string;
  type: DatabaseViewType;
  filters: Filter[];
  sorts: Sort[];
  groupBy: string | null;
}

export interface Filter {
  id: string;
  propertyId: string;
  operator: "contains" | "equals" | "not_equals" | "greater" | "less" | "is_empty" | "is_not_empty";
  value: string;
}

export interface Sort {
  propertyId: string;
  direction: "asc" | "desc";
}

export interface Database {
  id: string;
  workspaceId: WorkspaceId;
  title: string;
  icon: string;
  properties: Property[];
  rows: DatabaseRow[];
  views: DatabaseView[];
  createdAt: string;
  updatedAt: string;
}

export interface DatabaseRow {
  id: string;
  properties: Record<string, PropertyValue>;
  createdAt: string;
  updatedAt: string;
}

export type PropertyValue = string | number | boolean | string[] | null;

export interface CalendarEvent {
  id: string;
  workspaceId: WorkspaceId;
  title: string;
  description: string;
  startDate: string;
  endDate: string;
  allDay: boolean;
  color: string;
  noteId?: string;
  databaseId?: string;
  databaseRowId?: string;
}

export type EventColor =
  | "default"
  | "tomato"
  | "flamingo"
  | "tangerine"
  | "banana"
  | "sage"
  | "mint"
  | "peacock"
  | "blueberry"
  | "lavender"
  | "rose";

export const EVENT_COLORS: Record<EventColor, string> = {
  default: "#37352F",
  tomato: "#FF7369",
  flamingo: "#FF929D",
  tangerine: "#FFA665",
  banana: "#FFDE7C",
  sage: "#A6DA95",
  mint: "#73D0FF",
  peacock: "#5BBAD1",
  blueberry: "#8BD5CA",
  lavender: "#C990DC",
  rose: "#F6ABB7",
};

export type ViewType = "notes" | "database" | "calendar";

export interface SidebarItem {
  id: string;
  type: ViewType;
  icon: string;
  title: string;
}

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  avatar: string;
  role: "owner" | "admin" | "editor" | "viewer";
  lastActive: string;
  /** Which workspace this member collaborates in. Omitted for the owner, who spans both. */
  workspaceId?: WorkspaceId;
}

export interface Comment {
  id: string;
  userId: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface VersionHistory {
  id: string;
  noteId: string;
  content: string;
  title: string;
  createdAt: string;
  createdBy: string;
}

export const WORKSPACES: Workspace[] = [
  {
    id: "life",
    name: "LifeOS",
    icon: "leaf",
    description: "A personal space for journaling, habits, goals and travel planning.",
    color: "#C1633A",
  },
  {
    id: "work",
    name: "WorkOS",
    icon: "briefcase",
    description: "Shared space for projects, tasks, meeting notes and OKRs.",
    color: "#4C5C79",
  },
];
