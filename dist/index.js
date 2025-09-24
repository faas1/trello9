var __defProp = Object.defineProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// server/index.ts
import express3 from "express";

// server/routes.ts
import express from "express";
import { createServer } from "http";
import { WebSocketServer, WebSocket } from "ws";

// shared/schema.ts
var schema_exports = {};
__export(schema_exports, {
  activities: () => activities,
  attachments: () => attachments,
  blockTypeEnum: () => blockTypeEnum,
  blocks: () => blocks,
  blocksRelations: () => blocksRelations,
  boardCards: () => boardCards,
  boardCardsRelations: () => boardCardsRelations,
  boardInvites: () => boardInvites,
  boardInvitesRelations: () => boardInvitesRelations,
  boardLists: () => boardLists,
  boardListsRelations: () => boardListsRelations,
  boardMemberRoleEnum: () => boardMemberRoleEnum,
  boardMembers: () => boardMembers,
  boardMembersRelations: () => boardMembersRelations,
  boardSharedLinks: () => boardSharedLinks,
  boardSharedLinksRelations: () => boardSharedLinksRelations,
  boardStatusEnum: () => boardStatusEnum,
  boardVisibilityEnum: () => boardVisibilityEnum,
  boards: () => boards,
  boardsRelations: () => boardsRelations,
  comments: () => comments,
  databaseEntries: () => databaseEntries,
  databases: () => databases,
  databasesRelations: () => databasesRelations,
  insertBlockSchema: () => insertBlockSchema,
  insertBoardCardSchema: () => insertBoardCardSchema,
  insertBoardInviteSchema: () => insertBoardInviteSchema,
  insertBoardListSchema: () => insertBoardListSchema,
  insertBoardMemberSchema: () => insertBoardMemberSchema,
  insertBoardSchema: () => insertBoardSchema,
  insertBoardSharedLinkSchema: () => insertBoardSharedLinkSchema,
  insertCommentSchema: () => insertCommentSchema,
  insertPageSchema: () => insertPageSchema,
  insertUserSchema: () => insertUserSchema,
  insertWorkspaceSchema: () => insertWorkspaceSchema,
  pageStatusEnum: () => pageStatusEnum,
  pages: () => pages,
  pagesRelations: () => pagesRelations,
  sessions: () => sessions,
  users: () => users,
  usersRelations: () => usersRelations,
  workspaceMembers: () => workspaceMembers,
  workspaceMembersRelations: () => workspaceMembersRelations,
  workspaces: () => workspaces,
  workspacesRelations: () => workspacesRelations
});
import { sql } from "drizzle-orm";
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  boolean,
  uuid,
  integer,
  pgEnum
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
var sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull()
  },
  (table) => [index("IDX_session_expire").on(table.expire)]
);
var users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});
var workspaces = pgTable("workspaces", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  ownerId: varchar("owner_id").notNull().references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});
var workspaceMembers = pgTable("workspace_members", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  workspaceId: uuid("workspace_id").notNull().references(() => workspaces.id),
  userId: varchar("user_id").notNull().references(() => users.id),
  role: varchar("role", { length: 50 }).notNull().default("member"),
  // owner, admin, member, viewer
  createdAt: timestamp("created_at").defaultNow()
});
var blockTypeEnum = pgEnum("block_type", [
  "text",
  "heading",
  "bulleted_list",
  "numbered_list",
  "todo",
  "toggle",
  "quote",
  "callout",
  "code",
  "divider",
  "database",
  "image",
  "video",
  "file",
  "bookmark",
  "equation"
]);
var pageStatusEnum = pgEnum("page_status", ["active", "archived", "deleted"]);
var pages = pgTable("pages", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  title: varchar("title", { length: 500 }).notNull(),
  workspaceId: uuid("workspace_id").notNull().references(() => workspaces.id),
  parentId: uuid("parent_id"),
  createdBy: varchar("created_by").notNull().references(() => users.id),
  status: pageStatusEnum("status").notNull().default("active"),
  isFavorited: boolean("is_favorited").default(false),
  icon: varchar("icon", { length: 100 }),
  cover: text("cover"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});
var blocks = pgTable("blocks", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  pageId: uuid("page_id").notNull().references(() => pages.id),
  type: blockTypeEnum("type").notNull(),
  content: jsonb("content").notNull().default({}),
  position: integer("position").notNull(),
  parentBlockId: uuid("parent_block_id"),
  createdBy: varchar("created_by").notNull().references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});
var databases = pgTable("databases", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  pageId: uuid("page_id").notNull().references(() => pages.id),
  properties: jsonb("properties").notNull().default({}),
  // Schema definition
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});
var databaseEntries = pgTable("database_entries", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  databaseId: uuid("database_id").notNull().references(() => databases.id),
  properties: jsonb("properties").notNull().default({}),
  // Data values
  createdBy: varchar("created_by").notNull().references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});
var boardStatusEnum = pgEnum("board_status", ["active", "archived", "deleted"]);
var boardVisibilityEnum = pgEnum("board_visibility", ["private", "workspace", "organization", "public"]);
var boardMemberRoleEnum = pgEnum("board_member_role", ["admin", "normal", "observer"]);
var boards = pgTable("boards", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  workspaceId: uuid("workspace_id").notNull().references(() => workspaces.id),
  createdBy: varchar("created_by").notNull().references(() => users.id),
  status: boardStatusEnum("status").notNull().default("active"),
  visibility: boardVisibilityEnum("visibility").notNull().default("private"),
  background: varchar("background", { length: 255 }),
  isFavorited: boolean("is_favorited").default(false),
  allowComments: boolean("allow_comments").default(true),
  enableCardCover: boolean("enable_card_cover").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});
var boardLists = pgTable("board_lists", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  boardId: uuid("board_id").notNull().references(() => boards.id),
  title: varchar("title", { length: 255 }).notNull(),
  position: integer("position").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});
var boardCards = pgTable("board_cards", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  listId: uuid("list_id").notNull().references(() => boardLists.id),
  title: varchar("title", { length: 500 }).notNull(),
  description: text("description"),
  position: integer("position").notNull(),
  dueDate: timestamp("due_date"),
  labels: jsonb("labels").default([]),
  assignedTo: jsonb("assigned_to").default([]),
  // Array of user IDs
  cover: jsonb("cover"),
  // Card cover image/color
  isCompleted: boolean("is_completed").default(false),
  createdBy: varchar("created_by").notNull().references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});
var boardMembers = pgTable("board_members", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  boardId: uuid("board_id").notNull().references(() => boards.id, { onDelete: "cascade" }),
  userId: varchar("user_id").notNull().references(() => users.id),
  role: boardMemberRoleEnum("role").notNull().default("normal"),
  addedBy: varchar("added_by").notNull().references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});
var boardInvites = pgTable("board_invites", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  boardId: uuid("board_id").notNull().references(() => boards.id, { onDelete: "cascade" }),
  email: varchar("email", { length: 255 }).notNull(),
  role: boardMemberRoleEnum("role").notNull().default("normal"),
  invitedBy: varchar("invited_by").notNull().references(() => users.id),
  token: varchar("token", { length: 255 }).notNull().unique(),
  expiresAt: timestamp("expires_at").notNull(),
  acceptedAt: timestamp("accepted_at"),
  createdAt: timestamp("created_at").defaultNow()
});
var boardSharedLinks = pgTable("board_shared_links", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  boardId: uuid("board_id").notNull().references(() => boards.id, { onDelete: "cascade" }),
  token: varchar("token", { length: 255 }).notNull().unique(),
  role: boardMemberRoleEnum("role").notNull().default("observer"),
  createdBy: varchar("created_by").notNull().references(() => users.id),
  expiresAt: timestamp("expires_at"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow()
});
var comments = pgTable("comments", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  content: text("content").notNull(),
  pageId: uuid("page_id").references(() => pages.id),
  blockId: uuid("block_id").references(() => blocks.id),
  cardId: uuid("card_id").references(() => boardCards.id),
  authorId: varchar("author_id").notNull().references(() => users.id),
  parentId: uuid("parent_id"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});
var attachments = pgTable("attachments", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  filename: varchar("filename", { length: 255 }).notNull(),
  originalName: varchar("original_name", { length: 255 }).notNull(),
  mimetype: varchar("mimetype", { length: 100 }).notNull(),
  size: integer("size").notNull(),
  url: text("url").notNull(),
  pageId: uuid("page_id").references(() => pages.id),
  blockId: uuid("block_id").references(() => blocks.id),
  cardId: uuid("card_id").references(() => boardCards.id),
  uploadedBy: varchar("uploaded_by").notNull().references(() => users.id),
  createdAt: timestamp("created_at").defaultNow()
});
var activities = pgTable("activities", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  type: varchar("type", { length: 100 }).notNull(),
  // created, updated, deleted, moved, etc.
  description: text("description").notNull(),
  userId: varchar("user_id").notNull().references(() => users.id),
  workspaceId: uuid("workspace_id").notNull().references(() => workspaces.id),
  entityType: varchar("entity_type", { length: 50 }),
  // page, block, card, etc.
  entityId: uuid("entity_id"),
  metadata: jsonb("metadata").default({}),
  createdAt: timestamp("created_at").defaultNow()
});
var usersRelations = relations(users, ({ many }) => ({
  workspaces: many(workspaces),
  workspaceMembers: many(workspaceMembers),
  pages: many(pages),
  blocks: many(blocks),
  comments: many(comments),
  activities: many(activities)
}));
var workspacesRelations = relations(workspaces, ({ one, many }) => ({
  owner: one(users, {
    fields: [workspaces.ownerId],
    references: [users.id]
  }),
  members: many(workspaceMembers),
  pages: many(pages),
  boards: many(boards),
  activities: many(activities)
}));
var workspaceMembersRelations = relations(workspaceMembers, ({ one }) => ({
  workspace: one(workspaces, {
    fields: [workspaceMembers.workspaceId],
    references: [workspaces.id]
  }),
  user: one(users, {
    fields: [workspaceMembers.userId],
    references: [users.id]
  })
}));
var pagesRelations = relations(pages, ({ one, many }) => ({
  workspace: one(workspaces, {
    fields: [pages.workspaceId],
    references: [workspaces.id]
  }),
  creator: one(users, {
    fields: [pages.createdBy],
    references: [users.id]
  }),
  parent: one(pages, {
    fields: [pages.parentId],
    references: [pages.id]
  }),
  children: many(pages),
  blocks: many(blocks),
  comments: many(comments),
  database: one(databases)
}));
var blocksRelations = relations(blocks, ({ one, many }) => ({
  page: one(pages, {
    fields: [blocks.pageId],
    references: [pages.id]
  }),
  creator: one(users, {
    fields: [blocks.createdBy],
    references: [users.id]
  }),
  parent: one(blocks, {
    fields: [blocks.parentBlockId],
    references: [blocks.id]
  }),
  children: many(blocks),
  comments: many(comments),
  attachments: many(attachments)
}));
var databasesRelations = relations(databases, ({ one, many }) => ({
  page: one(pages, {
    fields: [databases.pageId],
    references: [pages.id]
  }),
  entries: many(databaseEntries)
}));
var boardsRelations = relations(boards, ({ one, many }) => ({
  workspace: one(workspaces, {
    fields: [boards.workspaceId],
    references: [workspaces.id]
  }),
  creator: one(users, {
    fields: [boards.createdBy],
    references: [users.id]
  }),
  lists: many(boardLists),
  members: many(boardMembers),
  invites: many(boardInvites),
  sharedLinks: many(boardSharedLinks)
}));
var boardMembersRelations = relations(boardMembers, ({ one }) => ({
  board: one(boards, {
    fields: [boardMembers.boardId],
    references: [boards.id]
  }),
  user: one(users, {
    fields: [boardMembers.userId],
    references: [users.id]
  }),
  addedByUser: one(users, {
    fields: [boardMembers.addedBy],
    references: [users.id]
  })
}));
var boardInvitesRelations = relations(boardInvites, ({ one }) => ({
  board: one(boards, {
    fields: [boardInvites.boardId],
    references: [boards.id]
  }),
  invitedByUser: one(users, {
    fields: [boardInvites.invitedBy],
    references: [users.id]
  })
}));
var boardSharedLinksRelations = relations(boardSharedLinks, ({ one }) => ({
  board: one(boards, {
    fields: [boardSharedLinks.boardId],
    references: [boards.id]
  }),
  createdByUser: one(users, {
    fields: [boardSharedLinks.createdBy],
    references: [users.id]
  })
}));
var boardListsRelations = relations(boardLists, ({ one, many }) => ({
  board: one(boards, {
    fields: [boardLists.boardId],
    references: [boards.id]
  }),
  cards: many(boardCards)
}));
var boardCardsRelations = relations(boardCards, ({ one, many }) => ({
  list: one(boardLists, {
    fields: [boardCards.listId],
    references: [boardLists.id]
  }),
  creator: one(users, {
    fields: [boardCards.createdBy],
    references: [users.id]
  }),
  comments: many(comments),
  attachments: many(attachments)
}));
var insertUserSchema = createInsertSchema(users).pick({
  id: true,
  email: true,
  firstName: true,
  lastName: true,
  profileImageUrl: true
});
var insertWorkspaceSchema = createInsertSchema(workspaces).pick({
  name: true,
  description: true
});
var insertPageSchema = createInsertSchema(pages).pick({
  title: true,
  parentId: true,
  icon: true,
  cover: true
});
var insertBlockSchema = createInsertSchema(blocks).pick({
  type: true,
  content: true,
  position: true,
  parentBlockId: true
});
var insertBoardSchema = createInsertSchema(boards).pick({
  title: true,
  description: true,
  background: true,
  visibility: true,
  allowComments: true,
  enableCardCover: true
});
var insertBoardMemberSchema = createInsertSchema(boardMembers).pick({
  boardId: true,
  userId: true,
  role: true
});
var insertBoardInviteSchema = createInsertSchema(boardInvites).pick({
  boardId: true,
  email: true,
  role: true
});
var insertBoardSharedLinkSchema = createInsertSchema(boardSharedLinks).pick({
  boardId: true,
  role: true,
  expiresAt: true
});
var insertBoardListSchema = createInsertSchema(boardLists).pick({
  title: true,
  position: true
});
var insertBoardCardSchema = createInsertSchema(boardCards).pick({
  title: true,
  description: true,
  position: true,
  dueDate: true,
  labels: true,
  assignedTo: true,
  cover: true,
  isCompleted: true
});
var insertCommentSchema = createInsertSchema(comments).pick({
  content: true,
  pageId: true,
  blockId: true,
  cardId: true,
  parentId: true
});

// server/db.ts
import { Pool, neonConfig } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-serverless";
import ws from "ws";
neonConfig.webSocketConstructor = ws;
if (process.env.NODE_ENV === "development") {
  process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0";
}
if (!process.env.DATABASE_URL) {
  throw new Error(
    "DATABASE_URL must be set. Did you forget to provision a database?"
  );
}
var pool = new Pool({ connectionString: process.env.DATABASE_URL });
var db = drizzle({ client: pool, schema: schema_exports });

// server/storage.ts
import { eq, desc, and, or, isNull, ilike, sql as sql2 } from "drizzle-orm";
import crypto from "crypto";
var DatabaseStorage = class {
  // User operations
  async getUser(id) {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }
  async upsertUser(userData) {
    const [user] = await db.insert(users).values(userData).onConflictDoUpdate({
      target: users.id,
      set: {
        ...userData,
        updatedAt: /* @__PURE__ */ new Date()
      }
    }).returning();
    return user;
  }
  // Workspace operations
  async createWorkspace(workspace) {
    const [newWorkspace] = await db.insert(workspaces).values(workspace).returning();
    await db.insert(workspaceMembers).values({
      workspaceId: newWorkspace.id,
      userId: workspace.ownerId,
      role: "owner"
    });
    return newWorkspace;
  }
  async getWorkspacesByUser(userId) {
    const userWorkspaces = await db.select({ workspace: workspaces }).from(workspaceMembers).innerJoin(workspaces, eq(workspaceMembers.workspaceId, workspaces.id)).where(eq(workspaceMembers.userId, userId));
    return userWorkspaces.map((w) => w.workspace);
  }
  async getWorkspace(id) {
    const [workspace] = await db.select().from(workspaces).where(eq(workspaces.id, id));
    return workspace;
  }
  async updateWorkspace(id, data) {
    const [workspace] = await db.update(workspaces).set({ ...data, updatedAt: /* @__PURE__ */ new Date() }).where(eq(workspaces.id, id)).returning();
    return workspace;
  }
  async deleteWorkspace(id) {
    await db.delete(workspaces).where(eq(workspaces.id, id));
  }
  // Workspace member operations
  async addWorkspaceMember(workspaceId, userId, role = "member") {
    const [member] = await db.insert(workspaceMembers).values({
      workspaceId,
      userId,
      role
    }).returning();
    return member;
  }
  async getWorkspaceMembers(workspaceId) {
    const members = await db.select().from(workspaceMembers).innerJoin(users, eq(workspaceMembers.userId, users.id)).where(eq(workspaceMembers.workspaceId, workspaceId));
    return members.map((m) => ({
      ...m.workspace_members,
      user: m.users
    }));
  }
  async removeWorkspaceMember(workspaceId, userId) {
    await db.delete(workspaceMembers).where(
      and(
        eq(workspaceMembers.workspaceId, workspaceId),
        eq(workspaceMembers.userId, userId)
      )
    );
  }
  // Page operations
  async createPage(page) {
    const [newPage] = await db.insert(pages).values(page).returning();
    return newPage;
  }
  async getPagesByWorkspace(workspaceId) {
    return await db.select().from(pages).where(and(eq(pages.workspaceId, workspaceId), eq(pages.status, "active"))).orderBy(desc(pages.updatedAt));
  }
  async getPage(id) {
    const [page] = await db.select().from(pages).where(eq(pages.id, id));
    return page;
  }
  async updatePage(id, data) {
    const [page] = await db.update(pages).set({ ...data, updatedAt: /* @__PURE__ */ new Date() }).where(eq(pages.id, id)).returning();
    return page;
  }
  async deletePage(id) {
    await db.update(pages).set({ status: "deleted", updatedAt: /* @__PURE__ */ new Date() }).where(eq(pages.id, id));
  }
  async getPageHierarchy(workspaceId) {
    return await db.select().from(pages).where(and(eq(pages.workspaceId, workspaceId), eq(pages.status, "active"))).orderBy(pages.parentId, pages.title);
  }
  // Block operations
  async createBlock(block) {
    const [newBlock] = await db.insert(blocks).values(block).returning();
    return newBlock;
  }
  async getBlocksByPage(pageId) {
    return await db.select().from(blocks).where(eq(blocks.pageId, pageId)).orderBy(blocks.position);
  }
  async updateBlock(id, data) {
    const [block] = await db.update(blocks).set({ ...data, updatedAt: /* @__PURE__ */ new Date() }).where(eq(blocks.id, id)).returning();
    return block;
  }
  async deleteBlock(id) {
    await db.delete(blocks).where(eq(blocks.id, id));
  }
  async reorderBlocks(pageId, blockIds) {
    for (let i = 0; i < blockIds.length; i++) {
      await db.update(blocks).set({ position: i }).where(eq(blocks.id, blockIds[i]));
    }
  }
  // Database operations
  async createDatabase(pageId, properties) {
    const [database] = await db.insert(databases).values({
      pageId,
      properties
    }).returning();
    return database;
  }
  async getDatabase(id) {
    const [database] = await db.select().from(databases).where(eq(databases.id, id));
    return database;
  }
  async getDatabaseByPageId(pageId) {
    const [database] = await db.select().from(databases).where(eq(databases.pageId, pageId));
    return database;
  }
  async updateDatabaseProperties(id, properties) {
    const [database] = await db.update(databases).set({ properties, updatedAt: /* @__PURE__ */ new Date() }).where(eq(databases.id, id)).returning();
    return database;
  }
  // Database entry operations
  async createDatabaseEntry(databaseId, properties, createdBy) {
    const [entry] = await db.insert(databaseEntries).values({
      databaseId,
      properties,
      createdBy
    }).returning();
    return entry;
  }
  async getDatabaseEntries(databaseId) {
    return await db.select().from(databaseEntries).where(eq(databaseEntries.databaseId, databaseId)).orderBy(desc(databaseEntries.createdAt));
  }
  async updateDatabaseEntry(id, properties) {
    const [entry] = await db.update(databaseEntries).set({ properties, updatedAt: /* @__PURE__ */ new Date() }).where(eq(databaseEntries.id, id)).returning();
    return entry;
  }
  async deleteDatabaseEntry(id) {
    await db.delete(databaseEntries).where(eq(databaseEntries.id, id));
  }
  // Board operations
  async createBoard(board) {
    const [newBoard] = await db.insert(boards).values(board).returning();
    return newBoard;
  }
  async getBoardsByWorkspace(workspaceId) {
    return await db.select().from(boards).where(and(eq(boards.workspaceId, workspaceId), eq(boards.status, "active"))).orderBy(desc(boards.updatedAt));
  }
  async getBoard(id) {
    const [board] = await db.select().from(boards).where(eq(boards.id, id));
    return board;
  }
  async updateBoard(id, data) {
    const [board] = await db.update(boards).set({ ...data, updatedAt: /* @__PURE__ */ new Date() }).where(eq(boards.id, id)).returning();
    return board;
  }
  async deleteBoard(id) {
    await db.update(boards).set({ status: "deleted", updatedAt: /* @__PURE__ */ new Date() }).where(eq(boards.id, id));
  }
  // Board list operations
  async createBoardList(list) {
    const [newList] = await db.insert(boardLists).values(list).returning();
    return newList;
  }
  async getBoardLists(boardId) {
    return await db.select().from(boardLists).where(eq(boardLists.boardId, boardId)).orderBy(boardLists.position);
  }
  async updateBoardList(id, data) {
    const [list] = await db.update(boardLists).set({ ...data, updatedAt: /* @__PURE__ */ new Date() }).where(eq(boardLists.id, id)).returning();
    return list;
  }
  async deleteBoardList(id) {
    await db.delete(boardLists).where(eq(boardLists.id, id));
  }
  async reorderBoardLists(boardId, listIds) {
    for (let i = 0; i < listIds.length; i++) {
      await db.update(boardLists).set({ position: i }).where(eq(boardLists.id, listIds[i]));
    }
  }
  // Board card operations
  async createBoardCard(card) {
    const [newCard] = await db.insert(boardCards).values(card).returning();
    return newCard;
  }
  async getBoardCards(listId) {
    return await db.select().from(boardCards).where(eq(boardCards.listId, listId)).orderBy(boardCards.position);
  }
  async getBoardCardsByBoard(boardId) {
    return await db.select({ boardCard: boardCards }).from(boardCards).innerJoin(boardLists, eq(boardCards.listId, boardLists.id)).where(eq(boardLists.boardId, boardId)).then((results) => results.map((r) => r.boardCard));
  }
  async updateBoardCard(id, data) {
    const [card] = await db.update(boardCards).set({ ...data, updatedAt: /* @__PURE__ */ new Date() }).where(eq(boardCards.id, id)).returning();
    return card;
  }
  async deleteBoardCard(id) {
    await db.delete(boardCards).where(eq(boardCards.id, id));
  }
  async moveBoardCard(cardId, newListId, newPosition) {
    const [card] = await db.update(boardCards).set({
      listId: newListId,
      position: newPosition,
      updatedAt: /* @__PURE__ */ new Date()
    }).where(eq(boardCards.id, cardId)).returning();
    return card;
  }
  // Comment operations
  async createComment(comment) {
    const [newComment] = await db.insert(comments).values(comment).returning();
    return newComment;
  }
  async getComments(pageId, blockId, cardId) {
    let whereCondition;
    if (pageId) {
      whereCondition = eq(comments.pageId, pageId);
    } else if (blockId) {
      whereCondition = eq(comments.blockId, blockId);
    } else if (cardId) {
      whereCondition = eq(comments.cardId, cardId);
    } else {
      return [];
    }
    const results = await db.select().from(comments).innerJoin(users, eq(comments.authorId, users.id)).where(whereCondition).orderBy(comments.createdAt);
    return results.map((r) => ({
      ...r.comments,
      author: r.users
    }));
  }
  async updateComment(id, content) {
    const [comment] = await db.update(comments).set({ content, updatedAt: /* @__PURE__ */ new Date() }).where(eq(comments.id, id)).returning();
    return comment;
  }
  async deleteComment(id) {
    await db.delete(comments).where(eq(comments.id, id));
  }
  // Activity operations
  async logActivity(type, description, userId, workspaceId, entityType, entityId, metadata) {
    const [activity] = await db.insert(activities).values({
      type,
      description,
      userId,
      workspaceId,
      entityType,
      entityId,
      metadata
    }).returning();
    return activity;
  }
  async getActivities(workspaceId, limit = 50) {
    const results = await db.select().from(activities).innerJoin(users, eq(activities.userId, users.id)).where(eq(activities.workspaceId, workspaceId)).orderBy(desc(activities.createdAt)).limit(limit);
    return results.map((r) => ({
      ...r.activities,
      user: r.users
    }));
  }
  // Search operations
  async searchPages(workspaceId, query) {
    return await db.select().from(pages).where(
      and(
        eq(pages.workspaceId, workspaceId),
        eq(pages.status, "active"),
        or(
          ilike(pages.title, `%${query}%`)
        )
      )
    ).limit(10);
  }
  async searchBoardCards(workspaceId, query) {
    const results = await db.select({ boardCard: boardCards }).from(boardCards).innerJoin(boardLists, eq(boardCards.listId, boardLists.id)).innerJoin(boards, eq(boardLists.boardId, boards.id)).where(
      and(
        eq(boards.workspaceId, workspaceId),
        or(
          ilike(boardCards.title, `%${query}%`),
          ilike(boardCards.description, `%${query}%`)
        )
      )
    ).limit(10);
    return results.map((r) => r.boardCard);
  }
  async searchBoardCardsByFilters(boardId, filters) {
    let whereConditions = [eq(boardLists.boardId, boardId)];
    if (filters.keyword) {
      const keywordCondition = or(
        ilike(boardCards.title, `%${filters.keyword}%`),
        ilike(boardCards.description, `%${filters.keyword}%`)
      );
      if (keywordCondition) {
        whereConditions.push(keywordCondition);
      }
    }
    if (filters.members && filters.members.length > 0) {
      if (filters.members.includes("no-members")) {
        const memberCondition = or(
          isNull(boardCards.assignedTo),
          sql2`COALESCE(jsonb_array_length(${boardCards.assignedTo}), 0) = 0`
        );
        if (memberCondition) {
          whereConditions.push(memberCondition);
        }
      } else {
        const memberIds = filters.members.filter((m) => !["no-members", "assigned-to-me"].includes(m));
        if (memberIds.length > 0) {
          whereConditions.push(
            sql2`${boardCards.assignedTo} ?| array[${memberIds.map((id) => `'${id}'`).join(",")}]`
          );
        }
      }
    }
    if (filters.completed !== void 0) {
      whereConditions.push(eq(boardCards.isCompleted, filters.completed));
    }
    if (filters.dueDateFilter) {
      const now = /* @__PURE__ */ new Date();
      switch (filters.dueDateFilter) {
        case "no-dates":
          whereConditions.push(isNull(boardCards.dueDate));
          break;
        case "overdue":
          whereConditions.push(
            sql2`${boardCards.dueDate} IS NOT NULL AND ${boardCards.dueDate} < ${now.toISOString()}`
          );
          break;
        case "due-day":
          const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1e3);
          whereConditions.push(
            sql2`${boardCards.dueDate} IS NOT NULL AND ${boardCards.dueDate} >= ${now.toISOString()} AND ${boardCards.dueDate} < ${tomorrow.toISOString()}`
          );
          break;
        case "due-week":
          const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1e3);
          whereConditions.push(
            sql2`${boardCards.dueDate} IS NOT NULL AND ${boardCards.dueDate} >= ${now.toISOString()} AND ${boardCards.dueDate} < ${nextWeek.toISOString()}`
          );
          break;
        case "due-month":
          const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, now.getDate());
          whereConditions.push(
            sql2`${boardCards.dueDate} IS NOT NULL AND ${boardCards.dueDate} >= ${now.toISOString()} AND ${boardCards.dueDate} < ${nextMonth.toISOString()}`
          );
          break;
      }
    }
    if (filters.labels && filters.labels.length > 0) {
      const labelsConditions = filters.labels.map(
        (labelId) => sql2`${boardCards.labels} @> '[{"id": "${labelId}"}]'::jsonb`
      );
      whereConditions.push(or(...labelsConditions));
    }
    const results = await db.select({ boardCard: boardCards }).from(boardCards).innerJoin(boardLists, eq(boardCards.listId, boardLists.id)).where(and(...whereConditions)).orderBy(boardCards.position);
    return results.map((r) => r.boardCard);
  }
  // Board member operations
  async addBoardMember(boardId, userId, role = "normal", addedBy) {
    const [member] = await db.insert(boardMembers).values({
      boardId,
      userId,
      role,
      addedBy
    }).returning();
    return member;
  }
  async getBoardMembers(boardId) {
    const results = await db.select().from(boardMembers).innerJoin(users, eq(boardMembers.userId, users.id)).where(eq(boardMembers.boardId, boardId));
    return results.map((r) => ({
      ...r.board_members,
      user: r.users
    }));
  }
  async removeBoardMember(boardId, userId) {
    await db.delete(boardMembers).where(
      and(
        eq(boardMembers.boardId, boardId),
        eq(boardMembers.userId, userId)
      )
    );
  }
  async updateBoardMemberRole(boardId, userId, role) {
    const [member] = await db.update(boardMembers).set({ role, updatedAt: /* @__PURE__ */ new Date() }).where(
      and(
        eq(boardMembers.boardId, boardId),
        eq(boardMembers.userId, userId)
      )
    ).returning();
    return member;
  }
  // Board invite operations
  async createBoardInvite(boardId, email, role, invitedBy) {
    const token = crypto.randomUUID();
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1e3);
    const [invite] = await db.insert(boardInvites).values({
      boardId,
      email,
      role,
      invitedBy,
      token,
      expiresAt
    }).returning();
    return invite;
  }
  async getBoardInvites(boardId) {
    const results = await db.select().from(boardInvites).innerJoin(users, eq(boardInvites.invitedBy, users.id)).where(
      and(
        eq(boardInvites.boardId, boardId),
        isNull(boardInvites.acceptedAt)
      )
    ).orderBy(desc(boardInvites.createdAt));
    return results.map((r) => ({
      ...r.board_invites,
      invitedByUser: r.users
    }));
  }
  async acceptBoardInvite(token, userId) {
    const [invite] = await db.select().from(boardInvites).where(
      and(
        eq(boardInvites.token, token),
        isNull(boardInvites.acceptedAt)
      )
    );
    if (!invite || invite.expiresAt < /* @__PURE__ */ new Date()) {
      throw new Error("Invalid or expired invite");
    }
    await db.update(boardInvites).set({ acceptedAt: /* @__PURE__ */ new Date() }).where(eq(boardInvites.id, invite.id));
    return await this.addBoardMember(invite.boardId, userId, invite.role, invite.invitedBy);
  }
  async deleteBoardInvite(id) {
    await db.delete(boardInvites).where(eq(boardInvites.id, id));
  }
  // Board shared link operations
  async createBoardSharedLink(boardId, role, createdBy, expiresAt) {
    const token = crypto.randomUUID();
    const [link] = await db.insert(boardSharedLinks).values({
      boardId,
      token,
      role,
      createdBy,
      expiresAt
    }).returning();
    return link;
  }
  async getBoardSharedLinks(boardId) {
    return await db.select().from(boardSharedLinks).where(
      and(
        eq(boardSharedLinks.boardId, boardId),
        eq(boardSharedLinks.isActive, true)
      )
    ).orderBy(desc(boardSharedLinks.createdAt));
  }
  async getBoardBySharedToken(token) {
    const results = await db.select({ board: boards }).from(boardSharedLinks).innerJoin(boards, eq(boardSharedLinks.boardId, boards.id)).where(
      and(
        eq(boardSharedLinks.token, token),
        eq(boardSharedLinks.isActive, true),
        or(
          isNull(boardSharedLinks.expiresAt),
          eq(boardSharedLinks.expiresAt, /* @__PURE__ */ new Date())
        )
      )
    );
    return results[0]?.board;
  }
  async updateBoardSharedLink(id, data) {
    const [link] = await db.update(boardSharedLinks).set(data).where(eq(boardSharedLinks.id, id)).returning();
    return link;
  }
  async deleteBoardSharedLink(id) {
    await db.delete(boardSharedLinks).where(eq(boardSharedLinks.id, id));
  }
  // Permission checks
  async checkBoardAccess(boardId, userId) {
    const [member] = await db.select().from(boardMembers).where(
      and(
        eq(boardMembers.boardId, boardId),
        eq(boardMembers.userId, userId)
      )
    );
    if (member) {
      return { hasAccess: true, role: member.role };
    }
    const [board] = await db.select({ workspaceId: boards.workspaceId, visibility: boards.visibility }).from(boards).where(eq(boards.id, boardId));
    if (board && board.visibility === "workspace") {
      const [workspaceMember] = await db.select().from(workspaceMembers).where(
        and(
          eq(workspaceMembers.workspaceId, board.workspaceId),
          eq(workspaceMembers.userId, userId)
        )
      );
      if (workspaceMember) {
        return { hasAccess: true, role: "observer" };
      }
    }
    if (board && board.visibility === "public") {
      return { hasAccess: true, role: "observer" };
    }
    return { hasAccess: false };
  }
  async canUserAccessBoard(boardId, userId) {
    const access = await this.checkBoardAccess(boardId, userId);
    return access.hasAccess;
  }
};
var storage = new DatabaseStorage();

// server/replitAuth.ts
import * as client from "openid-client";
import { Strategy } from "openid-client/passport";
import passport from "passport";
import session from "express-session";
import memoize from "memoizee";
import connectPg from "connect-pg-simple";
if (!process.env.REPLIT_DOMAINS && process.env.AUTH_DISABLED !== "true") {
  throw new Error("Environment variable REPLIT_DOMAINS not provided");
}
var getOidcConfig = memoize(
  async () => {
    return await client.discovery(
      new URL(process.env.ISSUER_URL ?? "https://replit.com/oidc"),
      process.env.REPL_ID
    );
  },
  { maxAge: 3600 * 1e3 }
);
function getSession() {
  const sessionTtl = 7 * 24 * 60 * 60 * 1e3;
  const pgStore = connectPg(session);
  const sessionStore = new pgStore({
    conString: process.env.DATABASE_URL,
    createTableIfMissing: false,
    ttl: sessionTtl,
    tableName: "sessions"
  });
  return session({
    secret: process.env.SESSION_SECRET,
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: true,
      maxAge: sessionTtl
    }
  });
}
function updateUserSession(user, tokens) {
  user.claims = tokens.claims();
  user.access_token = tokens.access_token;
  user.refresh_token = tokens.refresh_token;
  user.expires_at = user.claims?.exp;
}
async function upsertUser(claims) {
  await storage.upsertUser({
    id: claims["sub"],
    email: claims["email"],
    firstName: claims["first_name"],
    lastName: claims["last_name"],
    profileImageUrl: claims["profile_image_url"]
  });
}
async function setupAuth(app2) {
  if (process.env.AUTH_DISABLED === "true") {
    console.log("AUTH_DISABLED mode: Skipping authentication setup");
    return;
  }
  app2.set("trust proxy", 1);
  app2.use(getSession());
  app2.use(passport.initialize());
  app2.use(passport.session());
  const config = await getOidcConfig();
  const verify = async (tokens, verified) => {
    const user = {};
    updateUserSession(user, tokens);
    await upsertUser(tokens.claims());
    verified(null, user);
  };
  for (const domain of process.env.REPLIT_DOMAINS.split(",")) {
    const strategy = new Strategy(
      {
        name: `replitauth:${domain}`,
        config,
        scope: "openid email profile offline_access",
        callbackURL: `https://${domain}/api/callback`
      },
      verify
    );
    passport.use(strategy);
  }
  passport.serializeUser((user, cb) => cb(null, user));
  passport.deserializeUser((user, cb) => cb(null, user));
  app2.get("/api/login", (req, res, next) => {
    passport.authenticate(`replitauth:${req.hostname}`, {
      prompt: "login consent",
      scope: ["openid", "email", "profile", "offline_access"]
    })(req, res, next);
  });
  app2.get("/api/callback", (req, res, next) => {
    passport.authenticate(`replitauth:${req.hostname}`, {
      successReturnToOrRedirect: "/",
      failureRedirect: "/api/login"
    })(req, res, next);
  });
  app2.get("/api/logout", (req, res) => {
    req.logout(() => {
      res.redirect(
        client.buildEndSessionUrl(config, {
          client_id: process.env.REPL_ID,
          post_logout_redirect_uri: `${req.protocol}://${req.hostname}`
        }).href
      );
    });
  });
}
var isAuthenticated = async (req, res, next) => {
  if (process.env.AUTH_DISABLED === "true") {
    req.user = { claims: { sub: "local" } };
    return next();
  }
  const user = req.user;
  if (!req.isAuthenticated() || !user.expires_at) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  const now = Math.floor(Date.now() / 1e3);
  if (now <= user.expires_at) {
    return next();
  }
  const refreshToken = user.refresh_token;
  if (!refreshToken) {
    res.status(401).json({ message: "Unauthorized" });
    return;
  }
  try {
    const config = await getOidcConfig();
    const tokenResponse = await client.refreshTokenGrant(config, refreshToken);
    updateUserSession(user, tokenResponse);
    return next();
  } catch (error) {
    res.status(401).json({ message: "Unauthorized" });
    return;
  }
};

// server/routes.ts
import { z } from "zod";
import multer from "multer";
var upload = multer({
  dest: "uploads/",
  limits: {
    fileSize: 10 * 1024 * 1024
    // 10MB limit
  }
});
async function registerRoutes(app2) {
  await setupAuth(app2);
  app2.get("/api/auth/user", isAuthenticated, async (req, res) => {
    try {
      const userId = req.user.claims.sub;
      if (process.env.AUTH_DISABLED === "true") {
        res.json({
          id: "local",
          email: "local@example.com",
          firstName: "Local",
          lastName: "User",
          profileImageUrl: null,
          createdAt: (/* @__PURE__ */ new Date()).toISOString(),
          updatedAt: (/* @__PURE__ */ new Date()).toISOString()
        });
        return;
      }
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });
  app2.post("/api/workspaces", isAuthenticated, async (req, res) => {
    try {
      const userId = req.user.claims.sub;
      const data = insertWorkspaceSchema.parse(req.body);
      const workspace = await storage.createWorkspace({
        ...data,
        ownerId: userId
      });
      await storage.logActivity(
        "workspace_created",
        `Created workspace "${workspace.name}"`,
        userId,
        workspace.id,
        "workspace",
        workspace.id
      );
      res.json(workspace);
    } catch (error) {
      console.error("Error creating workspace:", error);
      res.status(500).json({ message: "Failed to create workspace" });
    }
  });
  app2.get("/api/workspaces", isAuthenticated, async (req, res) => {
    try {
      const userId = req.user.claims.sub;
      const workspaces2 = await storage.getWorkspacesByUser(userId);
      res.json(workspaces2);
    } catch (error) {
      console.error("Error fetching workspaces:", error);
      res.status(500).json({ message: "Failed to fetch workspaces" });
    }
  });
  app2.get("/api/workspaces/:id", isAuthenticated, async (req, res) => {
    try {
      const workspace = await storage.getWorkspace(req.params.id);
      if (!workspace) {
        return res.status(404).json({ message: "Workspace not found" });
      }
      res.json(workspace);
    } catch (error) {
      console.error("Error fetching workspace:", error);
      res.status(500).json({ message: "Failed to fetch workspace" });
    }
  });
  app2.post("/api/pages", isAuthenticated, async (req, res) => {
    try {
      const userId = req.user.claims.sub;
      const data = insertPageSchema.extend({
        workspaceId: insertPageSchema.shape.title
        // Reuse title validation for workspaceId
      }).parse(req.body);
      const page = await storage.createPage({
        ...data,
        createdBy: userId
      });
      await storage.logActivity(
        "page_created",
        `Created page "${page.title}"`,
        userId,
        page.workspaceId,
        "page",
        page.id
      );
      res.json(page);
    } catch (error) {
      console.error("Error creating page:", error);
      res.status(500).json({ message: "Failed to create page" });
    }
  });
  app2.get("/api/workspaces/:workspaceId/pages", isAuthenticated, async (req, res) => {
    try {
      const pages2 = await storage.getPagesByWorkspace(req.params.workspaceId);
      res.json(pages2);
    } catch (error) {
      console.error("Error fetching pages:", error);
      res.status(500).json({ message: "Failed to fetch pages" });
    }
  });
  app2.get("/api/pages/:id", isAuthenticated, async (req, res) => {
    try {
      const page = await storage.getPage(req.params.id);
      if (!page) {
        return res.status(404).json({ message: "Page not found" });
      }
      res.json(page);
    } catch (error) {
      console.error("Error fetching page:", error);
      res.status(500).json({ message: "Failed to fetch page" });
    }
  });
  app2.put("/api/pages/:id", isAuthenticated, async (req, res) => {
    try {
      const userId = req.user.claims.sub;
      const data = insertPageSchema.partial().parse(req.body);
      const page = await storage.updatePage(req.params.id, data);
      await storage.logActivity(
        "page_updated",
        `Updated page "${page.title}"`,
        userId,
        page.workspaceId,
        "page",
        page.id
      );
      res.json(page);
    } catch (error) {
      console.error("Error updating page:", error);
      res.status(500).json({ message: "Failed to update page" });
    }
  });
  app2.post("/api/blocks", isAuthenticated, async (req, res) => {
    try {
      const userId = req.user.claims.sub;
      const data = insertBlockSchema.extend({
        pageId: z.string().uuid()
        // pageId should be a UUID string
      }).parse(req.body);
      const block = await storage.createBlock({
        ...data,
        createdBy: userId
      });
      res.json(block);
    } catch (error) {
      console.error("Error creating block:", error);
      res.status(500).json({ message: "Failed to create block" });
    }
  });
  app2.get("/api/pages/:pageId/blocks", isAuthenticated, async (req, res) => {
    try {
      const blocks2 = await storage.getBlocksByPage(req.params.pageId);
      res.json(blocks2);
    } catch (error) {
      console.error("Error fetching blocks:", error);
      res.status(500).json({ message: "Failed to fetch blocks" });
    }
  });
  app2.put("/api/blocks/:id", isAuthenticated, async (req, res) => {
    try {
      const data = insertBlockSchema.partial().parse(req.body);
      const block = await storage.updateBlock(req.params.id, data);
      res.json(block);
    } catch (error) {
      console.error("Error updating block:", error);
      res.status(500).json({ message: "Failed to update block" });
    }
  });
  app2.delete("/api/blocks/:id", isAuthenticated, async (req, res) => {
    try {
      await storage.deleteBlock(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting block:", error);
      res.status(500).json({ message: "Failed to delete block" });
    }
  });
  app2.post("/api/boards", isAuthenticated, async (req, res) => {
    try {
      const userId = req.user.claims.sub;
      const data = insertBoardSchema.extend({
        workspaceId: insertBoardSchema.shape.title
        // Reuse title validation for workspaceId
      }).parse(req.body);
      const board = await storage.createBoard({
        ...data,
        createdBy: userId
      });
      await storage.logActivity(
        "board_created",
        `Created board "${board.title}"`,
        userId,
        board.workspaceId,
        "board",
        board.id
      );
      res.json(board);
    } catch (error) {
      console.error("Error creating board:", error);
      res.status(500).json({ message: "Failed to create board" });
    }
  });
  app2.get("/api/workspaces/:workspaceId/boards", isAuthenticated, async (req, res) => {
    try {
      const boards2 = await storage.getBoardsByWorkspace(req.params.workspaceId);
      res.json(boards2);
    } catch (error) {
      console.error("Error fetching boards:", error);
      res.status(500).json({ message: "Failed to fetch boards" });
    }
  });
  app2.get("/api/boards/:id", isAuthenticated, async (req, res) => {
    try {
      const board = await storage.getBoard(req.params.id);
      if (!board) {
        return res.status(404).json({ message: "Board not found" });
      }
      res.json(board);
    } catch (error) {
      console.error("Error fetching board:", error);
      res.status(500).json({ message: "Failed to fetch board" });
    }
  });
  app2.post("/api/board-lists", isAuthenticated, async (req, res) => {
    try {
      const data = insertBoardListSchema.extend({
        boardId: insertBoardListSchema.shape.title
        // Reuse title validation for boardId
      }).parse(req.body);
      const list = await storage.createBoardList(data);
      res.json(list);
    } catch (error) {
      console.error("Error creating board list:", error);
      res.status(500).json({ message: "Failed to create board list" });
    }
  });
  app2.get("/api/boards/:boardId/lists", isAuthenticated, async (req, res) => {
    try {
      const lists = await storage.getBoardLists(req.params.boardId);
      res.json(lists);
    } catch (error) {
      console.error("Error fetching board lists:", error);
      res.status(500).json({ message: "Failed to fetch board lists" });
    }
  });
  app2.post("/api/board-cards", isAuthenticated, async (req, res) => {
    try {
      const userId = req.user.claims.sub;
      const data = insertBoardCardSchema.extend({
        listId: insertBoardCardSchema.shape.title
        // Reuse title validation for listId
      }).parse(req.body);
      const card = await storage.createBoardCard({
        ...data,
        createdBy: userId
      });
      res.json(card);
    } catch (error) {
      console.error("Error creating board card:", error);
      res.status(500).json({ message: "Failed to create board card" });
    }
  });
  app2.get("/api/board-lists/:listId/cards", isAuthenticated, async (req, res) => {
    try {
      const cards = await storage.getBoardCards(req.params.listId);
      res.json(cards);
    } catch (error) {
      console.error("Error fetching board cards:", error);
      res.status(500).json({ message: "Failed to fetch board cards" });
    }
  });
  app2.put("/api/board-cards/:id", isAuthenticated, async (req, res) => {
    try {
      const data = insertBoardCardSchema.partial().parse(req.body);
      const card = await storage.updateBoardCard(req.params.id, data);
      res.json(card);
    } catch (error) {
      console.error("Error updating board card:", error);
      res.status(500).json({ message: "Failed to update board card" });
    }
  });
  app2.put("/api/board-cards/:id/move", isAuthenticated, async (req, res) => {
    try {
      const { newListId, newPosition } = req.body;
      const card = await storage.moveBoardCard(req.params.id, newListId, newPosition);
      res.json(card);
    } catch (error) {
      console.error("Error moving board card:", error);
      res.status(500).json({ message: "Failed to move board card" });
    }
  });
  app2.post("/api/comments", isAuthenticated, async (req, res) => {
    try {
      const userId = req.user.claims.sub;
      const data = insertCommentSchema.parse(req.body);
      const comment = await storage.createComment({
        ...data,
        authorId: userId
      });
      res.json(comment);
    } catch (error) {
      console.error("Error creating comment:", error);
      res.status(500).json({ message: "Failed to create comment" });
    }
  });
  app2.get("/api/comments", isAuthenticated, async (req, res) => {
    try {
      const { pageId, blockId, cardId } = req.query;
      const comments2 = await storage.getComments(
        pageId,
        blockId,
        cardId
      );
      res.json(comments2);
    } catch (error) {
      console.error("Error fetching comments:", error);
      res.status(500).json({ message: "Failed to fetch comments" });
    }
  });
  app2.get("/api/workspaces/:workspaceId/activities", isAuthenticated, async (req, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit) : 50;
      const activities2 = await storage.getActivities(req.params.workspaceId, limit);
      res.json(activities2);
    } catch (error) {
      console.error("Error fetching activities:", error);
      res.status(500).json({ message: "Failed to fetch activities" });
    }
  });
  app2.post("/api/upload", isAuthenticated, upload.single("file"), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }
      const fileUrl = `/uploads/${req.file.filename}`;
      res.json({
        id: req.file.filename,
        filename: req.file.filename,
        originalName: req.file.originalname,
        mimetype: req.file.mimetype,
        size: req.file.size,
        url: fileUrl
      });
    } catch (error) {
      console.error("Error uploading file:", error);
      res.status(500).json({ message: "Failed to upload file" });
    }
  });
  app2.use("/uploads", isAuthenticated, express.static("uploads"));
  app2.post("/api/boards/:boardId/members", isAuthenticated, async (req, res) => {
    try {
      const userId = req.user.claims.sub;
      const { boardId } = req.params;
      const data = insertBoardMemberSchema.parse(req.body);
      const access = await storage.checkBoardAccess(boardId, userId);
      if (!access.hasAccess || access.role !== "admin") {
        return res.status(403).json({ message: "Insufficient permissions" });
      }
      const member = await storage.addBoardMember(boardId, data.userId, data.role, userId);
      res.json(member);
    } catch (error) {
      console.error("Error adding board member:", error);
      res.status(500).json({ message: "Failed to add board member" });
    }
  });
  app2.get("/api/boards/:boardId/members", isAuthenticated, async (req, res) => {
    try {
      const userId = req.user.claims.sub;
      const { boardId } = req.params;
      const canAccess = await storage.canUserAccessBoard(boardId, userId);
      if (!canAccess) {
        return res.status(403).json({ message: "Access denied" });
      }
      const members = await storage.getBoardMembers(boardId);
      res.json(members);
    } catch (error) {
      console.error("Error fetching board members:", error);
      res.status(500).json({ message: "Failed to fetch board members" });
    }
  });
  app2.post("/api/boards/:boardId/invites", isAuthenticated, async (req, res) => {
    try {
      const userId = req.user.claims.sub;
      const { boardId } = req.params;
      const data = insertBoardInviteSchema.parse(req.body);
      const access = await storage.checkBoardAccess(boardId, userId);
      if (!access.hasAccess || access.role !== "admin") {
        return res.status(403).json({ message: "Insufficient permissions" });
      }
      const invite = await storage.createBoardInvite(boardId, data.email, data.role || "normal", userId);
      res.json(invite);
    } catch (error) {
      console.error("Error creating board invite:", error);
      res.status(500).json({ message: "Failed to create board invite" });
    }
  });
  app2.post("/api/boards/:boardId/shared-links", isAuthenticated, async (req, res) => {
    try {
      const userId = req.user.claims.sub;
      const { boardId } = req.params;
      const data = insertBoardSharedLinkSchema.parse(req.body);
      const access = await storage.checkBoardAccess(boardId, userId);
      if (!access.hasAccess || access.role !== "admin") {
        return res.status(403).json({ message: "Insufficient permissions" });
      }
      const link = await storage.createBoardSharedLink(boardId, data.role || "normal", userId, data.expiresAt || void 0);
      res.json(link);
    } catch (error) {
      console.error("Error creating shared link:", error);
      res.status(500).json({ message: "Failed to create shared link" });
    }
  });
  app2.get("/api/boards/:boardId/shared-links", isAuthenticated, async (req, res) => {
    try {
      const userId = req.user.claims.sub;
      const { boardId } = req.params;
      const access = await storage.checkBoardAccess(boardId, userId);
      if (!access.hasAccess || access.role !== "admin") {
        return res.status(403).json({ message: "Insufficient permissions" });
      }
      const links = await storage.getBoardSharedLinks(boardId);
      res.json(links);
    } catch (error) {
      console.error("Error fetching shared links:", error);
      res.status(500).json({ message: "Failed to fetch shared links" });
    }
  });
  app2.post("/api/boards/:boardId/cards/search", isAuthenticated, async (req, res) => {
    try {
      const userId = req.user.claims.sub;
      const { boardId } = req.params;
      const filters = req.body;
      const canAccess = await storage.canUserAccessBoard(boardId, userId);
      if (!canAccess) {
        return res.status(403).json({ message: "Access denied" });
      }
      const cards = await storage.searchBoardCardsByFilters(boardId, filters);
      res.json(cards);
    } catch (error) {
      console.error("Error searching cards:", error);
      res.status(500).json({ message: "Failed to search cards" });
    }
  });
  app2.put("/api/boards/:boardId/visibility", isAuthenticated, async (req, res) => {
    try {
      const userId = req.user.claims.sub;
      const { boardId } = req.params;
      const { visibility } = req.body;
      const access = await storage.checkBoardAccess(boardId, userId);
      if (!access.hasAccess || access.role !== "admin") {
        return res.status(403).json({ message: "Insufficient permissions" });
      }
      const board = await storage.updateBoard(boardId, { visibility });
      res.json(board);
    } catch (error) {
      console.error("Error updating board visibility:", error);
      res.status(500).json({ message: "Failed to update board visibility" });
    }
  });
  app2.get("/api/search", isAuthenticated, async (req, res) => {
    try {
      const { q: query, workspaceId, type } = req.query;
      if (!query || !workspaceId) {
        return res.status(400).json({ message: "Query and workspaceId are required" });
      }
      const results = {};
      if (!type || type === "pages") {
        results.pages = await storage.searchPages(workspaceId, query);
      }
      if (!type || type === "cards") {
        results.cards = await storage.searchBoardCards(workspaceId, query);
      }
      res.json(results);
    } catch (error) {
      console.error("Error searching:", error);
      res.status(500).json({ message: "Failed to perform search" });
    }
  });
  const httpServer = createServer(app2);
  const wss = new WebSocketServer({ server: httpServer, path: "/ws" });
  wss.on("connection", (ws2, req) => {
    console.log("New WebSocket connection established");
    ws2.on("message", (message) => {
      try {
        const data = JSON.parse(message.toString());
        wss.clients.forEach((client2) => {
          if (client2 !== ws2 && client2.readyState === WebSocket.OPEN) {
            client2.send(JSON.stringify(data));
          }
        });
      } catch (error) {
        console.error("WebSocket message error:", error);
      }
    });
    ws2.on("close", () => {
      console.log("WebSocket connection closed");
    });
    ws2.on("error", (error) => {
      console.error("WebSocket error:", error);
    });
  });
  return httpServer;
}

// server/vite.ts
import express2 from "express";
import fs from "fs";
import path2 from "path";
import { createServer as createViteServer, createLogger } from "vite";

// vite.config.ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import runtimeErrorOverlay from "@replit/vite-plugin-runtime-error-modal";
var vite_config_default = defineConfig({
  plugins: [
    react(),
    runtimeErrorOverlay(),
    ...process.env.NODE_ENV !== "production" && process.env.REPL_ID !== void 0 ? [
      await import("@replit/vite-plugin-cartographer").then(
        (m) => m.cartographer()
      ),
      await import("@replit/vite-plugin-dev-banner").then(
        (m) => m.devBanner()
      )
    ] : []
  ],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "client", "src"),
      "@shared": path.resolve(import.meta.dirname, "shared"),
      "@assets": path.resolve(import.meta.dirname, "attached_assets")
    }
  },
  root: path.resolve(import.meta.dirname, "client"),
  build: {
    outDir: path.resolve(import.meta.dirname, "dist/public"),
    emptyOutDir: true
  },
  server: {
    host: "0.0.0.0",
    port: 5e3,
    fs: {
      strict: true,
      deny: ["**/.*"]
    }
  }
});

// server/vite.ts
import { nanoid } from "nanoid";
var viteLogger = createLogger();
function log(message, source = "express") {
  const formattedTime = (/* @__PURE__ */ new Date()).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true
  });
  console.log(`${formattedTime} [${source}] ${message}`);
}
async function setupVite(app2, server) {
  const serverOptions = {
    middlewareMode: true,
    hmr: { server },
    allowedHosts: true
  };
  const vite = await createViteServer({
    ...vite_config_default,
    configFile: false,
    customLogger: {
      ...viteLogger,
      error: (msg, options) => {
        viteLogger.error(msg, options);
        process.exit(1);
      }
    },
    server: serverOptions,
    appType: "custom"
  });
  app2.use(vite.middlewares);
  app2.use("*", async (req, res, next) => {
    const url = req.originalUrl;
    try {
      const clientTemplate = path2.resolve(
        import.meta.dirname,
        "..",
        "client",
        "index.html"
      );
      let template = await fs.promises.readFile(clientTemplate, "utf-8");
      template = template.replace(
        `src="/src/main.tsx"`,
        `src="/src/main.tsx?v=${nanoid()}"`
      );
      const page = await vite.transformIndexHtml(url, template);
      res.status(200).set({ "Content-Type": "text/html" }).end(page);
    } catch (e) {
      vite.ssrFixStacktrace(e);
      next(e);
    }
  });
}
function serveStatic(app2) {
  const distPath = path2.resolve(import.meta.dirname, "public");
  if (!fs.existsSync(distPath)) {
    throw new Error(
      `Could not find the build directory: ${distPath}, make sure to build the client first`
    );
  }
  app2.use(express2.static(distPath));
  app2.use("*", (_req, res) => {
    res.sendFile(path2.resolve(distPath, "index.html"));
  });
}

// server/index.ts
var app = express3();
app.use(express3.json());
app.use(express3.urlencoded({ extended: false }));
app.use((req, res, next) => {
  const start = Date.now();
  const path3 = req.path;
  let capturedJsonResponse = void 0;
  const originalResJson = res.json;
  res.json = function(bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };
  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path3.startsWith("/api")) {
      let logLine = `${req.method} ${path3} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }
      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "\u2026";
      }
      log(logLine);
    }
  });
  next();
});
(async () => {
  const server = await registerRoutes(app);
  app.use((err, _req, res, _next) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";
    res.status(status).json({ message });
    throw err;
  });
  if (app.get("env") === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }
  const port = parseInt(process.env.PORT || "5000", 10);
  server.listen({
    port,
    host: "0.0.0.0",
    reusePort: true
  }, () => {
    log(`serving on port ${port}`);
  });
})();
