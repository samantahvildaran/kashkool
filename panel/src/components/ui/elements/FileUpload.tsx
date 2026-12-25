import React, { ChangeEvent, useState, useEffect } from "react";
import { faTimes, faCloudUploadAlt } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { toast } from "react-toastify";

interface FileWithPreview {
  file: File;
  preview: string;
  description: string;
}

interface FileUploadProps {
  onFilesChange: (files: Array<{ file: File; description: string }>) => void;
  accept?: string;
  multiple?: boolean;
  label?: string;
  maxFiles?: number;
}

const FileUpload: React.FC<FileUploadProps> = ({
  onFilesChange,
  accept = "image/*",
  multiple = true,
  label = "فایل‌ها را انتخاب کنید",
  maxFiles = 5,
}) => {
  const [files, setFiles] = useState<FileWithPreview[]>([]);

  useEffect(() => {
    return () => {
      files.forEach((file) => URL.revokeObjectURL(file.preview));
    };
  }, [files]);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const selectedFiles = Array.from(e.target.files);

      const invalidFiles = selectedFiles.filter(
        (file) =>
          !["image/jpeg", "image/png", "image/jpg", "image/svg+xml"].includes(
            file.type
          )
      );

      if (invalidFiles.length > 0) {
        toast.error("فقط فایل‌های با فرمت jpeg, png, jpg , svg+xml مجاز هستند.");
        return;
      }

      if (files.length + selectedFiles.length > maxFiles) {
        toast.error(`حداکثر ${maxFiles} فایل می‌توانید آپلود کنید.`);
        return;
      }

      const newFilesWithPreview = selectedFiles.map((file) => ({
        file,
        preview: URL.createObjectURL(file),
        description: file.name.replace(/\.[^/.]+$/, ""),
      }));

      setFiles((prevFiles) => {
        const updatedFiles = [...prevFiles, ...newFilesWithPreview];
        onFilesChange(
          updatedFiles.map((f) => ({
            file: f.file,
            description: f.description,
          }))
        );
        return updatedFiles;
      });
    }
  };

  const handleRemoveFile = (index: number) => {
    const newFiles = files.filter((_, i) => i !== index);
    URL.revokeObjectURL(files[index].preview);
    setFiles(newFiles);
    onFilesChange(
      newFiles.map((f) => ({ file: f.file, description: f.description }))
    );
  };

  const handleDescriptionChange = (index: number, value: string) => {
    const updatedFiles = [...files];
    updatedFiles[index] = {
      ...updatedFiles[index],
      description: value,
    };
    setFiles(updatedFiles);
    onFilesChange(
      updatedFiles.map((f) => ({ file: f.file, description: f.description }))
    );
  };

  return (
    <div className="space-y-2">
      <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center transition-colors hover:border-blue-400">
        <label className="cursor-pointer flex flex-col items-center">
          <input
            type="file"
            multiple={multiple}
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
            <p className="text-xs text-gray-500">
              {multiple ? `حداکثر ${maxFiles} فایل` : "فقط یک فایل"} - فرمت‌های
              مجاز: {accept.split(",").join(", ")}
            </p>
          </div>
        </label>
      </div>

      {files.length > 0 && (
        <div className="mt-4 space-y-2">
          <h4 className="text-sm font-medium text-gray-700">
            تصاویر انتخاب شده:
          </h4>
          <div className="grid grid-cols-1 gap-4">
            {files.map((fileWithPreview, index) => (
              <div
                key={`${fileWithPreview.file.name}-${index}`}
                className="relative border rounded-lg overflow-hidden group"
              >
                <div className="flex flex-col md:flex-row">
                  <div className="w-full md:w-1/3  bg-gray-100 flex items-center justify-center">
                    <img
                      src={fileWithPreview.preview}
                      alt={fileWithPreview.file.name}
                      className="object-contain w-30 h-30"
                    />
                  </div>
                  <div className="w-full md:w-2/3 p-4 flex flex-col">
                    <div className="mb-2">
                      <p className="text-xs text-gray-600 truncate">
                        {fileWithPreview.file.name}
                      </p>
                    </div>
                    <div className="flex-1">
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        توضیحات تصویر
                      </label>
                      <input
                        type="text"
                        value={fileWithPreview.description}
                        onChange={(e) =>
                          handleDescriptionChange(index, e.target.value)
                        }
                        className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-sm"
                        placeholder="توضیحات تصویر"
                      />
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleRemoveFile(index)}
                  className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <FontAwesomeIcon icon={faTimes} size="xs" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default FileUpload;
