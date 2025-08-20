# Jira Analytics Frontend

A modern Next.js frontend application for the Jira Analytics system, built with TypeScript and Tailwind CSS.

## Features

- **File Upload Page**: Drag-and-drop CSV file upload with file mapping selection
- **Data Viewing Page**: Tabular data display with advanced filtering and pagination
- **Modern UI**: Clean, responsive design using Tailwind CSS
- **TypeScript**: Full type safety throughout the application
- **API Integration**: Seamless integration with the Node.js backend

## Tech Stack

- **Next.js 15**: React framework with App Router
- **TypeScript**: Type-safe development
- **Tailwind CSS**: Utility-first CSS framework
- **React Hook Form**: Form handling and validation
- **Axios**: HTTP client for API calls
- **Lucide React**: Beautiful icons

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- Backend server running on `http://localhost:3005`

### Installation

1. Navigate to the frontend directory:

   ```bash
   cd frontend
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Start the development server:

   ```bash
   npm run dev
   ```

4. Open [http://localhost:3005](http://localhost:3005) in your browser.

## Project Structure

```
frontend/
├── src/
│   ├── app/
│   │   ├── data/
│   │   │   └── page.tsx          # Data viewing page
│   │   ├── layout.tsx            # Root layout with navigation
│   │   ├── page.tsx              # File upload page
│   │   └── globals.css           # Global styles
│   ├── services/
│   │   └── api.ts                # API service layer
│   └── types/
│       └── index.ts              # TypeScript interfaces
├── public/                       # Static assets
└── package.json
```

## Pages

### Upload Files (`/`)

- File mapping dropdown selection
- Drag-and-drop CSV file upload
- File validation and error handling
- Success/error status messages

### Files History (`/data`)

- Tabular data display
- Advanced filtering options:
  - Project name search
  - Status filter
  - Date range selection
  - Description availability filter
- Pagination with configurable items per page
- Export functionality (placeholder)

## API Integration

The frontend communicates with the backend through the following endpoints:

- `POST /file/upload` - Upload CSV files
- `POST /allData/list` - Fetch data with filters and pagination
- `GET /` - Health check

## Environment Variables

Create a `.env.local` file in the frontend directory:

```env
NEXT_PUBLIC_API_URL=http://localhost:3005
PORT=3005
```

## Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

### Code Style

- TypeScript strict mode enabled
- ESLint configuration for code quality
- Prettier for code formatting (recommended)

## Deployment

The application can be deployed to any platform that supports Next.js:

- Vercel (recommended)
- Netlify
- AWS Amplify
- Self-hosted

## Contributing

1. Follow TypeScript best practices
2. Use Tailwind CSS for styling
3. Maintain type safety with proper interfaces
4. Test API integration thoroughly

## License

This project is part of the Jira Analytics system.
