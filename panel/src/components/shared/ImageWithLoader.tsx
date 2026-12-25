import { useState } from "react";

interface ImageWithLoaderProps
  extends React.ImgHTMLAttributes<HTMLImageElement> {
  loader?: React.ReactNode;
  fallbackSrc?: string;
}

const ImageWithLoader = ({
  src,
  alt,
  loader,
  fallbackSrc = "/images/default-image.png",
  ...props
}: ImageWithLoaderProps) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  return (
    <>
      {loading &&
        !error &&
        (loader || (
          <div className="w-8 h-8 bg-gray-200 animate-pulse rounded" />
        ))}

      <img
        {...props}
        src={error ? fallbackSrc : src}
        alt={alt}
        className={`rounded object-cover size-8 ${
          loading ? "hidden" : "block"
        }`}
        onLoad={() => setLoading(false)}
        onError={() => {
          setError(true);
          setLoading(false);
        }}
      />
    </>
  );
};

export default ImageWithLoader;
