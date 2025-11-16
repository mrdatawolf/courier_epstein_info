/**
 * UI module for rendering and updating the interface
 */

import type { Document, ParseResult } from './types';

export class UIManager {
  /**
   * Show loading state
   */
  showLoading(message = 'Processing...'): void {
    const resultsEl = document.getElementById('results');
    if (!resultsEl) return;

    resultsEl.innerHTML = `
      <div class="loading">
        <div class="spinner"></div>
        <p>${this.escapeHtml(message)}</p>
      </div>
    `;
  }

  /**
   * Show error message
   */
  showError(message: string): void {
    const resultsEl = document.getElementById('results');
    if (!resultsEl) return;

    resultsEl.innerHTML = `
      <div class="error-message">
        <strong>❌ Error:</strong> ${this.escapeHtml(message)}
      </div>
    `;
  }

  /**
   * Show success message
   */
  showSuccess(message: string): void {
    const resultsEl = document.getElementById('results');
    if (!resultsEl) return;

    const successDiv = document.createElement('div');
    successDiv.className = 'success-message';
    successDiv.innerHTML = `<strong>✅ Success:</strong> ${this.escapeHtml(message)}`;

    resultsEl.insertBefore(successDiv, resultsEl.firstChild);

    // Auto-remove after 5 seconds
    setTimeout(() => {
      successDiv.remove();
    }, 5000);
  }

  /**
   * Update statistics display
   */
  updateStats(stats: ParseResult['stats']): void {
    const statsEl = document.getElementById('stats');
    const totalDocsEl = document.getElementById('totalDocs');
    const parsedItemsEl = document.getElementById('parsedItems');
    const dataSizeEl = document.getElementById('dataSize');

    if (statsEl) statsEl.style.display = 'grid';
    if (totalDocsEl) totalDocsEl.textContent = stats.totalDocuments.toString();
    if (parsedItemsEl) parsedItemsEl.textContent = stats.parsedItems.toString();
    if (dataSizeEl) dataSizeEl.textContent = `${stats.dataSizeKB} KB`;
  }

  /**
   * Show filters section
   */
  showFilters(): void {
    const filtersEl = document.getElementById('filters');
    if (filtersEl) filtersEl.style.display = 'flex';
  }

  /**
   * Hide filters section
   */
  hideFilters(): void {
    const filtersEl = document.getElementById('filters');
    if (filtersEl) filtersEl.style.display = 'none';
  }

  /**
   * Render documents
   */
  renderDocuments(documents: Document[], message?: string): void {
    const resultsEl = document.getElementById('results');
    if (!resultsEl) return;

    if (documents.length === 0) {
      resultsEl.innerHTML = `
        <div class="placeholder">
          <p>No documents found${message ? `: ${this.escapeHtml(message)}` : ''}</p>
        </div>
      `;
      return;
    }

    let html = '';

    if (message) {
      html += `<div class="success-message">${this.escapeHtml(message)}</div>`;
    }

    documents.forEach(doc => {
      html += this.renderDocumentCard(doc);
    });

    resultsEl.innerHTML = html;
  }

  /**
   * Render a single document card
   */
  private renderDocumentCard(doc: Document): string {
    let metaInfo = '';

    if (doc.author) metaInfo += `<span>👤 ${this.escapeHtml(doc.author)}</span> `;
    if (doc.date) metaInfo += `<span>📅 ${this.escapeHtml(doc.date)}</span> `;
    if (doc.source) metaInfo += `<span>📂 ${this.escapeHtml(doc.source)}</span>`;

    let tagsHtml = '';
    if (doc.tags && doc.tags.length > 0) {
      tagsHtml = `
        <div style="margin-top: 0.5rem;">
          ${doc.tags.map(tag => `<span style="background: #e8f0fe; color: #1967d2; padding: 0.25rem 0.5rem; border-radius: 3px; font-size: 0.85rem; margin-right: 0.5rem;">${this.escapeHtml(tag)}</span>`).join('')}
        </div>
      `;
    }

    let contentHtml = '';
    if (doc.content) {
      const truncated = doc.content.length > 300
        ? doc.content.substring(0, 300) + '...'
        : doc.content;
      contentHtml = `<div class="document-content">${this.escapeHtml(truncated)}</div>`;
    }

    let urlHtml = '';
    if (doc.url) {
      urlHtml = `<div style="margin-top: 0.5rem;"><a href="${this.escapeHtml(doc.url)}" target="_blank" rel="noopener noreferrer" style="color: #1a73e8; text-decoration: none;">🔗 View Source</a></div>`;
    }

    let metadataHtml = '';
    if (doc.metadata && Object.keys(doc.metadata).length > 0) {
      metadataHtml = `
        <details style="margin-top: 1rem;">
          <summary style="cursor: pointer; color: #5f6368; font-size: 0.9rem;">Additional Metadata</summary>
          <pre style="background: #f8f9fa; padding: 0.5rem; border-radius: 4px; margin-top: 0.5rem; overflow-x: auto; font-size: 0.85rem;">${this.escapeHtml(JSON.stringify(doc.metadata, null, 2))}</pre>
        </details>
      `;
    }

    return `
      <div class="document-card" data-id="${this.escapeHtml(doc.id)}">
        <h3>${this.escapeHtml(doc.title)}</h3>
        ${metaInfo ? `<div class="document-meta">${metaInfo}</div>` : ''}
        ${tagsHtml}
        ${contentHtml}
        ${urlHtml}
        ${metadataHtml}
      </div>
    `;
  }

  /**
   * Download data as JSON file
   */
  downloadJSON(data: string, filename = 'pinpoint-export.json'): void {
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  /**
   * Escape HTML to prevent XSS
   */
  private escapeHtml(text: string): string {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  /**
   * Clear results
   */
  clearResults(): void {
    const resultsEl = document.getElementById('results');
    if (!resultsEl) return;

    resultsEl.innerHTML = `
      <div class="placeholder">
        <p>👆 Select a data source above to get started</p>
      </div>
    `;

    // Hide stats and filters
    const statsEl = document.getElementById('stats');
    const filtersEl = document.getElementById('filters');
    if (statsEl) statsEl.style.display = 'none';
    if (filtersEl) filtersEl.style.display = 'none';
  }
}
