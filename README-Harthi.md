# BoltLink ⚡ — Your Links. At The Speed of Light.

BoltLink is a full-stack, speed-optimized URL shortener application. It is built using a React frontend styled with custom Tailwind CSS configurations, an Express.js backend API, and MongoDB data storage.

## Features
- **Secure Authentication**: JWT token access with bcryptjs password hashing.
- **Shorten Engine**: Generate custom aliases or random 6-character unique codes using `nanoid`.
- **Link Controls**: Expire routes automatically on a specified date.
- **Security Gates**: Guard redirections with password requirements or self-destructing one-time settings.
- **Automated Health checks**: Check if links are active, slow (response > 2000ms), or dead via a node-fetch ping engine.
- **Printable QR Codes**: Generate mobile-tested QR codes with high-contrast margins and custom download PNG tools.
- **Bulk Import**: Drag-and-drop CSV spreadsheets to shorten up to 100 links in a single operation.
- **Detailed Analytics**: Aggregate clicks over a 30-day AreaChart, browser PieCharts, device BarCharts, and list geographical visitor locations.

## UI Libraries Used
- **Tailwind CSS**: Styling and layout grids.
- **Recharts**: Rendering history, device, and browser share graphs.
- **React Hot Toast**: Action alerts and popup status indicators.
- **React Dropzone**: Drag-and-drop file upload.
- **Date Fns**: Easy date manipulations.
- **Lucide React**: Vector layouts icons library.
- **Space Grotesk**: Modern typography loaded from Google Fonts.

---

## Setup & Running

### Prerequisites
- Node.js installed (v18+ recommended)
- MongoDB running locally at `mongodb://localhost:27017`

### 1. Backend Server Setup
From the root workspace folder:
```bash
cd server
npm install
npm start
```
The server will connect to MongoDB and start listening on port `5000` (resolvable at `0.0.0.0` for local network access).

### 2. Frontend Client Setup
From the root workspace folder in a new terminal:
```bash
cd client
npm install --legacy-peer-deps
npm run dev
```
The client dashboard will compile and open at:
**http://localhost:5174**

---

## Technical Details & Architecture

### Redirection Flow
`React Client (5174)` ➔ `Express Router (5000)` ➔ `MongoDB (27017)`

The redirection path `http://YOUR_IP:5000/api/url/r/:shortCode` automatically captures user agent data (browsers, devices), queries geo-location from `ip-api.com`, logs clicks, and redirects the request via a `302 redirect` to the target destination.

### Assumptions
- Local MongoDB runs on default port `27017`.
- The redirection server runs on port `5000`.
- One-time links are deleted or blocked from access upon the first click event.
- Health checker runs pings on demand.
- CSV imports are capped at 100 rows per file.
- Country geoloc matches are resolved using `ip-api.com`.

---
*This project is a submission for the hackathon hosted by [Katomaran](https://katomaran.com).*
