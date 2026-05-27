# Imago Portal - MERN Stack Image Upload & Storage System

Imago Portal is a premium, high-fidelity media management dashboard built using the MERN stack (MongoDB, Express, React, Node.js). Designed for maximum performance, robustness, and visual elegance, it features a glassmorphic dark-theme UI, instant drag-and-drop file uploader, real-time upload progress, file validation filters, and a versatile storage failover mechanism.

---

## 🌟 Key Features

*   **Premium Glassmorphic Dark UI**: Custom design system styled entirely in vanilla CSS using vibrant color tokens, sleek hover micro-interactions, responsive flex/grid masonry overlays, and smooth transition animations.
*   **Dual-Database Hybrid Storage**:
    *   **MongoDB Mode**: Saves metadata safely to MongoDB collections using standard Mongoose models when `MONGO_URI` is provided in `.env`.
    *   **Zero-Setup Local Failover**: If no connection string is supplied, the server automatically fails over to write metadata to a local JSON file registry database (`data/registry.json`), ensuring **zero-friction instant run** out of the box.
*   **Secure File Ingestion (Multer)**:
    *   **Strict Format Filtering**: Rejects any non-image uploads (JPEG, PNG, GIF, and WEBP only) directly at the middleware layer.
    *   **Size Protection**: Hard limit of 5MB per upload to block heavy resource exhaustion.
    *   **Anti-Collision Naming**: Salting files using hash-timestamps to prevent naming collisions.
*   **Interactive File Uploader**:
    *   Drag-and-drop zones with active drop indicators.
    *   Pre-upload validation warnings (checks size and extension on-the-fly before sending a request).
    *   Real-time progress percentage bar driven by custom `XMLHttpRequest` progress events.
*   **Unified Media Dashboard Gallery**:
    *   Grid preview layout with tags indicating file format.
    *   Full-screen lightbox viewer modal.
    *   One-click URL copying to the system clipboard (with active success feedback).
    *   Direct physical downloading button (reconstructed via client-side blobs to bypass standard browser image opening actions).
    *   Integrated deletion triggers updating the dashboard immediately.

---

## 🛠️ Technology Stack

1.  **Frontend**: React (v18) + Vite + Custom Vanilla CSS + Lucide React Icons
2.  **Backend**: Node.js + Express + Multer (file handling) + Mongoose / File-system Fallback
3.  **Database**: MongoDB (Production) / Custom JSON registry database (Failover mode)

---

## ⚙️ Project Structure

```
Task 3/
├── backend/
│   ├── config/
│   │   └── db.js            # Database connector (Mongoose)
│   ├── controllers/
│   │   └── imageController.js # CRUD upload/delete route handlers
│   ├── middleware/
│   │   └── upload.js        # Multer security rules & storage config
│   ├── models/
│   │   └── Image.js         # Mongoose schema
│   ├── data/
│   │   └── registry.json    # JSON fallback registry (auto-created)
│   ├── uploads/             # Image repository directory (auto-created)
│   ├── .env                 # Port & Database variables
│   └── server.js            # Main Express application bootstrap
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Gallery.jsx  # Grid portal displaying uploads
│   │   │   ├── ImageCard.jsx# Metadata card and action handles
│   │   │   └── Uploader.jsx # Drag-and-drop interface with progress
│   │   ├── App.jsx          # Sync manager and lightbox handler
│   │   ├── App.css          # Vanilla HSL dark-mode CSS variables
│   │   └── main.jsx
│   ├── index.html           # Font loads & SVG icon loader
│   └── vite.config.js       # Vite configuration (port 3000)
├── package.json             # Root monorepo coordinator
└── README.md                # Documentation guide
```

---

## 🚀 Quick Setup & Run Instructions

To run this application locally, you only need to run a single setup command and a single launch command from the project root!

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed (v16.0.0 or higher recommended).

### Step 1: Install All Dependencies
Open your terminal inside the root `Task 3/` directory and run:
```bash
npm run install-all
```
This utility script installs the dependency tree for the **root manager**, the **Express backend**, and the **Vite frontend** sequentially in one go.

### Step 2: Set Up Environment Variables (Optional)
A preconfigured `.env` is already created inside the `/backend` folder. By default, it operates in **Local Failover Mode** (requiring zero configuration).

If you wish to test MongoDB connection:
1. Open [backend/.env](file:///d:/MERN%20STACK%20FINAL%20PROJECT/Task%203/backend/.env)
2. Enter your MongoDB connection URI:
   ```env
   PORT=5000
   MONGO_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/imago_db
   ```

### Step 3: Run the Application Concurrently
Start both frontend and backend development instances at once by executing the following command in the project root:
```bash
npm run dev
```

*   **Vite Frontend Dev Portal**: [http://localhost:3000](http://localhost:3000)
*   **Express Backend API**: [http://localhost:5000](http://localhost:5000)
*   **Backend API Health status**: [http://localhost:5000/api/health](http://localhost:5000/api/health)

---

## 📡 API Documentation & Endpoints

### 1. Upload Image
*   **Method**: `POST`
*   **Path**: `/api/images/upload`
*   **Content-Type**: `multipart/form-data`
*   **Form Param**: `image` (Key) - Binary image file
*   **Validation Rules**: Format must be JPEG, PNG, GIF, or WEBP; size must be $\le$ 5MB.
*   **Success Response** (`201 Created`):
    ```json
    {
      "success": true,
      "message": "Image uploaded successfully!",
      "data": {
        "_id": "644ad857a22e861d850d5abc",
        "originalName": "vacation-scenery.png",
        "filename": "vacationscenery-1682692183419-583920.png",
        "path": "uploads/vacationscenery-1682692183419-583920.png",
        "size": 1824903,
        "mimeType": "image/png",
        "createdAt": "2026-05-27T04:15:00.000Z"
      }
    }
    ```

### 2. Retrieve All Images
*   **Method**: `GET`
*   **Path**: `/api/images`
*   **Description**: Retrieves metadata for all images in the database sorted newest first.
*   **Success Response** (`200 OK`):
    ```json
    {
      "success": true,
      "count": 1,
      "data": [
        {
          "_id": "644ad857a22e861d850d5abc",
          "originalName": "vacation-scenery.png",
          "filename": "vacationscenery-1682692183419-583920.png",
          "path": "uploads/vacationscenery-1682692183419-583920.png",
          "size": 1824903,
          "mimeType": "image/png",
          "createdAt": "2026-05-27T04:15:00.000Z"
        }
      ]
    }
    ```

### 3. Delete Image
*   **Method**: `DELETE`
*   **Path**: `/api/images/:id`
*   **Description**: Removes the image record from the database (MongoDB or local JSON registry) and unlinks (deletes) the physical file from the server's `./uploads` folder.
*   **Success Response** (`200 OK`):
    ```json
    {
      "success": true,
      "message": "Image and metadata deleted successfully"
    }
    ```

### 4. Health Check
*   **Method**: `GET`
*   **Path**: `/api/health`
*   **Description**: Returns active server system state and indicates whether the application is running in MongoDB database mode or Local JSON database failover.
*   **Success Response** (`200 OK`):
    ```json
    {
      "status": "ok",
      "database": "Local JSON Registry", // or "MongoDB"
      "timestamp": "2026-05-27T04:16:00.000Z"
    }
    ```
