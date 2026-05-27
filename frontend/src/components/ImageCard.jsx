import React, { useState } from 'react';
import { Copy, Trash, Download, Eye, Check, Calendar, HardDrive } from 'lucide-react';

const ImageCard = ({ image, onImageDelete, onImageZoom, API_BASE_URL }) => {
  const [copied, setCopied] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Full URL helper
  const imageUrl = `${API_BASE_URL}/${image.path}`;

  // Date Formatter helper
  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  // Bytes Formatter helper
  const formatBytes = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // Handle URL copying
  const handleCopyLink = async (e) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(imageUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  // Handle direct file download
  const handleDownload = async (e) => {
    e.stopPropagation();
    try {
      const response = await fetch(imageUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = image.originalName || image.filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      // Fallback: Open in new window if fetch fails due to CORS/Network
      window.open(imageUrl, '_blank');
    }
  };

  // Handle image deletion
  const handleDelete = async (e) => {
    e.stopPropagation();
    if (!window.confirm('Are you sure you want to permanently delete this image?')) return;
    
    setIsDeleting(true);
    try {
      const res = await fetch(`${API_BASE_URL}/images/${image._id}`, {
        method: 'DELETE'
      });
      const data = await res.json();
      
      if (data.success) {
        if (onImageDelete) {
          onImageDelete(image._id);
        }
      } else {
        alert(data.message || 'Failed to delete the image.');
        setIsDeleting(false);
      }
    } catch (err) {
      console.error('Delete error:', err);
      alert('Failed to connect to backend server to delete the image.');
      setIsDeleting(false);
    }
  };

  return (
    <div className="image-card">
      {/* Visual media zone */}
      <div className="card-media-wrapper" onClick={() => onImageZoom(imageUrl, image.originalName)}>
        <img src={imageUrl} alt={image.originalName} className="card-image" loading="lazy" />
        <div className="card-overlay">
          <div className="overlay-details">
            <span className="overlay-name">{image.originalName}</span>
            <span className="overlay-size">{formatBytes(image.size)}</span>
          </div>
        </div>
      </div>

      {/* Metadata card details */}
      <div className="card-info">
        <div className="info-meta">
          <div className="info-title" title={image.originalName}>
            {image.originalName}
          </div>
          <div className="info-row">
            <span className="info-row-item" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Calendar size={12} /> {formatDate(image.createdAt)}
            </span>
            <span className="tag">{image.mimeType.split('/')[1].toUpperCase()}</span>
          </div>
          <div className="info-row" style={{ marginTop: '2px' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <HardDrive size={12} /> {formatBytes(image.size)}
            </span>
          </div>
        </div>

        {/* Dashboard Actions */}
        <div className="card-actions">
          <button 
            className="action-icon-btn" 
            onClick={() => onImageZoom(imageUrl, image.originalName)}
            title="Preview Image"
          >
            <Eye size={16} />
          </button>
          
          <button 
            className={`action-icon-btn ${copied ? 'copied' : ''}`}
            onClick={handleCopyLink}
            title={copied ? "Copied!" : "Copy Link"}
          >
            {copied ? <Check size={16} /> : <Copy size={16} />}
          </button>
          
          <button 
            className="action-icon-btn" 
            onClick={handleDownload}
            title="Download Original"
          >
            <Download size={16} />
          </button>
          
          <button 
            className="action-icon-btn btn-delete" 
            onClick={handleDelete}
            disabled={isDeleting}
            title="Delete Image"
          >
            <Trash size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ImageCard;
