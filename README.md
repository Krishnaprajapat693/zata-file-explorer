# Zata S3 File Explorer

Professional-grade cloud file manager for Zata S3-compatible storage.

## Quick Start

### 1. Backend
```bash
cd server
cp .env.example .env    # Edit with your MongoDB URI and JWT secret
npm install
npm run dev             # Starts on port 5000
```

### 2. Frontend
```bash
cd client
npm install
npm run dev             # Starts on port 3000
```

### 3. Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)

## Features
- 🔐 Double-layer auth (Zata + JWT)
- 📁 Full file explorer with breadcrumb navigation
- ⬆️ Upload with drag-drop and progress bars
- 📥 Secure downloads via pre-signed URLs
- 👥 Sub-user management with RBAC
- 🛡️ IAM-style policy engine
- 📊 Activity logging
