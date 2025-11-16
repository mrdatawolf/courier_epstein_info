/**
 * Main application entry point
 */

import { PinpointParser } from './parser';
import { PinpointAPI } from './api';
import { UIManager } from './ui';
import type { DataSource } from './types';

class App {
  private parser: PinpointParser;
  private api: PinpointAPI;
  private ui: UIManager;
  private currentDocuments: any[] = [];

  constructor() {
    this.parser = new PinpointParser();
    this.api = new PinpointAPI();
    this.ui = new UIManager();
    this.init();
  }

  private init(): void {
    this.setupEventListeners();
    this.showWelcomeMessage();
  }

  private setupEventListeners(): void {
    // Data source selector
    const dataSourceSelect = document.getElementById('dataSource') as HTMLSelectElement;
    dataSourceSelect?.addEventListener('change', (e) => {
      this.handleDataSourceChange((e.target as HTMLSelectElement).value as DataSource);
    });

    // Parse button (manual input)
    const parseBtn = document.getElementById('parseBtn');
    parseBtn?.addEventListener('click', () => this.handleManualParse());

    // File upload
    const fileUpload = document.getElementById('fileUpload') as HTMLInputElement;
    fileUpload?.addEventListener('change', (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) this.handleFileUpload(file);
    });

    // API fetch button
    const fetchBtn = document.getElementById('fetchBtn');
    fetchBtn?.addEventListener('click', () => this.handleAPIFetch());

    // Search input
    const searchInput = document.getElementById('searchInput') as HTMLInputElement;
    searchInput?.addEventListener('input', (e) => {
      this.handleSearch((e.target as HTMLInputElement).value);
    });

    // Export button
    const exportBtn = document.getElementById('exportBtn');
    exportBtn?.addEventListener('click', () => this.handleExport());

    // Allow Enter key in textarea to trigger parse
    const jsonInput = document.getElementById('jsonInput') as HTMLTextAreaElement;
    jsonInput?.addEventListener('keydown', (e) => {
      if (e.ctrlKey && e.key === 'Enter') {
        this.handleManualParse();
      }
    });
  }

  private showWelcomeMessage(): void {
    console.log('%c📁 Pinpoint Collection Viewer', 'font-size: 16px; font-weight: bold; color: #1a73e8;');
    console.log('%cReady to parse collection data!', 'color: #5f6368;');
    console.log('\n💡 Tips:');
    console.log('  • Use Ctrl+Enter in the textarea to quickly parse data');
    console.log('  • Export filtered results using the search feature');
    console.log('  • Check the console for detailed parsing information');
  }

  private handleDataSourceChange(source: DataSource): void {
    // Hide all input sections
    document.getElementById('manualInput')!.style.display = 'none';
    document.getElementById('fileInput')!.style.display = 'none';
    document.getElementById('apiInput')!.style.display = 'none';

    // Show selected input section
    switch (source) {
      case 'manual':
        document.getElementById('manualInput')!.style.display = 'block';
        // Pre-fill with sample data if empty
        const jsonInput = document.getElementById('jsonInput') as HTMLTextAreaElement;
        if (!jsonInput.value.trim()) {
          jsonInput.value = this.api.generateSampleData();
        }
        break;
      case 'file':
        document.getElementById('fileInput')!.style.display = 'block';
        break;
      case 'api':
        document.getElementById('apiInput')!.style.display = 'block';
        break;
    }

    // Clear previous results
    this.ui.clearResults();
    this.parser.clear();
    this.currentDocuments = [];
  }

  private async handleManualParse(): Promise<void> {
    const jsonInput = document.getElementById('jsonInput') as HTMLTextAreaElement;
    const jsonString = jsonInput.value.trim();

    if (!jsonString) {
      this.ui.showError('Please enter JSON data to parse');
      return;
    }

    // Validate JSON first
    const validation = this.api.validateJSON(jsonString);
    if (!validation.valid) {
      this.ui.showError(`Invalid JSON: ${validation.error}`);
      return;
    }

    this.ui.showLoading('Parsing JSON data...');

    // Small delay to show loading state
    await new Promise(resolve => setTimeout(resolve, 300));

    const result = this.parser.parseJSON(jsonString);

    if (result.success && result.data) {
      console.log('✅ Parsing successful:', result);
      this.currentDocuments = result.data.documents;
      this.ui.updateStats(result.stats);
      this.ui.showFilters();
      this.ui.renderDocuments(
        this.currentDocuments,
        `Successfully parsed ${result.stats.totalDocuments} documents`
      );
    } else {
      console.error('❌ Parsing failed:', result.error);
      this.ui.showError(result.error || 'Failed to parse JSON data');
    }
  }

  private async handleFileUpload(file: File): Promise<void> {
    if (!file.name.endsWith('.json')) {
      this.ui.showError('Please upload a JSON file (.json)');
      return;
    }

    this.ui.showLoading(`Reading file: ${file.name}`);

    try {
      const jsonString = await this.api.readFile(file);

      // Validate JSON
      const validation = this.api.validateJSON(jsonString);
      if (!validation.valid) {
        this.ui.showError(`Invalid JSON in file: ${validation.error}`);
        return;
      }

      this.ui.showLoading('Parsing file data...');
      await new Promise(resolve => setTimeout(resolve, 300));

      const result = this.parser.parseJSON(jsonString);

      if (result.success && result.data) {
        console.log('✅ File parsing successful:', result);
        this.currentDocuments = result.data.documents;
        this.ui.updateStats(result.stats);
        this.ui.showFilters();
        this.ui.renderDocuments(
          this.currentDocuments,
          `Successfully loaded ${result.stats.totalDocuments} documents from ${file.name}`
        );
      } else {
        console.error('❌ File parsing failed:', result.error);
        this.ui.showError(result.error || 'Failed to parse file data');
      }
    } catch (error) {
      console.error('❌ File reading error:', error);
      this.ui.showError(
        error instanceof Error ? error.message : 'Failed to read file'
      );
    }
  }

  private async handleAPIFetch(): Promise<void> {
    const apiUrlInput = document.getElementById('apiUrl') as HTMLInputElement;
    const url = apiUrlInput.value.trim();

    if (!url) {
      this.ui.showError('Please enter an API URL');
      return;
    }

    this.ui.showLoading('Fetching data from API...');

    try {
      const jsonString = await this.api.fetchFromAPI({ url });

      // Validate JSON
      const validation = this.api.validateJSON(jsonString);
      if (!validation.valid) {
        this.ui.showError(`Invalid JSON response: ${validation.error}`);
        return;
      }

      this.ui.showLoading('Parsing API response...');
      await new Promise(resolve => setTimeout(resolve, 300));

      const result = this.parser.parseJSON(jsonString);

      if (result.success && result.data) {
        console.log('✅ API fetch successful:', result);
        this.currentDocuments = result.data.documents;
        this.ui.updateStats(result.stats);
        this.ui.showFilters();
        this.ui.renderDocuments(
          this.currentDocuments,
          `Successfully fetched ${result.stats.totalDocuments} documents from API`
        );
      } else {
        console.error('❌ API response parsing failed:', result.error);
        this.ui.showError(result.error || 'Failed to parse API response');
      }
    } catch (error) {
      console.error('❌ API fetch error:', error);
      this.ui.showError(
        error instanceof Error ? error.message : 'Failed to fetch from API'
      );
    }
  }

  private handleSearch(query: string): void {
    if (!query.trim()) {
      // Show all documents if search is empty
      this.ui.renderDocuments(this.currentDocuments);
      return;
    }

    const filtered = this.parser.search({
      query,
      fields: ['title', 'content', 'author', 'source'],
      caseSensitive: false
    });

    this.ui.renderDocuments(
      filtered,
      filtered.length > 0
        ? `Found ${filtered.length} document(s) matching "${query}"`
        : `No documents found matching "${query}"`
    );
  }

  private handleExport(): void {
    const searchInput = document.getElementById('searchInput') as HTMLInputElement;
    const query = searchInput?.value.trim();

    if (query) {
      // Export filtered results
      const filtered = this.parser.search({
        query,
        fields: ['title', 'content', 'author', 'source'],
        caseSensitive: false
      });

      if (filtered.length === 0) {
        this.ui.showError('No documents to export');
        return;
      }

      const jsonString = this.parser.exportFiltered(filtered);
      const filename = `pinpoint-export-filtered-${Date.now()}.json`;
      this.ui.downloadJSON(jsonString, filename);
      this.ui.showSuccess(`Exported ${filtered.length} filtered document(s) to ${filename}`);
    } else {
      // Export all data
      const jsonString = this.parser.exportToJSON();
      const filename = `pinpoint-export-${Date.now()}.json`;
      this.ui.downloadJSON(jsonString, filename);
      this.ui.showSuccess(`Exported all documents to ${filename}`);
    }

    console.log('✅ Export completed');
  }
}

// Initialize app when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => new App());
} else {
  new App();
}
