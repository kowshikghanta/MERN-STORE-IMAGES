import React from 'react';
import { Image as ImageIcon } from 'lucide-react';
import ImageCard from './ImageCard';

const Gallery = ({ images, onImageDelete, onImageZoom, API_BASE_URL }) => {
  return (
    <div className="gallery-section">
      {/* Header bar with counter */}
      <div className="gallery-heading-bar">
        <h2 className="gallery-title">
          Uploaded Portal Gallery
        </h2>
        <span className="gallery-count">
          {images.length} {images.length === 1 ? 'image' : 'images'} total
        </span>
      </div>

      {/* Grid rendering */}
      {images.length === 0 ? (
        <div className="gallery-empty glass-panel">
          <ImageIcon className="empty-icon" size={64} strokeWidth={1} />
          <h3 className="empty-title">Gallery is currently empty</h3>
          <p className="empty-desc">
            Drag and drop images above, or browse your local files to upload them to the server registry.
          </p>
        </div>
      ) : (
        <div className="gallery-grid">
          {images.map((image) => (
            <ImageCard 
              key={image._id} 
              image={image} 
              onImageDelete={onImageDelete}
              onImageZoom={onImageZoom}
              API_BASE_URL={API_BASE_URL}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default Gallery;
