
import type React from 'react';

const Loader = () => {
  return (
    <div className="flex flex-col items-center justify-center space-y-4">
      <div className="w-16 h-16 border-4 border-dashed rounded-full animate-spin border-teal-500"></div>
      <p className="text-lg text-gray-300">Finding your verse...</p>
    </div>
  );
};

export default Loader;
