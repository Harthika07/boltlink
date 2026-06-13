import React, { useState, useEffect } from 'react';
import { getQRCode } from '../utils/api';
import { X, Download, Copy, Check, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

const QRModal = ({ shortCode, isOpen, onClose }) => {
  const [qrCode, setQrCode] = useState('');
  const [redirectUrl, setRedirectUrl] = useState('');
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (isOpen && shortCode) {
      const fetchQR = async () => {
        try {
          setLoading(true);
          const data = await getQRCode(shortCode);
          setQrCode(data.qrCode);
          setRedirectUrl(data.redirectUrl);
        } catch (err) {
          console.error(err);
          toast.error('Failed to load QR Code');
          onClose();
        } finally {
          setLoading(false);
        }
      };

      fetchQR();
    }
  }, [isOpen, shortCode]);

  if (!isOpen) return null;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(redirectUrl);
      setCopied(true);
      toast.success('Link copied to clipboard!');
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      toast.error('Failed to copy link');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      {/* Modal Box */}
      <div className="relative w-full max-w-md bg-cardBg border border-electricBlue/40 p-6 flex flex-col items-center">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-hotPink transition-colors duration-300 cursor-pointer"
        >
          <X size={20} />
        </button>

        <h3 className="text-xl font-bold font-spaceGrotesk text-white mb-2 tracking-wide uppercase">
          Scan QR Code
        </h3>
        <p className="text-xs font-spaceGrotesk text-gray-400 mb-6 text-center">
          Point your device camera at the code below to navigate.
        </p>

        {loading ? (
          <div className="w-[300px] h-[300px] flex items-center justify-center border border-gray-800">
            <Loader2 className="animate-spin text-electricBlue" size={32} />
          </div>
        ) : (
          <>
            {/* QR Code Container - MUST have white background and padding for readability */}
            <div className="bg-white p-6 rounded-none shadow-[0_0_20px_rgba(0,180,255,0.2)] mb-4">
              <img
                src={qrCode}
                alt={`QR code for ${shortCode}`}
                className="w-[280px] h-[280px] object-contain block select-none pointer-events-none"
              />
            </div>

            {/* Redirect URL Display */}
            <div className="w-full bg-[#0d0d0d] border border-gray-800 p-2.5 mb-6 text-center overflow-x-auto">
              <span className="text-xs font-spaceGrotesk text-electricBlue break-all select-all selection:bg-electricBlue selection:text-black">
                {redirectUrl}
              </span>
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-2 gap-4 w-full">
              <button
                onClick={handleCopyLink}
                className="flex items-center justify-center space-x-2 border border-electricBlue text-electricBlue hover:bg-electricBlue hover:text-black hover:shadow-neonBlue font-spaceGrotesk font-bold py-2.5 text-sm transition-all duration-300 cursor-pointer"
              >
                {copied ? <Check size={16} /> : <Copy size={16} />}
                <span>{copied ? 'Copied' : 'Copy Link'}</span>
              </button>

              <a
                href={qrCode}
                download={`boltlink-qr-${shortCode}.png`}
                className="flex items-center justify-center space-x-2 bg-electricBlue text-black hover:shadow-neonBlue font-spaceGrotesk font-bold py-2.5 text-sm transition-all duration-300 text-center block cursor-pointer"
              >
                <Download size={16} />
                <span>Download</span>
              </a>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default QRModal;
