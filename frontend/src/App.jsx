import React, { useState, useEffect } from 'react';
import { Image as ImageIcon, Database, Info, X } from 'lucide-react';
import Uploader from './components/Uploader';
import Gallery from './components/Gallery';

const API_ROOT = 'http://localhost:5000';
const API_BASE_URL = `${API_ROOT}/api`;

function App() {
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [serverMode, setServerMode] = useState('Checking connectivity...');
  const [lightbox, setLightbox] = useState({ isOpen: false, url: '', caption: '' });

  // Fetch all images and server mode
  const fetchData = async () => {
    try {
      // Get health and database mode
      const healthRes = await fetch(`${API_BASE_URL}/health`);
      if (healthRes.ok) {
        const healthData = await healthRes.json();
        setServerMode(healthData.database);
      } else {
        setServerMode('Offline');
      }

      // Get images
      const imagesRes = await fetch(`${API_BASE_URL}/images`);
      if (imagesRes.ok) {
        const imagesData = await imagesRes.json();
        setImages(imagesData.data);
      }
    } catch (err) {
      console.error('Initial fetch failed:', err);
      setServerMode('Server Offline');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Sync state when file is uploaded
  const handleUploadSuccess = (newImage) => {
    setImages((prevImages) => [newImage, ...prevImages]);
  };

  // Sync state when file is deleted
  const handleImageDelete = (deletedId) => {
    setImages((prevImages) => prevImages.filter((img) => img._id !== deletedId));
  };

  // Trigger modal lightbox view
  const handleImageZoom = (url, caption) => {
    setLightbox({ isOpen: true, url, caption });
  };

  // Close lightbox
  const handleCloseLightbox = () => {
    setLightbox({ isOpen: false, url: '', caption: '' });
  };

  return (
    <div className="app-container">
      {/* App Header */}
      <header className="app-header">
        <div className="logo-area">
          <ImageIcon className="logo-icon" size={36} />
          <span>IMAGO</span>
        </div>
        <p className="app-subtitle">
          A secure, high-fidelity MERN Stack portal to upload, preview, catalog, and archive media files instantly.
        </p>
        
        {/* Connection status badge */}
        <div className="status-badge">
          <div className="status-dot"></div>
          <Database size={12} style={{ marginLeft: '4px', marginRight: '4px' }} />
          <span>Active Storage: <strong>{serverMode}</strong></span>
        </div>
      </header>

      {/* Main Drag & Drop Section */}
      <main style={{ display: 'flex', flexDirection: 'column', gap: '3rem' }}>
        <Uploader onUploadSuccess={handleUploadSuccess} API_BASE_URL={API_BASE_URL} />
        
        {/* Loading Indicator */}
        {loading ? (
          <div style={{ textAlignment: 'center', padding: '3rem', color: '#9ca3af' }}>
            Retrieving server data...
          </div>
        ) : (
          <Gallery 
            images={images} 
            onImageDelete={handleImageDelete} 
            onImageZoom={handleImageZoom}
            API_BASE_URL={API_ROOT}
          />
        )}
      </main>

      {/* Glassmorphic Lightbox overlay */}
      {lightbox.isOpen && (
        <div className="lightbox-overlay" onClick={handleCloseLightbox}>
          <div className="lightbox-content" onClick={(e) => e.stopPropagation()}>
            <button className="lightbox-close" onClick={handleCloseLightbox} title="Close Preview">
              <X size={20} />
            </button>
            <img src={lightbox.url} alt={lightbox.caption} className="lightbox-image" />
            <div className="lightbox-caption">{lightbox.caption}</div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
