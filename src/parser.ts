/**
 * Parser module for handling Pinpoint collection data
 */

import type { CollectionData, Document, ParseResult, SearchOptions } from './types';

export class PinpointParser {
  private data: CollectionData | null = null;

  /**
   * Parse JSON data into CollectionData structure
   */
  parseJSON(jsonString: string): ParseResult {
    try {
      const parsed = JSON.parse(jsonString);

      // Flexible parsing - handle different JSON structures
      let documents: Document[] = [];
      let collectionId = '092314e384a58618';
      let collectionName = 'Pinpoint Collection';

      if (Array.isArray(parsed)) {
        // Direct array of documents
        documents = this.normalizeDocuments(parsed);
      } else if (parsed.documents && Array.isArray(parsed.documents)) {
        // Object with documents array
        documents = this.normalizeDocuments(parsed.documents);
        collectionId = parsed.collectionId || parsed.id || collectionId;
        collectionName = parsed.collectionName || parsed.name || collectionName;
      } else if (parsed.results && Array.isArray(parsed.results)) {
        // Object with results array
        documents = this.normalizeDocuments(parsed.results);
      } else {
        // Try to extract any arrays from the object
        const arrays = Object.values(parsed).filter(v => Array.isArray(v));
        if (arrays.length > 0) {
          documents = this.normalizeDocuments(arrays[0] as any[]);
        }
      }

      this.data = {
        collectionId,
        collectionName,
        documents,
        totalCount: documents.length,
        lastUpdated: new Date().toISOString()
      };

      const jsonSize = new Blob([jsonString]).size;

      return {
        success: true,
        data: this.data,
        stats: {
          totalDocuments: documents.length,
          parsedItems: documents.length,
          dataSizeKB: Math.round(jsonSize / 1024)
        }
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown parsing error',
        stats: {
          totalDocuments: 0,
          parsedItems: 0,
          dataSizeKB: 0
        }
      };
    }
  }

  /**
   * Normalize various document formats into our Document type
   */
  private normalizeDocuments(items: any[]): Document[] {
    return items.map((item, index) => {
      // Handle different possible field names
      const id = item.id || item.docId || item.documentId || `doc-${index}`;
      const title = item.title || item.name || item.subject || item.filename || `Document ${index + 1}`;
      const content = item.content || item.text || item.body || item.description || '';
      const author = item.author || item.creator || item.owner || undefined;
      const date = item.date || item.created || item.timestamp || item.createdAt || undefined;
      const source = item.source || item.origin || item.collection || undefined;
      const url = item.url || item.link || item.href || undefined;
      const tags = item.tags || item.labels || item.categories || [];

      // Extract any remaining fields as metadata
      const metadata: Record<string, any> = {};
      const knownFields = ['id', 'docId', 'documentId', 'title', 'name', 'subject', 'filename',
                           'content', 'text', 'body', 'description', 'author', 'creator', 'owner',
                           'date', 'created', 'timestamp', 'createdAt', 'source', 'origin', 'collection',
                           'url', 'link', 'href', 'tags', 'labels', 'categories'];

      Object.keys(item).forEach(key => {
        if (!knownFields.includes(key)) {
          metadata[key] = item[key];
        }
      });

      return {
        id,
        title,
        content,
        author,
        date,
        source,
        url,
        tags: Array.isArray(tags) ? tags : [],
        metadata: Object.keys(metadata).length > 0 ? metadata : undefined
      };
    });
  }

  /**
   * Search documents based on query
   */
  search(options: SearchOptions): Document[] {
    if (!this.data) return [];

    const { query, fields = ['title', 'content', 'author'], caseSensitive = false } = options;
    const searchQuery = caseSensitive ? query : query.toLowerCase();

    return this.data.documents.filter(doc => {
      return fields.some(field => {
        const value = doc[field];
        if (!value) return false;
        const searchValue = caseSensitive ? String(value) : String(value).toLowerCase();
        return searchValue.includes(searchQuery);
      });
    });
  }

  /**
   * Filter documents by tags
   */
  filterByTags(tags: string[]): Document[] {
    if (!this.data) return [];

    return this.data.documents.filter(doc =>
      doc.tags && doc.tags.some(tag => tags.includes(tag))
    );
  }

  /**
   * Get all unique tags from documents
   */
  getAllTags(): string[] {
    if (!this.data) return [];

    const tagSet = new Set<string>();
    this.data.documents.forEach(doc => {
      if (doc.tags) {
        doc.tags.forEach(tag => tagSet.add(tag));
      }
    });

    return Array.from(tagSet).sort();
  }

  /**
   * Export data to JSON
   */
  exportToJSON(): string {
    if (!this.data) return '{}';
    return JSON.stringify(this.data, null, 2);
  }

  /**
   * Export filtered results to JSON
   */
  exportFiltered(documents: Document[]): string {
    return JSON.stringify({
      collectionId: this.data?.collectionId,
      collectionName: this.data?.collectionName,
      documents,
      totalCount: documents.length,
      exportedAt: new Date().toISOString()
    }, null, 2);
  }

  /**
   * Get current data
   */
  getData(): CollectionData | null {
    return this.data;
  }

  /**
   * Clear current data
   */
  clear(): void {
    this.data = null;
  }
}
