import React, { useCallback, useState, useRef } from 'react';
import { UploadIcon, CameraIcon, XIcon } from './icons';

interface ReceiptUploadProps {
  onImageUpload: (file: File, generateNow?: boolean) => void;
  preview: string | null;
}

const ReceiptUpload: React.FC<ReceiptUploadProps> = ({ onImageUpload, preview }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onImageUpload(e.target.files[0], false);
    }
  };

  const handleDrop = useCallback((e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      onImageUpload(e.dataTransfer.files[0], false);
    }
  }, [onImageUpload]);

  const handleDragOver = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };
  
  const handleDragLeave = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const openCamera = async () => {
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' }
        });
        setIsCameraOpen(true);
        setCameraError(null);
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (err) {
        console.error("Error accessing camera:", err);
        setCameraError("Could not access the camera. Please check your browser permissions.");
        setIsCameraOpen(false);
      }
    } else {
      setCameraError("Your browser does not support camera access.");
    }
  };

  const closeCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
    }
    setIsCameraOpen(false);
    streamRef.current = null;
  };

  const handleCapture = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (video && canvas) {
      const context = canvas.getContext('2d');
      if (context) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        context.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
        
        canvas.toBlob((blob) => {
          if (blob) {
            const file = new File([blob], `receipt-capture-${Date.now()}.jpg`, { type: 'image/jpeg' });
            onImageUpload(file, true);
          }
        }, 'image/jpeg');
        
        closeCamera();
      }
    }
  };

  const UploadView = () => (
    <>
      {preview ? (
        <img src={preview} alt="Receipt preview" className="w-full h-full object-contain rounded-lg p-2" />
      ) : (
        <div className="flex flex-col items-center justify-center pt-5 pb-6 text-center">
          <UploadIcon className={`w-10 h-10 mb-3 ${isDragging ? 'text-primary' : 'text-gray-400'}`} />
          <p className="mb-2 text-sm text-gray-500">
            <span className="font-semibold">Click to upload</span> or drag and drop
          </p>
          <p className="text-xs text-gray-500">PNG, JPG, or WEBP</p>
        </div>
      )}
      <input id="dropzone-file" type="file" className="hidden" accept="image/png, image/jpeg, image/webp" onChange={handleFileChange} />
    </>
  );

  return (
    <div className="flex flex-col">
      <h3 className="text-lg font-semibold text-gray-700 mb-4 flex items-center">
        <span className="bg-primary text-white rounded-full h-8 w-8 text-sm font-bold flex items-center justify-center mr-3">1</span>
        Upload Receipt or Scan
      </h3>
      {cameraError && <div className="text-red-500 text-sm mb-2 text-center p-2 bg-red-100 rounded-md">{cameraError}</div>}
      
      <label
        htmlFor="dropzone-file"
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        className={`flex flex-col items-center justify-center w-full h-48 border-3 border-dashed rounded-lg cursor-pointer transition-colors duration-300 ${isDragging ? 'border-primary bg-green-50' : 'border-gray-300 bg-gray-50 hover:bg-gray-100'}`}
      >
        <UploadView />
      </label>

      <div className="my-4 flex items-center">
        <div className="flex-grow border-t border-gray-200"></div>
        <span className="flex-shrink mx-4 text-gray-400 text-xs font-semibold">OR</span>
        <div className="flex-grow border-t border-gray-200"></div>
      </div>

      <button
        type="button"
        onClick={openCamera}
        className="w-full inline-flex items-center justify-center px-4 py-3 border border-gray-300 text-sm font-medium rounded-lg text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-shadow duration-200 shadow-sm"
      >
        <CameraIcon className="w-5 h-5 mr-3" />
        Scan with Camera
      </button>

      {isCameraOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-80 z-50 flex flex-col items-center justify-center p-4 backdrop-blur-sm">
          <button
            type="button"
            onClick={closeCamera}
            className="absolute top-4 right-4 p-2 bg-black/50 text-white rounded-full hover:bg-black/75 transition-colors"
            aria-label="Close camera"
          >
            <XIcon className="w-6 h-6" />
          </button>
          <video ref={videoRef} autoPlay playsInline className="max-w-full max-h-[75vh] rounded-lg shadow-2xl"></video>
          <canvas ref={canvasRef} className="hidden"></canvas>
          <div className="absolute bottom-6">
            <button
              type="button"
              onClick={handleCapture}
              className="px-8 py-4 bg-primary text-white font-bold rounded-full hover:bg-primary-dark transition-all duration-300 transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-primary focus:ring-opacity-50 shadow-lg border-4 border-white"
              aria-label="Capture photo"
            >
              Capture
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReceiptUpload;