const ShimmerUserCard = () => {
  return (
    <div className="h-96 w-72 rounded-lg bg-base-200 overflow-hidden  md:flex items-center justify-center">
      {/* Hidden on small screens + flexbox for centering */}
      <div className="relative h-full w-full">
        {/* Image with shimmer effect */}
        <div className="h-full w-full bg-gray-700 animate-pulse">
          <img
            // src={}
            alt="User Profile"
            className="h-full w-full object-cover pointer-events-none opacity-0" // Make it invisible when loading
          />
        </div>

        <div className="absolute bottom-0 left-0 w-full  from-black to-transparent text-white p-4">
          {/* Name and Bio with shimmer effect */}
          <div className="space-y-2">
            <div className="h-6 bg-gray-700 animate-pulse w-3/4 rounded-md"></div>{" "}
            {/* Name shimmer */}
            <div className="h-4 bg-gray-700 animate-pulse w-full rounded-md"></div>{" "}
            {/* Bio shimmer */}
          </div>

          {/* Skills list with shimmer effect */}
          <div className="mt-2">
            {/* <h3 className="text-xs font-medium">Skills:</h3> */}
            <ul className="flex flex-wrap mt-6">
              {/* Skill shimmer effect */}
              <div className="flex space-x-2">
                <li className="h-6 bg-gray-700 animate-pulse rounded-full w-20"></li>
                <li className="h-6 bg-gray-700 animate-pulse rounded-full w-20"></li>
                <li className="h-6 bg-gray-700 animate-pulse rounded-full w-20"></li>
              </div>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
export default ShimmerUserCard;
