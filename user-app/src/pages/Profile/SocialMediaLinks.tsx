function SocialMediaLinks({ links }) {
  const handleClick = (url: string) => {
    window.open(url, "_blank", "noopener,noreferrer");
  };
  return (
    <div className="flex flex-col gap-4">
      {links.map((link, index) => {
        return (
          <div
            key={index}
            onClick={() => handleClick(link.url)}
            className="flex items-center gap-4 p-4 bg-white rounded-xl shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer border border-gray-100 hover:border-gray-200"
          >
            <div
              className={`${link.bgColor} p-3 rounded-lg flex items-center justify-center min-w-[48px] min-h-[48px]`}
            >
              <img
                src={link.iconUrl}
                alt={link.type}
                className="w-6 h-6 object-contain"
              />
            </div>

            <div className="flex-1 min-w-0">
              {link.label && (
                <p className="text-sm font-semibold text-gray-800 mb-1">
                  {link.label}
                </p>
              )}
              <p className="text-xs text-gray-600 truncate" dir="ltr">
                {link.url}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default SocialMediaLinks;
