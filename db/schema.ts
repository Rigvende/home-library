import { integer, sqliteTable, text, unique } from "drizzle-orm/sqlite-core";

export const bookStatuses = ["unread", "reading", "read"] as const;
export type BookStatus = (typeof bookStatuses)[number];

export const users = sqliteTable("users", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  username: text("username").notNull().unique(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  name: text("name").notNull(),
  isHidden: integer("is_hidden", { mode: "boolean" }).notNull().default(true),
});

export const shelves = sqliteTable("shelves", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
});

export const books = sqliteTable("books", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("user_id").references(() => users.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  author: text("author").notNull(),
  coverUrl: text("cover_url"),
  annotation: text("annotation"),
  pageCount: integer("page_count"),
  publishedYear: integer("published_year"),
  status: text("status", { enum: bookStatuses }).notNull().default("unread"),
  rating: integer("rating"),
  comment: text("notes"),
  isCatalog: integer("is_catalog", { mode: "boolean" }).notNull().default(false),
});

export const bookShelves = sqliteTable(
  "book_shelves",
  {
    bookId: integer("book_id")
      .notNull()
      .references(() => books.id, { onDelete: "cascade" }),
    shelfId: integer("shelf_id")
      .notNull()
      .references(() => shelves.id, { onDelete: "cascade" }),
  },
  (table) => [unique().on(table.bookId, table.shelfId)],
);

export type Book = typeof books.$inferSelect;
export type User = typeof users.$inferSelect;
export type Shelf = typeof shelves.$inferSelect;
