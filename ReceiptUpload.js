import React, { useState } from 'react';
import './ReceiptUpload.css';
import { uploadReceipt } from '../services/expenseService';

function ReceiptUpload({ onExpenseAdded }) {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      if (!selectedFile.type.startsWith('image/')) {
        setError('Please select an image file');
        return;
      }
      setFile(selectedFile);
      setError('');
      setSuccess('');
      
      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result);
      };
      reader.readAsDataURL(selectedFile);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      setError('Please select a file');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await uploadReceipt(file);
      
      // uploadReceipt already returns response.data, so response is the data object
      if (response) {
        if (response.warning) {
          setSuccess(response.message || 'Receipt uploaded successfully!');
          // Show warning but still consider it a success
          setTimeout(() => {
            alert('Note: OCR was not available. The receipt was saved but you may need to manually update the expense details.');
          }, 500);
        } else {
          setSuccess(response.message || 'Receipt processed successfully!');
        }
      } else {
        // Fallback if response structure is different
        setSuccess('Receipt uploaded successfully!');
      }
      
      setFile(null);
      setPreview(null);
      onExpenseAdded();
      
      // Reset file input
      e.target.reset();
    } catch (error) {
      console.error('Error uploading receipt:', error);
      let errorMessage = 'Failed to process receipt. Please try again.';
      
      if (error.response?.data) {
        errorMessage = error.response.data.error || errorMessage;
        if (error.response.data.details) {
          errorMessage += ` (${error.response.data.details})`;
        }
        if (error.response.data.cause) {
          console.error('Root cause:', error.response.data.cause);
        }
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="receipt-upload-container">
      <h2>Upload Receipt</h2>
      <p className="upload-description">
        Upload a receipt image and we'll automatically extract expense information using OCR.
      </p>

      <form onSubmit={handleSubmit} className="upload-form">
        {error && <div className="error-message">{error}</div>}
        {success && <div className="success-message">{success}</div>}

        <div className="file-input-wrapper">
          <input
            type="file"
            id="receipt-file"
            accept="image/*"
            onChange={handleFileChange}
            className="file-input"
          />
          <label htmlFor="receipt-file" className="file-label">
            {file ? file.name : 'Choose Receipt Image'}
          </label>
        </div>

        {preview && (
          <div className="preview-container">
            <img src={preview} alt="Receipt preview" className="preview-image" />
          </div>
        )}

        <button
          type="submit"
          className="btn-upload"
          disabled={loading || !file}
        >
          {loading ? 'Processing...' : 'Upload & Process Receipt'}
        </button>
      </form>

      <div className="upload-tips">
        <h3>Tips for best results:</h3>
        <ul>
          <li>Use clear, well-lit images</li>
          <li>Ensure text is readable and not blurry</li>
          <li>Include the full receipt in the image</li>
          <li>Supported formats: JPG, PNG, GIF</li>
        </ul>
      </div>
    </div>
  );
}

export default ReceiptUpload;

