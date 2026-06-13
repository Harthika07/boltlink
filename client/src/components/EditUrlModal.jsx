import React, { useState, useEffect } from 'react';
import { updateUrl } from '../utils/api';
import { X, Save, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

const EditUrlModal = ({ urlItem, isOpen, onClose, onUpdated }) => {
  const [originalUrl, setOriginalUrl] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (urlItem) {
      setOriginalUrl(urlItem.originalUrl);
    }
  }, [urlItem]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!originalUrl) {
      return toast.error('Destination URL is required');
    }

    // Simple URL validation regex
    const urlRegex = /^(https?:\/\/[^\s$.?#].[^\s]*)$/i;
    if (!urlRegex.test(originalUrl)) {
      return toast.error('Please enter a valid URL (including http:// or https://)');
    }

    try {
      setLoading(true);
      const updatedData = await updateUrl(urlItem._id, originalUrl);
      toast.success('URL updated successfully!');
      onUpdated(updatedData);
      onClose();
    } catch (err) {
      console.error(err);
      const errMsg = err.response?.data?.message || 'Failed to update URL';
      toast.error(errMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      {/* Modal Box */}
      <div className="w-full max-w-lg bg-cardBg border border-electricBlue/40 p-6 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-hotPink transition-colors duration-300 cursor-pointer"
        >
          <X size={20} />
        </button>

        <h3 className="text-xl font-bold font-spaceGrotesk text-white mb-2 tracking-wide uppercase">
          Edit Destination
        </h3>
        <p className="text-xs font-spaceGrotesk text-gray-400 mb-6">
          Change the target link of this shortcode. Click analytics will be retained.
        </p>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-xs font-bold font-spaceGrotesk text-electricBlue tracking-wider uppercase mb-2">
              Destination URL (requires http:// or https://)
            </label>
            <input
              type="text"
              value={originalUrl}
              onChange={(e) => setOriginalUrl(e.target.value)}
              placeholder="https://example.com/very-long-original-url"
              className="w-full bg-[#0d0d0d] text-white px-3 py-3 border-b-2 border-electricBlue focus:outline-none focus:border-hotPink focus:shadow-neonPink transition-all duration-300 font-spaceGrotesk text-sm"
              required
            />
          </div>

          <div className="flex justify-end space-x-4 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-5 py-2.5 border border-gray-700 text-gray-400 hover:text-white font-spaceGrotesk font-bold text-sm transition-colors duration-300 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex items-center space-x-2 bg-electricBlue text-black hover:shadow-neonBlue font-spaceGrotesk font-bold px-6 py-2.5 text-sm transition-all duration-300 cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="animate-spin" size={16} />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <Save size={16} />
                  <span>Save Changes</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditUrlModal;
