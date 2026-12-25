import { faCloudUploadAlt, faTimes } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { ChangeEvent, useEffect, useState } from "react";
import { toast } from "react-toastify";

interface FileUploadProps {
  onFilesChange: (file: File | null) => void;
  accept?: string;
  label?: string;
}

const SvgUpload: React.FC<FileUploadProps> = ({
  onFilesChange,
  accept = "image/svg+xml",
  label = "فایل SVG را انتخاب کنید",
}) => {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const selectedFile = e.target.files[0];

      if (
        !selectedFile.type.includes("svg+xml") &&
        !selectedFile.name.endsWith(".svg")
      ) {
        toast.error("فقط فایل‌های SVG مجاز هستند.");
        return;
      }

      setPreview(URL.createObjectURL(selectedFile));
      setFile(selectedFile);
      onFilesChange(selectedFile);
    }
  };

  const handleRemoveFile = () => {
    if (preview) URL.revokeObjectURL(preview);
    setFile(null);
    setPreview(null);
    onFilesChange(null);
  };

  return (
    <div className="space-y-2">
      <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center transition-colors hover:border-blue-400">
        {file && preview ? (
          <div className="flex items-center gap-4">
            <div className="relative w-30 h-30 border border-gray-300 flex items-center justify-center rounded-lg overflow-hidden group">
              <div className="flex flex-col md:flex-row">
                <div className=" aspect-square bg-gray-100 flex items-center justify-center">
                  <img
                    src={preview}
                    alt={file.name}
                    className="object-contain w-20 h-20"
                  />
                </div>
              </div>
              <button
                type="button"
                onClick={handleRemoveFile}
                className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <FontAwesomeIcon icon={faTimes} size="xs" />
              </button>
            </div>
            <p className="text-sm text-gray-600 truncate">
              نام فایل: {file.name}
            </p>
          </div>
        ) : (
          <label className="cursor-pointer flex flex-col items-center">
            <input
              type="file"
              accept={accept}
              onChange={handleFileChange}
              className="hidden"
            />
            <div className="flex flex-col items-center justify-center space-y-2">
              <FontAwesomeIcon
                icon={faCloudUploadAlt}
                className="w-12 h-12 text-gray-400"
              />
              <p className="text-sm text-gray-600">{label}</p>
            </div>
          </label>
        )}
      </div>
    </div>
  );
};

export default SvgUpload;
