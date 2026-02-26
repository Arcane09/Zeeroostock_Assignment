# Environment Setup Guide

## 📍 Where to Create `.env` File

Create the `.env` file in the **root directory** of your project:

```
D:\zeroostocks_Tasks\
├── .env                    ← CREATE HERE (root directory)
├── backend/
├── frontend/
├── package.json
└── README.md
```

## 🚀 Quick Setup Steps

### Step 1: Create `.env` File

1. In the root directory (`D:\zeroostocks_Tasks\`), create a new file named `.env`
2. Copy the contents from `.env.example` (or use the template below)

### Step 2: Configure MongoDB Connection

Choose **ONE** of these options:

#### Option A: Local MongoDB (Recommended for Development)

If you have MongoDB installed locally:

```env
MONGODB_URI=mongodb://localhost:27017/inventory_db
```

**Make sure MongoDB is running:**
- Windows: Check if MongoDB service is running in Services
- Or start manually: `mongod` in a terminal

#### Option B: MongoDB Atlas (Cloud)

If you're using MongoDB Atlas (free tier available):

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a cluster (free tier is fine)
3. Get your connection string
4. Replace `username`, `password`, and `cluster` in the connection string

```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/inventory_db?retryWrites=true&w=majority
```

#### Option C: Local MongoDB with Authentication

If your local MongoDB requires username/password:

```env
MONGODB_URI=mongodb://username:password@localhost:27017/inventory_db?authSource=admin
```

### Step 3: Configure Other Settings

```env
# Server port (default: 4000)
PORT=4000

# Environment (development/production)
NODE_ENV=development

# Frontend URL (Vite default port is 5173)
CLIENT_ORIGIN=http://localhost:5173
```

## 📝 Complete `.env` File Template

Copy this into your `.env` file:

```env
# Server Configuration
PORT=4000
NODE_ENV=development

# MongoDB Configuration
# For local MongoDB:
MONGODB_URI=mongodb://localhost:27017/inventory_db

# For MongoDB Atlas (uncomment and replace with your connection string):
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/inventory_db?retryWrites=true&w=majority

# CORS Configuration
CLIENT_ORIGIN=http://localhost:5173
```

## ✅ Verification

After creating `.env`, verify it works:

1. **Start MongoDB** (if using local):
   ```bash
   # Check if MongoDB is running
   # Windows: Check Services or run mongod
   ```

2. **Test the connection**:
   ```bash
   npm run seed
   ```
   
   If successful, you'll see: `Database seeded successfully.`

3. **Start the server**:
   ```bash
   npm run dev:server
   ```
   
   You should see: `MongoDB connection has been established successfully.`

## 🔒 Security Notes

- **NEVER commit `.env` to Git** - it contains sensitive information
- The `.gitignore` file already excludes `.env` from version control
- Use `.env.example` as a template (this file CAN be committed)

## 🐛 Troubleshooting

### MongoDB Connection Failed

**Error:** `Unable to connect to MongoDB`

**Solutions:**
1. Check if MongoDB is running:
   - Windows: Open Services → Find "MongoDB" → Start if stopped
   - Or run `mongod` in terminal

2. Verify connection string:
   - Check `MONGODB_URI` in `.env`
   - For Atlas: Make sure IP is whitelisted in Atlas dashboard

3. Check MongoDB port:
   - Default is `27017`
   - Verify with: `netstat -an | findstr 27017` (Windows)

### Port Already in Use

**Error:** `Port 4000 is already in use`

**Solution:**
- Change `PORT=4000` to a different port (e.g., `PORT=4001`)
- Update `CLIENT_ORIGIN` if needed

### CORS Error

**Error:** Frontend can't connect to backend

**Solution:**
- Verify `CLIENT_ORIGIN` in `.env` matches your frontend URL
- Default Vite port is `5173`
- If frontend runs on different port, update `CLIENT_ORIGIN`

## 📚 Additional Resources

- [MongoDB Installation Guide](https://www.mongodb.com/docs/manual/installation/)
- [MongoDB Atlas Setup](https://www.mongodb.com/docs/atlas/getting-started/)
- [dotenv Package Documentation](https://www.npmjs.com/package/dotenv)
