import React, { useState, useRef } from 'react';
import { Upload, X, FileImage, AlertCircle, CheckCircle2 } from 'lucide-react';

const Uploader = ({ onUploadSuccess, API_BASE_URL }) => {
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  
  const fileInputRef = useRef(null);

  // File validator helper
  const validateFile = (file) => {
    setError(null);
    setSuccess(null);
    
    if (!file) return false;
    
    // Check MIME type
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      setError('Invalid file type. Only JPEG, PNG, GIF, and WEBP images are supported.');
      return false;
    }
    
    // Check file size (5MB = 5 * 1024 * 1024 bytes)
    const maxSizeBytes = 5 * 1024 * 1024;
    if (file.size > maxSizeBytes) {
      setError('File size too large. Maximum allowed size is 5MB.');
      return false;
    }
    
    return true;
  };

  // Handle Drag Events
  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  // Handle Drop
  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (validateFile(file)) {
        setSelectedFile(file);
        setPreviewUrl(URL.createObjectURL(file));
      }
    }
  };

  // Handle manual selection
  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (validateFile(file)) {
        setSelectedFile(file);
        setPreviewUrl(URL.createObjectURL(file));
      }
    }
  };

  // Clear preview and file
  const handleClear = () => {
    setSelectedFile(null);
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setPreviewUrl(null);
    setProgress(0);
    setError(null);
    setSuccess(null);
    setIsUploading(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Format bytes to human readable format
  const formatBytes = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // Perform Image Upload via XMLHttpRequest to support progress tracking
  const handleUpload = () => {
    if (!selectedFile) return;

    setIsUploading(true);
    setError(null);
    setSuccess(null);
    setProgress(0);

    const formData = new FormData();
    formData.append('image', selectedFile);

    const xhr = new XMLHttpRequest();
    
    // Set up request
    xhr.open('POST', `${API_BASE_URL}/images/upload`, true);
    
    // Track upload progress
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) {
        const percentComplete = Math.round((e.loaded / e.total) * 100);
        setProgress(percentComplete);
      }
    };
    
    // Success / Fail Callback
    xhr.onload = () => {
      setIsUploading(false);
      try {
        const response = JSON.parse(xhr.responseText);
        
        if (xhr.status >= 200 && xhr.status < 300) {
          setSuccess(response.message || 'Image uploaded successfully!');
          // Fire parent reload callback
          if (onUploadSuccess) {
            onUploadSuccess(response.data);
          }
          // Reset file state after a brief delay
          setTimeout(() => {
            handleClear();
          }, 1500);
        } else {
          setError(response.message || 'Failed to upload image. Please try again.');
        }
      } catch (err) {
        setError('Server response parsing failed.');
      }
    };
    
    // Error Callback
    xhr.onerror = () => {
      setIsUploading(false);
      setError('Network communication error. Verify backend server is running.');
    };
    
    // Send form data
    xhr.send(formData);
  };

  return (
    <div className="uploader-card glass-panel">
      <div 
        className={`drop-zone ${dragActive ? 'dragging' : ''}`}
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
        onClick={() => !isUploading && fileInputRef.current.click()}
      >
        <input 
          type="file" 
          ref={fileInputRef}
          className="file-input" 
          accept="image/*"
          onChange={handleFileChange}
          disabled={isUploading}
        />
        
        <div className="upload-icon-container">
          <Upload size={28} />
        </div>
        
        <div className="upload-prompt">
          Drag & drop your image here, or <span className="highlight">browse</span>
        </div>
        
        <div className="upload-specs">
          Supports JPEG, PNG, GIF, and WEBP formats<br />
          Maximum file size limit: 5MB
        </div>
      </div>

      {/* Selected file preview */}
      {selectedFile && previewUrl && (
        <div className="preview-wrapper">
          <div className="preview-container">
            <img src={previewUrl} alt="Thumbnail preview" className="preview-thumbnail" />
            <div className="preview-details">
              <span className="preview-name">{selectedFile.name}</span>
              <span className="preview-size">{formatBytes(selectedFile.size)}</span>
            </div>
            {!isUploading && (
              <button onClick={handleClear} className="remove-preview-btn" title="Remove image">
                <X size={18} />
              </button>
            )}
          </div>

          {/* Progress bar */}
          {isUploading && (
            <div className="progress-section">
              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${progress}%` }}></div>
              </div>
              <div className="progress-label">
                <span>Uploading...</span>
                <span>{progress}%</span>
              </div>
            </div>
          )}

          {/* Upload actions */}
          {!isUploading && (
            <div className="action-buttons">
              <button 
                onClick={handleUpload} 
                className="btn btn-primary"
                disabled={isUploading}
              >
                <FileImage size={18} /> Upload Image
              </button>
              <button 
                onClick={handleClear} 
                className="btn btn-secondary"
                disabled={isUploading}
              >
                Clear Selection
              </button>
            </div>
          )}
        </div>
      )}

      {/* Status banner */}
      {error && (
        <div className="alert-banner">
          <AlertCircle size={18} style={{ flexShrink: 0 }} />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="alert-banner success">
          <CheckCircle2 size={18} style={{ flexShrink: 0 }} />
          <span>{success}</span>
        </div>
      )}
    </div>
  );
};

export default Uploader;
