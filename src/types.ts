/**
 * Type definitions for Pinpoint collection data
 */

export interface Document {
  id: string;
  title: string;
  content?: string;
  author?: string;
  date?: string;
  source?: string;
  metadata?: Record<string, any>;
  tags?: string[];
  url?: string;
}

export interface CollectionData {
  collectionId: string;
  collectionName?: string;
  documents: Document[];
  totalCount?: number;
  lastUpdated?: string;
}

export interface ParseResult {
  success: boolean;
  data?: CollectionData;
  error?: string;
  stats: {
    totalDocuments: number;
    parsedItems: number;
    dataSizeKB: number;
  };
}

export interface SearchOptions {
  query: string;
  fields?: (keyof Document)[];
  caseSensitive?: boolean;
}

export type DataSource = 'manual' | 'file' | 'api';

export interface FetchOptions {
  url: string;
  headers?: Record<string, string>;
  credentials?: RequestCredentials;
}
