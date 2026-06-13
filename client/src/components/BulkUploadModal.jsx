import React, { useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { bulkShortenUrls } from '../utils/api';
import { X, Upload, Download, FileSpreadsheet, AlertCircle, CheckCircle, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

const BulkUploadModal = ({ isOpen, onClose, onUploadSuccess }) => {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState([]);

  const onDrop = (acceptedFiles) => {
    if (acceptedFiles.length > 0) {
      setFile(acceptedFiles[0]);
      setResults([]);
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'text/csv': ['.csv']
    },
    multiple: false
  });

  if (!isOpen) return null;

  const handleUpload = async () => {
    if (!file) {
      return toast.error('Please select or drop a CSV file first');
    }

    try {
      setLoading(true);
      const data = await bulkShortenUrls(file);
      setResults(data);
      toast.success('CSV processed successfully!');
      if (onUploadSuccess) {
        onUploadSuccess();
      }
    } catch (err) {
      console.error(err);
      const errMsg = err.response?.data?.message || 'Failed to process CSV file';
      toast.error(errMsg);
    } finally {
      setLoading(false);
    }
  };

  // Generate Sample CSV content download trigger
  const handleDownloadTemplate = () => {
    const csvContent = 
      'originalUrl,customAlias,expiryDate,password,isOneTime\n' +
      'https://github.com,github-home,2026-12-31,gitpass,false\n' +
      'https://google.com,,2026-12-31,,true\n' +
      'https://wikipedia.org,wiki-home,,,false';
      
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'boltlink_bulk_template.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleClose = () => {
    setFile(null);
    setResults([]);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
      {/* Modal Box */}
      <div className="w-full max-w-2xl bg-cardBg border border-electricBlue/40 p-6 relative my-8">
        <button
          onClick={handleClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-hotPink transition-colors duration-300 cursor-pointer"
        >
          <X size={20} />
        </button>

        <h3 className="text-xl font-bold font-spaceGrotesk text-white mb-2 tracking-wide uppercase">
          Bulk Shorten URLs
        </h3>
        <p className="text-xs font-spaceGrotesk text-gray-400 mb-6">
          Upload a CSV file containing up to 100 URLs to shorten them instantly.
        </p>

        {/* Instructions */}
        <div className="bg-[#0c0c0c] border border-gray-800 p-4 mb-6 font-spaceGrotesk space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold text-electricBlue uppercase tracking-wider">
              CSV Header Format Instructions:
            </h4>
            <button
              onClick={handleDownloadTemplate}
              className="flex items-center space-x-1.5 text-xs text-hotPink hover:underline"
            >
              <Download size={12} />
              <span>Download CSV Template</span>
            </button>
          </div>
          <p className="text-[11px] text-gray-400 leading-relaxed">
            Your CSV file must include headers matching this scheme:
            <code className="block mt-1.5 p-1 bg-[#151515] text-white select-all text-center">
              originalUrl,customAlias,expiryDate,password,isOneTime
            </code>
          </p>
          <ul className="list-disc pl-4 text-[10px] text-gray-500 space-y-1">
            <li><span className="text-gray-400">originalUrl</span>: Required. Must include http:// or https://</li>
            <li><span className="text-gray-400">customAlias</span>: Optional. Custom letters/numbers, unique</li>
            <li><span className="text-gray-400">expiryDate</span>: Optional. Format: YYYY-MM-DD</li>
            <li><span className="text-gray-400">password</span>: Optional. Password protection check</li>
            <li><span className="text-gray-400">isOneTime</span>: Optional. True/False (destroys link on first click)</li>
          </ul>
        </div>

        {/* Dropzone Area */}
        <div
          {...getRootProps()}
          className={`border-2 border-dashed p-8 text-center cursor-pointer transition-all duration-300 ${
            isDragActive
              ? 'border-hotPink bg-hotPink/5 shadow-neonPink'
              : file
              ? 'border-electricBlue bg-[#0f0f0f]'
              : 'border-gray-800 hover:border-electricBlue/60 hover:bg-[#0c0c0c]'
          }`}
        >
          <input {...getInputProps()} />
          <div className="flex flex-col items-center space-y-3">
            {file ? (
              <FileSpreadsheet className="text-electricBlue animate-bounce" size={40} />
            ) : (
              <Upload className="text-gray-400" size={40} />
            )}
            {file ? (
              <div>
                <p className="text-sm font-bold font-spaceGrotesk text-white">{file.name}</p>
                <p className="text-xs text-gray-500 mt-1">{(file.size / 1024).toFixed(2)} KB</p>
              </div>
            ) : (
              <div>
                <p className="text-sm font-bold font-spaceGrotesk text-gray-300">
                  {isDragActive ? 'Drop your CSV here' : 'Drag & Drop CSV file here'}
                </p>
                <p className="text-xs text-gray-500 mt-1">or click to browse local folders</p>
              </div>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-end space-x-4 mt-6">
          <button
            onClick={handleClose}
            disabled={loading}
            className="px-5 py-2.5 border border-gray-700 text-gray-400 hover:text-white font-spaceGrotesk font-bold text-sm transition-colors duration-300 cursor-pointer"
          >
            Close
          </button>
          <button
            onClick={handleUpload}
            disabled={loading || !file}
            className="flex items-center space-x-2 bg-electricBlue text-black hover:shadow-neonBlue font-spaceGrotesk font-bold px-6 py-2.5 text-sm transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="animate-spin" size={16} />
                <span>Processing CSV...</span>
              </>
            ) : (
              <>
                <Upload size={16} />
                <span>Upload & Process</span>
              </>
            )}
          </button>
        </div>

        {/* Results Section */}
        {results.length > 0 && (
          <div className="mt-8 border-t border-gray-800 pt-6">
            <h4 className="text-sm font-bold font-spaceGrotesk text-white mb-4 uppercase tracking-wider">
              Import Results ({results.filter(r => r.success).length} Success, {results.filter(r => !r.success).length} Failed)
            </h4>
            <div className="max-h-60 overflow-y-auto border border-gray-800 bg-[#070707] font-spaceGrotesk">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-[#111111] border-b border-gray-800 text-gray-400">
                    <th className="p-3">Original URL</th>
                    <th className="p-3">Result Short URL</th>
                    <th className="p-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-900">
                  {results.map((res, index) => (
                    <tr key={index} className="hover:bg-white/5 transition-colors">
                      <td className="p-3 max-w-[200px] truncate text-gray-300" title={res.originalUrl}>
                        {res.originalUrl || 'N/A'}
                      </td>
                      <td className="p-3 text-electricBlue select-all">
                        {res.success ? res.shortUrl : '-'}
                      </td>
                      <td className="p-3">
                        {res.success ? (
                          <span className="flex items-center space-x-1 text-teal-400">
                            <CheckCircle size={12} />
                            <span>Shortened</span>
                          </span>
                        ) : (
                          <span className="flex items-center space-x-1 text-rose-400" title={res.error}>
                            <AlertCircle size={12} />
                            <span className="truncate max-w-[120px]">{res.error}</span>
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default BulkUploadModal;
