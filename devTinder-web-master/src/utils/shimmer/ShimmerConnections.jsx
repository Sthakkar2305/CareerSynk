/* eslint-disable react/prop-types */
const ShimmerConnections = ({ showButtons = false }) => (
  <div className="bg-base-200 rounded-lg shadow-lg overflow-hidden flex flex-col items-center md:flex-row md:items-stretch p-4 animate-pulse">
    <div className="flex-shrink-0 mb-4 md:mb-0 md:mr-4">
      <div className="w-24 h-24 rounded-full bg-gray-700"></div>
    </div>
    <div className="flex flex-col justify-between items-center md:items-start w-full">
      <div className="h-6 bg-gray-700 rounded w-48 mb-2 text-center md:text-left"></div>
      <div className="h-4 bg-gray-700 rounded w-32 mb-2 text-center md:text-left"></div>
      <div className="h-4 bg-gray-700 rounded w-full mb-2 text-center md:text-left"></div>
      <div className="w-full max-w-md flex flex-col items-center md:items-start gap-1 mt-2">
        <div className="h-4 bg-gray-700 rounded w-16 text-center md:text-left"></div>
        <ul className="flex flex-wrap justify-center md:justify-start">
          <li className="bg-gray-700 text-xs rounded-full px-3 py-2 mr-2 mb-2 w-16"></li>
          <li className="bg-gray-700 text-xs rounded-full px-3 py-2 mr-2 mb-2 w-16"></li>
          <li className="bg-gray-700 text-xs rounded-full px-3 py-2 mr-2 mb-2 w-16"></li>
          <li className="bg-gray-700 text-xs rounded-full px-3 py-2 mr-2 mb-2 w-8"></li>
        </ul>
      </div>
      {showButtons && (
        <div className="mt-4 flex gap-4">
          <div className="bg-gray-700 h-10 w-20 rounded"></div>
          <div className="bg-gray-700 h-10 w-20 rounded"></div>
        </div>
      )}
    </div>
  </div>
);

export default ShimmerConnections;
