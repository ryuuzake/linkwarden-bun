/**
 * LinkSaver Application Schema
 * Collections, Links, Tags, and junction tables
 */

import {
  sqliteTable,
  text,
  integer,
  index,
  uniqueIndex,
  primaryKey,
} from 'drizzle-orm/sqlite-core';
import { relations, sql } from 'drizzle-orm';
import { user } from './auth';

// Collections table
export const collections = sqliteTable(
  'collections',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    userId: text('userId')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    name: text('name').notNull(),
    description: text('description'),
    color: text('color').default('blue'),
    icon: text('icon').default('bookmark'),
    isPublic: integer('isPublic', { mode: 'boolean' }).default(false),
    createdAt: integer('createdAt', { mode: 'timestamp' })
      .notNull()
      .default(sql`(unixepoch())`),
    updatedAt: integer('updatedAt', { mode: 'timestamp' })
      .notNull()
      .default(sql`(unixepoch())`),
  },
  (table) => ({
    userIdIdx: index('collections_userId_idx').on(table.userId),
    userNameIdx: uniqueIndex('collections_userId_name_idx').on(
      table.userId,
      table.name
    ),
  })
);

// Links table
export const links = sqliteTable(
  'links',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    userId: text('userId')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    collectionId: integer('collectionId')
      .notNull()
      .references(() => collections.id, { onDelete: 'cascade' }),
    url: text('url').notNull(),
    title: text('title'),
    description: text('description'),
    favicon: text('favicon'),
    ogImage: text('ogImage'),
    screenshotUrl: text('screenshotUrl'),
    screenshotStatus: text('screenshotStatus', {
      enum: ['pending', 'completed', 'failed'],
    }).default('pending'),
    readable: text('readable'),
    readableStatus: text('readableStatus', {
      enum: ['pending', 'completed', 'failed'],
    }).default('pending'),
    archived: integer('archived', { mode: 'boolean' }).default(false),
    archivedUrl: text('archivedUrl'),
    isFavorite: integer('isFavorite', { mode: 'boolean' }).default(false),
    notes: text('notes'),
    createdAt: integer('createdAt', { mode: 'timestamp' })
      .notNull()
      .default(sql`(unixepoch())`),
    updatedAt: integer('updatedAt', { mode: 'timestamp' })
      .notNull()
      .default(sql`(unixepoch())`),
  },
  (table) => ({
    userIdIdx: index('links_userId_idx').on(table.userId),
    collectionIdIdx: index('links_collectionId_idx').on(table.collectionId),
    urlIdx: index('links_url_idx').on(table.url),
    screenshotStatusIdx: index('links_screenshotStatus_idx').on(
      table.screenshotStatus
    ),
    favoritesIdx: index('links_isFavorite_idx').on(table.isFavorite),
  })
);

// Tags table
export const tags = sqliteTable(
  'tags',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    userId: text('userId')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    name: text('name').notNull(),
    color: text('color').default('gray'),
    createdAt: integer('createdAt', { mode: 'timestamp' })
      .notNull()
      .default(sql`(unixepoch())`),
    updatedAt: integer('updatedAt', { mode: 'timestamp' })
      .notNull()
      .default(sql`(unixepoch())`),
  },
  (table) => ({
    userIdIdx: index('tags_userId_idx').on(table.userId),
    userNameIdx: uniqueIndex('tags_userId_name_idx').on(table.userId, table.name),
  })
);

// Junction table for link-tag relationships
export const linkTags = sqliteTable(
  'link_tags',
  {
    linkId: integer('linkId')
      .notNull()
      .references(() => links.id, { onDelete: 'cascade' }),
    tagId: integer('tagId')
      .notNull()
      .references(() => tags.id, { onDelete: 'cascade' }),
    createdAt: integer('createdAt', { mode: 'timestamp' })
      .notNull()
      .default(sql`(unixepoch())`),
  },
  (table) => ({
    pk: primaryKey({ columns: [table.linkId, table.tagId] }),
    tagIdIdx: index('link_tags_tagId_idx').on(table.tagId),
  })
);

// Relations
export const collectionsRelations = relations(
  collections,
  ({ one, many }) => ({
    user: one(user, {
      fields: [collections.userId],
      references: [user.id],
    }),
    links: many(links),
  })
);

export const linksRelations = relations(links, ({ one, many }) => ({
  user: one(user, {
    fields: [links.userId],
    references: [user.id],
  }),
  collection: one(collections, {
    fields: [links.collectionId],
    references: [collections.id],
  }),
  linkTags: many(linkTags),
}));

export const tagsRelations = relations(tags, ({ one, many }) => ({
  user: one(user, {
    fields: [tags.userId],
    references: [user.id],
  }),
  linkTags: many(linkTags),
}));

export const linkTagsRelations = relations(linkTags, ({ one }) => ({
  link: one(links, {
    fields: [linkTags.linkId],
    references: [links.id],
  }),
  tag: one(tags, {
    fields: [linkTags.tagId],
    references: [tags.id],
  }),
}));

// Type inference
export type Collection = typeof collections.$inferSelect;
export type NewCollection = typeof collections.$inferInsert;

export type Link = typeof links.$inferSelect;
export type NewLink = typeof links.$inferInsert;

export type Tag = typeof tags.$inferSelect;
export type NewTag = typeof tags.$inferInsert;

export type LinkTag = typeof linkTags.$inferSelect;
export type NewLinkTag = typeof linkTags.$inferInsert;

// Composite types for queries
export type LinkWithTags = Link & {
  linkTags: (LinkTag & {
    tag: Tag;
  })[];
};

export type CollectionWithLinks = Collection & {
  links: Link[];
};

export type CollectionWithLinksAndTags = Collection & {
  links: LinkWithTags[];
};
