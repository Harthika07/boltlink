import React from 'react';

const LoadingSpinner = ({ fullPage = false }) => {
  const spinnerContent = (
    <div className="flex flex-col items-center justify-center space-y-4">
      <div className="relative flex items-center justify-center w-20 h-20">
        {/* Outer glowing ring */}
        <div className="absolute inset-0 rounded-full border-4 border-t-electricBlue border-b-hotPink border-l-transparent border-r-transparent animate-spin"></div>
        {/* Pulsing lightning bolt */}
        <div className="text-4xl text-electricBlue animate-pulse filter drop-shadow-[0_0_8px_#00b4ff]">
          ⚡
        </div>
      </div>
      <p className="text-lg font-spaceGrotesk text-electricBlue tracking-wider animate-pulse">
        LOADING AT LIGHT SPEED...
      </p>
    </div>
  );

  if (fullPage) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-darkBg">
        {spinnerContent}
      </div>
    );
  }

  return <div className="flex items-center justify-center p-8">{spinnerContent}</div>;
};

export default LoadingSpinner;
