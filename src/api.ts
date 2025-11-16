/**
 * API module for fetching data from Pinpoint or other sources
 */

import type { FetchOptions } from './types';

export class PinpointAPI {
  private readonly DEFAULT_HEADERS = {
    'Accept': 'application/json',
    'Content-Type': 'application/json'
  };

  /**
   * Attempt to fetch data from Pinpoint API
   * Note: This will likely fail due to CORS and authentication requirements
   */
  async fetchFromAPI(options: FetchOptions): Promise<string> {
    const { url, headers = {}, credentials = 'include' } = options;

    try {
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          ...this.DEFAULT_HEADERS,
          ...headers
        },
        credentials,
        mode: 'cors'
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const contentType = response.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        const data = await response.json();
        return JSON.stringify(data);
      } else {
        // Try to parse as text and see if it's JSON
        const text = await response.text();
        try {
          JSON.parse(text);
          return text;
        } catch {
          throw new Error('Response is not valid JSON');
        }
      }
    } catch (error) {
      if (error instanceof TypeError) {
        // Network error or CORS issue
        throw new Error(
          'Network error: Unable to fetch from API. This is likely due to CORS restrictions or authentication requirements. ' +
          'Google Pinpoint requires authentication and does not allow direct API access from browsers. ' +
          'Please use the Manual JSON Input or File Upload options instead.'
        );
      }
      throw error;
    }
  }

  /**
   * Read file as text
   */
  async readFile(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = (e) => {
        const result = e.target?.result;
        if (typeof result === 'string') {
          resolve(result);
        } else {
          reject(new Error('Failed to read file as text'));
        }
      };

      reader.onerror = () => {
        reject(new Error('File reading failed'));
      };

      reader.readAsText(file);
    });
  }

  /**
   * Validate JSON string
   */
  validateJSON(jsonString: string): { valid: boolean; error?: string } {
    try {
      JSON.parse(jsonString);
      return { valid: true };
    } catch (error) {
      return {
        valid: false,
        error: error instanceof Error ? error.message : 'Invalid JSON'
      };
    }
  }

  /**
   * Generate a sample data structure for testing
   */
  generateSampleData(): string {
    const sampleData = {
      collectionId: '092314e384a58618',
      collectionName: 'Sample Collection',
      documents: [
        {
          id: 'doc-001',
          title: 'Sample Document 1',
          content: 'This is a sample document to demonstrate the viewer functionality.',
          author: 'John Doe',
          date: '2024-01-15',
          source: 'Sample Source',
          tags: ['sample', 'demo', 'test'],
          url: 'https://example.com/doc1'
        },
        {
          id: 'doc-002',
          title: 'Sample Document 2',
          content: 'Another sample document with different content for testing search and filter features.',
          author: 'Jane Smith',
          date: '2024-02-20',
          source: 'Sample Source',
          tags: ['sample', 'example'],
          url: 'https://example.com/doc2'
        },
        {
          id: 'doc-003',
          title: 'Sample Document 3',
          content: 'Third document with more comprehensive metadata fields.',
          author: 'Bob Johnson',
          date: '2024-03-10',
          source: 'Alternative Source',
          tags: ['demo', 'metadata'],
          url: 'https://example.com/doc3',
          metadata: {
            category: 'Research',
            status: 'Published',
            version: '1.0'
          }
        }
      ],
      totalCount: 3,
      lastUpdated: new Date().toISOString()
    };

    return JSON.stringify(sampleData, null, 2);
  }
}
