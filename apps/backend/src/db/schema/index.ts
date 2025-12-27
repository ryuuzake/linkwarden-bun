/**
 * Drizzle Schema Barrel Export
 * Centralized export for all schema tables and relations
 */

// Auth schema
export {
  user,
  session,
  account,
  verification,
  userRelations,
  sessionRelations,
  accountRelations,
  type User,
  type NewUser,
  type Session,
  type NewSession,
  type Account,
  type NewAccount,
  type Verification,
  type NewVerification,
} from './auth';

// Application schema
export {
  collections,
  links,
  tags,
  linkTags,
  collectionsRelations,
  linksRelations,
  tagsRelations,
  linkTagsRelations,
  type Collection,
  type NewCollection,
  type Link,
  type NewLink,
  type Tag,
  type NewTag,
  type LinkTag,
  type NewLinkTag,
  type LinkWithTags,
  type CollectionWithLinks,
  type CollectionWithLinksAndTags,
} from './app';
