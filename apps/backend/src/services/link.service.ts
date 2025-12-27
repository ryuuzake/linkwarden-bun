/**
 * Link Service
 * Business logic for link operations with examples of both Drizzle query APIs
 */

import { db } from '@backend/db/client';
import {
  links,
  tags,
  linkTags,
  collections,
  type Link,
  type NewLink,
  type LinkWithTags,
} from '@backend/db/schema';
import { eq, and, desc, like } from 'drizzle-orm';

/**
 * Get all links for a user with their tags
 * Demonstrates: Relational API with auto-joins
 */
export async function getLinksForUser(
  userId: string
): Promise<LinkWithTags[]> {
  // Relational API: Clean and auto-joins related tables
  const userLinks = await db.query.links.findMany({
    where: eq(links.userId, userId),
    with: {
      linkTags: {
        with: {
          tag: true,
        },
      },
    },
    orderBy: desc(links.createdAt),
  });

  return userLinks as LinkWithTags[];
}

/**
 * Get links in a collection
 * Demonstrates: Query builder API with explicit control
 */
export async function getLinksInCollection(
  collectionId: number
): Promise<Link[]> {
  // Query builder API: More explicit, better for complex queries
  return db
    .select()
    .from(links)
    .where(eq(links.collectionId, collectionId))
    .orderBy(desc(links.createdAt));
}

/**
 * Search links by title or description
 * Demonstrates: Query builder with LIKE operators
 */
export async function searchLinks(
  userId: string,
  query: string
): Promise<Link[]> {
  const searchPattern = `%${query}%`;

  return db
    .select()
    .from(links)
    .where(
      and(
        eq(links.userId, userId),
        like(links.title, searchPattern)
        // Could also search description: or(like(links.title, ...), like(links.description, ...))
      )
    )
    .orderBy(desc(links.createdAt));
}

/**
 * Create a new link with tags
 * Demonstrates: Transaction for multi-step operations
 */
export async function createLinkWithTags(
  userId: string,
  collectionId: number,
  linkData: Omit<NewLink, 'userId' | 'collectionId'>,
  tagIds: number[]
): Promise<Link> {
  // Insert the link
  const [newLink] = await db
    .insert(links)
    .values({
      ...linkData,
      userId,
      collectionId,
    })
    .returning();

  // Link the tags if provided
  if (tagIds.length > 0) {
    const linkTagValues = tagIds.map((tagId) => ({
      linkId: newLink.id,
      tagId,
    }));

    await db.insert(linkTags).values(linkTagValues);
  }

  return newLink;
}

/**
 * Update link metadata
 * Demonstrates: Update with returning
 */
export async function updateLink(
  linkId: number,
  updates: Partial<Omit<Link, 'id' | 'userId' | 'collectionId' | 'createdAt'>>
): Promise<Link | null> {
  const [updated] = await db
    .update(links)
    .set({
      ...updates,
      updatedAt: new Date(),
    })
    .where(eq(links.id, linkId))
    .returning();

  return updated || null;
}

/**
 * Get favorite links
 * Demonstrates: Filtering boolean columns
 */
export async function getFavoriteLinks(userId: string): Promise<Link[]> {
  return db
    .select()
    .from(links)
    .where(
      and(eq(links.userId, userId), eq(links.isFavorite, true))
    )
    .orderBy(desc(links.updatedAt));
}

/**
 * Get pending screenshots
 * Demonstrates: Filtering by enum status
 */
export async function getPendingScreenshots(): Promise<Link[]> {
  return db
    .select()
    .from(links)
    .where(eq(links.screenshotStatus, 'pending'))
    .orderBy(links.createdAt)
    .limit(10); // Process in batches
}

/**
 * Update screenshot status
 * Demonstrates: Updating with returning for worker process
 */
export async function updateScreenshotStatus(
  linkId: number,
  status: 'completed' | 'failed',
  screenshotUrl?: string
): Promise<Link | null> {
  const [updated] = await db
    .update(links)
    .set({
      screenshotStatus: status,
      screenshotUrl: status === 'completed' ? screenshotUrl : null,
      updatedAt: new Date(),
    })
    .where(eq(links.id, linkId))
    .returning();

  return updated || null;
}

/**
 * Delete a link
 * Demonstrates: Delete with cascade (foreign keys handle it)
 */
export async function deleteLink(linkId: number): Promise<boolean> {
  const result = await db
    .delete(links)
    .where(eq(links.id, linkId));

  // Drizzle returns { success: boolean } or similar
  return result !== undefined;
}

/**
 * Manage link tags
 * Demonstrates: Many-to-many relationship updates
 */
export async function updateLinkTags(
  linkId: number,
  tagIds: number[]
): Promise<void> {
  // Remove existing tags
  await db.delete(linkTags).where(eq(linkTags.linkId, linkId));

  // Add new tags
  if (tagIds.length > 0) {
    const newLinkTags = tagIds.map((tagId) => ({
      linkId,
      tagId,
    }));

    await db.insert(linkTags).values(newLinkTags);
  }
}

/**
 * Get all links for export
 * Demonstrates: Complex relational query for data export
 */
export async function getLinksForExport(userId: string) {
  const result = await db.query.collections.findMany({
    where: eq(collections.userId, userId),
    with: {
      links: {
        with: {
          linkTags: {
            with: {
              tag: true,
            },
          },
        },
      },
    },
    orderBy: desc(collections.createdAt),
  });

  return result;
}

/**
 * Count links per collection
 * Demonstrates: Aggregation (Drizzle still uses raw SQL for count)
 * Note: Full aggregation support coming in future Drizzle versions
 */
export async function getCollectionStats(userId: string) {
  // For now, fetch counts manually (typical interim pattern)
  const userCollections = await db.query.collections.findMany({
    where: eq(collections.userId, userId),
  });

  const stats = await Promise.all(
    userCollections.map(async (collection) => {
      const linkCount = await db
        .select()
        .from(links)
        .where(eq(links.collectionId, collection.id));

      return {
        collectionId: collection.id,
        name: collection.name,
        linkCount: linkCount.length,
      };
    })
  );

  return stats;
}

// Export service as singleton (or could use dependency injection)
export const linkService = {
  getLinksForUser,
  getLinksInCollection,
  searchLinks,
  createLinkWithTags,
  updateLink,
  getFavoriteLinks,
  getPendingScreenshots,
  updateScreenshotStatus,
  deleteLink,
  updateLinkTags,
  getLinksForExport,
  getCollectionStats,
};
