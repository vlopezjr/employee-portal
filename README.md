# Employee Portal

A Next.js employee portal application for Case Parts Company that integrates with the existing API service.

## Project Structure

- **Frontend**: Next.js 16+ application (App Router) in the root directory
- **API Integration**: Direct integration with existing API at `https://mydev.caseparts.com/core/api/`

## Prerequisites

- Node.js 18+ and npm
- Access to the existing Case Parts API service
- API Key for authentication

## Setup Instructions

### 1. Install Dependencies

Install frontend dependencies:
```bash
npm install
```

### 2. Configure Environment Variables

Create a `.env.local` file in the root directory:
```env
NEXT_PUBLIC_API_URL=https://mydev.caseparts.com/core/api
NEXT_PUBLIC_API_KEY=your_api_key_here
```

**Note**: If you prefer to keep the API key server-side only for security, you can use Next.js API routes as a proxy (see CORS section below).

### 3. Run the Application

Start the development server:
```bash
npm run dev
```

The application will be available at:
- Frontend: http://localhost:3000

## Features

- **Authentication**: JWT-based login system using existing API
- **User Rights**: Parses and manages user permissions from JWT token
- **Navigation Tree**: Collapsible navigation menu with categories (IT Tools, Sales, Benefits, Tools)
- **Dashboard**: Main landing page with multiple information panels
- **Holiday Schedule**: View 2025 holiday schedule
- **Employee Manager**: Employee management interface
- **Shipping Stats**: Shipping statistics by location (MPK, STL, SEA)
- **CSR Stats**: Top 3 CSR performers by location

## API Integration

The application integrates with the existing API service:

- **Base URL**: `https://mydev.caseparts.com/core/api/`
- **Login Endpoint**: `/authenticate/login` (requires API Key)
- **Data Endpoints**:
  - `/employee/users` - Employee/user data
  - `/employee/holidays` - Holiday schedule
  - `/employee/shipping-stats` - Shipping statistics
  - `/employee/csr-stats` - CSR statistics

### JWT Token Structure

The JWT token contains:
- User information (UserId, UserName, NickName)
- User rights/permissions as a comma-separated string
- Token expiration and issuer information

## Development

- Frontend uses CSS Modules for styling
- JWT tokens are stored in localStorage
- Authentication state is managed via React Context API
- All API calls include JWT token in Authorization header
- User rights are parsed from JWT and available throughout the app

## CORS Handling

If the existing API blocks CORS requests from the browser, you can create a Next.js API route proxy:

1. Create `app/api/proxy/[...path]/route.js`
2. Forward requests to the existing API with proper headers
3. Keep API key server-side only

## Notes

- The application decodes JWT tokens to extract user rights and permissions
- Employee data within the JWT is a JSON string that requires double parsing
- All API endpoints require authentication via JWT token
- The application is designed to match the original ASP.NET portal design
