// Backend type definitions
// These should match public/types/index.ts for consistency

export interface User {
  id: string;
  email: string;
  name?: string;
  emailVerified: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Link {
  id: number;
  url: string;
  title?: string;
  description?: string;
  faviconUrl?: string;
  collectionId: number;
  userId: string;
  isPinned: boolean;
  screenshotPath?: string;
  screenshotStatus: 'pending' | 'processing' | 'completed' | 'failed';
  lastPreserved?: Date;
  createdAt: Date;
  updatedAt: Date;
  tags?: Tag[];
}

export interface Collection {
  id: number;
  name: string;
  description?: string;
  color: string;
  userId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Tag {
  id: number;
  name: string;
  userId: string;
  createdAt: Date;
}

export interface Session {
  user: User;
  session: {
    id: string;
    expiresAt: Date;
    token: string;
  };
}
