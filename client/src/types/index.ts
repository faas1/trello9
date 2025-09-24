// Import and re-export all types from shared schema for easy importing
import type {
  User,
  UpsertUser,
  Workspace,
  InsertWorkspace,
  Page,
  InsertPage,
  Block,
  InsertBlock,
  Database,
  DatabaseEntry,
  Board,
  InsertBoard,
  BoardList,
  InsertBoardList,
  BoardCard,
  InsertBoardCard,
  Comment,
  InsertComment,
  Attachment,
  Activity,
  WorkspaceMember,
} from "@shared/schema";

export type {
  User,
  UpsertUser,
  Workspace,
  InsertWorkspace,
  Page,
  InsertPage,
  Block,
  InsertBlock,
  Database,
  DatabaseEntry,
  Board,
  InsertBoard,
  BoardList,
  InsertBoardList,
  BoardCard,
  InsertBoardCard,
  Comment,
  InsertComment,
  Attachment,
  Activity,
  WorkspaceMember,
};

// Additional frontend-specific types
export interface BlockEditorProps {
  page: Page;
  blocks: Block[];
  isEditing: boolean;
  onUpdatePage: (data: { title?: string; icon?: string; cover?: string }) => void;
  onCreateBlock: (block: {
    type: string;
    content: any;
    position: number;
    parentBlockId?: string;
  }) => void;
  onUpdateBlock: (id: string, data: { type?: string; content?: any; position?: number }) => void;
  onDeleteBlock: (id: string) => void;
  onToggleEdit: () => void;
}

export interface KanbanBoardProps {
  board: Board;
  lists: BoardList[];
  cards: BoardCard[];
  onCreateList: (title: string) => void;
  onCreateCard: (listId: string, title: string, description?: string) => void;
  onMoveCard: (cardId: string, newListId: string, newPosition: number) => void;
  onUpdateCard: (id: string, data: any) => void;
}

export interface DatabaseViewProps {
  page: Page;
  database?: Database;
  entries?: DatabaseEntry[];
  onCreateEntry?: (data: any) => void;
  onUpdateEntry?: (id: string, data: any) => void;
  onDeleteEntry?: (id: string) => void;
}

export interface SidebarProps {
  isCollapsed?: boolean;
  onToggle?: () => void;
}

export interface TopBarProps {
  onToggleSidebar?: () => void;
  currentView?: string;
  onViewChange?: (view: string) => void;
  showViewSwitcher?: boolean;
}

// WebSocket message types
export interface WebSocketMessage {
  type: string;
  payload: any;
  userId?: string;
  timestamp: number;
}

export interface BlockCollaborationMessage extends WebSocketMessage {
  type: 'block_changed' | 'block_created' | 'block_deleted' | 'user_cursor';
  payload: {
    pageId: string;
    blockId: string;
    content?: any;
    block?: Block;
    position?: number;
  };
}

export interface KanbanCollaborationMessage extends WebSocketMessage {
  type: 'card_moved' | 'card_updated' | 'card_created' | 'list_created';
  payload: {
    boardId: string;
    cardId?: string;
    listId?: string;
    newListId?: string;
    newPosition?: number;
    updates?: any;
    card?: BoardCard;
    list?: BoardList;
  };
}

// View types
export type ViewType = 'table' | 'kanban' | 'calendar' | 'gallery';

// Block types
export type BlockType = 
  | 'text' 
  | 'heading' 
  | 'bulleted_list' 
  | 'numbered_list' 
  | 'todo' 
  | 'toggle' 
  | 'quote' 
  | 'callout' 
  | 'code' 
  | 'divider' 
  | 'database'
  | 'image' 
  | 'video' 
  | 'file' 
  | 'bookmark' 
  | 'equation';

// Block content types for each block type
export interface TextBlockContent {
  text: string;
  style?: 'normal' | 'bold' | 'italic' | 'underline' | 'strikethrough';
}

export interface HeadingBlockContent {
  text: string;
  level: number; // Allow any number, validate in component
}

export interface ListBlockContent {
  text: string;
  items: string[];
  style?: 'bulleted' | 'numbered';
}

export interface TodoBlockContent {
  items: Array<{
    text: string;
    checked: boolean;
  }>;
}

export interface CalloutBlockContent {
  text: string;
  emoji: string;
  background: string;
}

export interface CodeBlockContent {
  text: string;
  language: string;
}

export interface DatabaseBlockContent {
  view: string; // Allow any string, validate in component
  properties: Record<string, any>;
  databaseId?: string;
}

// Union type for all block contents
export type BlockContent = 
  | TextBlockContent 
  | HeadingBlockContent 
  | ListBlockContent 
  | TodoBlockContent 
  | CalloutBlockContent 
  | CodeBlockContent 
  | DatabaseBlockContent
  | Record<string, any>; // fallback for other types

// Enhanced Block type with typed content
export interface TypedBlock extends Omit<Block, 'content'> {
  content: BlockContent;
}

// Database property types
export interface DatabaseProperty {
  type: 'title' | 'text' | 'number' | 'select' | 'multi_select' | 'date' | 'person' | 'file' | 'checkbox' | 'url' | 'email' | 'phone' | 'formula' | 'relation' | 'rollup';
  name: string;
  options?: string[];
  config?: any;
}

// Label and tag types
export interface Label {
  id: string;
  name: string;
  color: 'red' | 'green' | 'blue' | 'yellow' | 'purple' | 'orange';
}

// Activity types
export type ActivityType = 
  | 'page_created'
  | 'page_updated' 
  | 'page_deleted'
  | 'board_created'
  | 'board_updated'
  | 'board_deleted'
  | 'card_created'
  | 'card_updated'
  | 'card_moved'
  | 'card_deleted'
  | 'workspace_created'
  | 'workspace_updated'
  | 'member_added'
  | 'member_removed';

// Permission types
export type Permission = 'owner' | 'admin' | 'member' | 'viewer';

// Search result types
export interface SearchResults {
  pages?: Page[];
  cards?: BoardCard[];
  databases?: Database[];
}

// Filter types
export interface Filter {
  property: string;
  operator: 'equals' | 'contains' | 'starts_with' | 'ends_with' | 'greater_than' | 'less_than' | 'is_empty' | 'is_not_empty';
  value: any;
}

export interface Sort {
  property: string;
  direction: 'asc' | 'desc';
}

// Form types
export interface CreateWorkspaceForm {
  name: string;
  description?: string;
}

export interface CreatePageForm {
  title: string;
  workspaceId: string;
  parentId?: string;
  icon?: string;
  cover?: string;
}

export interface CreateBoardForm {
  title: string;
  description?: string;
  workspaceId: string;
  background?: string;
}

export interface CreateCardForm {
  title: string;
  description?: string;
  listId: string;
  position: number;
  dueDate?: Date;
  labels?: Label[];
  assignedTo?: string[];
}

// Error types
export interface ApiError {
  message: string;
  status?: number;
  code?: string;
}

// Upload types
export interface UploadedFile {
  id: string;
  filename: string;
  originalName: string;
  mimetype: string;
  size: number;
  url: string;
}

// Theme types
export type Theme = 'light' | 'dark' | 'system';

// Navigation types
export interface NavItem {
  id: string;
  title: string;
  type: 'page' | 'board' | 'database';
  icon?: string;
  href: string;
  isFavorited?: boolean;
  lastAccessed?: Date;
}

// Breadcrumb types
export interface Breadcrumb {
  name: string;
  href: string;
}

// Stats types
export interface DashboardStats {
  activeTasks: number;
  completedTasks: number;
  teamMembers: number;
  dueToday: number;
}
