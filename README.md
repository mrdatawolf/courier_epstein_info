# 📁 Pinpoint Collection Viewer

> A TypeScript-based web GUI for parsing and viewing Google Pinpoint collection data

[![Live Demo](https://img.shields.io/badge/demo-live-brightgreen)](https://[YOUR-USERNAME].github.io/courier_epstein_info/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.3-blue)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-5.0-646CFF)](https://vitejs.dev/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)

## 🚀 Features

- **📥 Multiple Data Sources**: Import data via manual JSON input, file upload, or API calls
- **🔍 Advanced Search**: Real-time search across titles, content, authors, and sources
- **🏷️ Tag Filtering**: Organize and filter documents by tags
- **📊 Statistics Dashboard**: View document counts, data size, and parsing metrics
- **💾 Export Functionality**: Export full collections or filtered results as JSON
- **🎨 Modern UI**: Clean, responsive design that works on all devices
- **⚡ Fast Performance**: Built with Vite for lightning-fast loading
- **🔒 Type-Safe**: Fully typed with TypeScript for reliability

## 📋 Table of Contents

- [Features](#-features)
- [Quick Start](#-quick-start)
- [Usage](#-usage)
- [Data Format](#-data-format)
- [Development](#-development)
- [Deployment](#-deployment)
- [Project Structure](#-project-structure)
- [API Reference](#-api-reference)
- [Contributing](#-contributing)
- [License](#-license)

## 🎯 Quick Start

### Prerequisites

- **Node.js** 18.x or higher
- **npm** or **yarn**

### Installation

```bash
# Clone the repository
git clone https://github.com/[YOUR-USERNAME]/courier_epstein_info.git
cd courier_epstein_info

# Install dependencies
npm install

# Start development server
npm run dev
```

The application will open at `http://localhost:3000`

## 📖 Usage

### Method 1: Manual JSON Input

1. Select **"Manual JSON Input"** from the data source dropdown
2. Paste your JSON data into the textarea (sample data is pre-loaded)
3. Click **"Parse Data"** or press `Ctrl+Enter`
4. Browse your documents in the results section

### Method 2: File Upload

1. Select **"Upload JSON File"** from the data source dropdown
2. Click the file input and select your `.json` file
3. Documents will be automatically parsed and displayed

### Method 3: API Request

> ⚠️ **Note**: Google Pinpoint requires authentication and blocks direct browser API calls due to CORS restrictions. This method is provided for compatible APIs.

1. Select **"API Request (Requires Auth)"** from the data source dropdown
2. Enter the API endpoint URL
3. Click **"Fetch Data"**

### Searching & Filtering

- Use the **search box** to filter documents in real-time
- Search works across: title, content, author, and source fields
- Click **"Export Results"** to download filtered data as JSON

## 📄 Data Format

The viewer accepts flexible JSON formats. Here are examples:

### Standard Format

```json
{
  "collectionId": "092314e384a58618",
  "collectionName": "My Collection",
  "documents": [
    {
      "id": "doc-001",
      "title": "Document Title",
      "content": "Document content here...",
      "author": "John Doe",
      "date": "2024-01-15",
      "source": "Source Name",
      "tags": ["tag1", "tag2"],
      "url": "https://example.com/doc",
      "metadata": {
        "category": "Research",
        "status": "Published"
      }
    }
  ]
}
```

### Simple Array Format

```json
[
  {
    "title": "Document 1",
    "content": "Content here..."
  },
  {
    "title": "Document 2",
    "content": "More content..."
  }
]
```

### Alternative Format

```json
{
  "results": [
    {
      "name": "Document Name",
      "text": "Document text...",
      "creator": "Jane Smith"
    }
  ]
}
```

The parser automatically normalizes different field names:
- **ID**: `id`, `docId`, `documentId`
- **Title**: `title`, `name`, `subject`, `filename`
- **Content**: `content`, `text`, `body`, `description`
- **Author**: `author`, `creator`, `owner`
- **Date**: `date`, `created`, `timestamp`, `createdAt`

## 🛠️ Development

### Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server at `localhost:3000` |
| `npm run build` | Build for production (output to `dist/`) |
| `npm run preview` | Preview production build locally |
| `npm run type-check` | Run TypeScript type checking |

### Building for Production

```bash
npm run build
```

This creates an optimized build in the `dist/` directory ready for deployment.

## 🌐 Deployment

### Deploy to GitHub Pages

1. **Update the base path** in [`vite.config.ts`](vite.config.ts):
   ```typescript
   export default defineConfig({
     base: '/your-repo-name/',
     // ...
   });
   ```

2. **Build the project**:
   ```bash
   npm run build
   ```

3. **Deploy to GitHub Pages**:

   **Option A: Using GitHub Actions** (Recommended)

   Create `.github/workflows/deploy.yml`:
   ```yaml
   name: Deploy to GitHub Pages

   on:
     push:
       branches: [ main ]

   jobs:
     deploy:
       runs-on: ubuntu-latest
       steps:
         - uses: actions/checkout@v3
         - uses: actions/setup-node@v3
           with:
             node-version: '18'
         - run: npm ci
         - run: npm run build
         - uses: peaceiris/actions-gh-pages@v3
           with:
             github_token: ${{ secrets.GITHUB_TOKEN }}
             publish_dir: ./dist
   ```

   **Option B: Manual Deployment**
   ```bash
   # Install gh-pages
   npm install -D gh-pages

   # Deploy
   npx gh-pages -d dist
   ```

4. **Enable GitHub Pages**:
   - Go to repository **Settings** → **Pages**
   - Set source to `gh-pages` branch
   - Your site will be live at `https://[YOUR-USERNAME].github.io/courier_epstein_info/`

## 📂 Project Structure

```
courier_epstein_info/
├── src/
│   ├── main.ts          # Application entry point
│   ├── types.ts         # TypeScript type definitions
│   ├── parser.ts        # JSON parsing and data normalization
│   ├── api.ts           # API fetching and file handling
│   ├── ui.ts            # UI rendering and updates
│   └── styles.css       # Application styles
├── index.html           # HTML entry point
├── vite.config.ts       # Vite configuration
├── tsconfig.json        # TypeScript configuration
├── package.json         # Project dependencies
└── README.md           # This file
```

## 🔧 API Reference

### PinpointParser

```typescript
class PinpointParser {
  parseJSON(jsonString: string): ParseResult
  search(options: SearchOptions): Document[]
  filterByTags(tags: string[]): Document[]
  getAllTags(): string[]
  exportToJSON(): string
  exportFiltered(documents: Document[]): string
}
```

### PinpointAPI

```typescript
class PinpointAPI {
  fetchFromAPI(options: FetchOptions): Promise<string>
  readFile(file: File): Promise<string>
  validateJSON(jsonString: string): { valid: boolean; error?: string }
  generateSampleData(): string
}
```

### UIManager

```typescript
class UIManager {
  showLoading(message?: string): void
  showError(message: string): void
  showSuccess(message: string): void
  updateStats(stats: ParseResult['stats']): void
  renderDocuments(documents: Document[], message?: string): void
  downloadJSON(data: string, filename?: string): void
}
```

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit your changes: `git commit -m 'Add amazing feature'`
4. Push to the branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

### Development Guidelines

- Write type-safe TypeScript code
- Follow existing code style and conventions
- Add comments for complex logic
- Test thoroughly before submitting PR

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🔗 Resources

- **Google Pinpoint**: [journaliststudio.google.com/pinpoint](https://journaliststudio.google.com/pinpoint)
- **Collection URL**: `https://journaliststudio.google.com/pinpoint/search?collection=092314e384a58618`
- **TypeScript Documentation**: [typescriptlang.org](https://www.typescriptlang.org/)
- **Vite Documentation**: [vitejs.dev](https://vitejs.dev/)

## ⚠️ Important Notes

- **Authentication**: Google Pinpoint requires authentication and does not provide a public API. This tool is designed to work with exported JSON data.
- **CORS Restrictions**: Direct API calls to Pinpoint from browsers are blocked due to CORS policies.
- **Data Privacy**: All data processing happens locally in your browser. No data is sent to external servers.

## 🐛 Troubleshooting

### Issue: API fetch fails with CORS error

**Solution**: Google Pinpoint blocks direct browser access. Export your data from Pinpoint and use the "Manual JSON Input" or "File Upload" options instead.

### Issue: JSON parsing fails

**Solution**: Ensure your JSON is valid. Use the built-in sample data as a reference format. The parser supports flexible formats but requires valid JSON syntax.

### Issue: Build fails

**Solution**: Ensure you're using Node.js 18.x or higher and all dependencies are installed:
```bash
rm -rf node_modules package-lock.json
npm install
npm run build
```

---

<div align="center">

**Built with ❤️ using TypeScript and Vite**

[Report Bug](https://github.com/[YOUR-USERNAME]/courier_epstein_info/issues) · [Request Feature](https://github.com/[YOUR-USERNAME]/courier_epstein_info/issues)

</div>
