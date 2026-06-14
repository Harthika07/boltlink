# BoltLink ⚡ — Your Links. At The Speed of Light.

> Full-stack URL shortener with password protection,
> self-destruct links, bulk CSV upload, geolocation 
> analytics, QR codes and deep analytics dashboard.

## Features
- JWT Authentication (register/login)
- URL Shortening with unique short codes
- Custom alias support
- Password protected links
- One-time self-destruct links
- Link health checker
- QR code generation (mobile scan tested)
- Expiry dates for links
- Edit destination URL
- Bulk URL shortening via CSV upload
- 30-day click analytics with charts
- Browser/device/country breakdown
- Public stats page (no login needed)
- Smart preview page before redirect

## Tech Stack
- Frontend: React
- Backend: Node.js with Express.js
- Database: MongoDB with Mongoose
- Authentication: JWT + bcryptjs

## UI Libraries Used
- Tailwind CSS - utility-first CSS framework
- recharts - analytics charts
- react-hot-toast - toast notifications
- react-dropzone - drag and drop CSV upload
- date-fns - date formatting
- lucide-react - icons library
- Space Grotesk - Google Font typography

## Setup Instructions

### Prerequisites
- Node.js v18 or higher
- MongoDB running locally

### Backend Setup
1. cd server
2. npm install
3. Create .env file with variables above
4. npm start
Expected: Server running on port 5000
Expected: MongoDB connected successfully

### Frontend Setup
1. cd client
2. npm install --legacy-peer-deps
3. npm run dev
Expected: Local: http://localhost:5174

## Open Your App
http://localhost:5174

## Assumptions Made
- MongoDB running on localhost port 27017
- QR codes encode full server redirect URL
- One-time links permanently expire after 
  first successful click
- Health check pings destination from server
- CSV bulk upload supports max 100 URLs
- Country detection uses ip-api.com free API
- Preview page shown for password-protected links

## Architecture Diagram
React SPA (port 5174)
     ↓ REST API calls
Express Server (port 5000)
     ↓ Mongoose ODM
MongoDB Database (port 27017)

Flow:
User → BoltLink Frontend
     → Express REST API
     → MongoDB (store/retrieve)
     → Server-side redirect (click tracking)
     → Original destination URL

## AI Planning Document
### Planning Steps
1. Analyzed requirements and mandatory features
2. Designed MongoDB schema for users/urls/clicks
3. Planned REST API endpoints
4. Designed React component hierarchy
5. Implemented JWT auth flow
6. Added bonus features on top

## Video Demo
## Video Demo
https://www.loom.com/share/b6fa2a122fbf49aab0815dd32a367c33
---
This project is a part of a hackathon run by 
https://katomaran.com
