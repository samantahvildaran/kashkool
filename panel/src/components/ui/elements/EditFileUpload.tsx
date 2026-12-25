import React, { useState, useEffect, useCallback } from "react";
import { faTimes, faCloudUploadAlt } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { toast } from "react-toastify";

interface FileWithPreview {
  file?: File;
  preview?: string;
  description: string;
  id?: number;
  link?: string;
}

interface EditFileUploadProps {
  onFilesChange: (
    files: Array<{
      file?: File;
      description: string;
      id?: number;
      link?: string;
    }>
  ) => void;
  initialFiles?: Array<{
    id?: number;
    link?: string;
    description: string;
  }>;
  accept?: string;
  multiple?: boolean;
  label?: string;
  maxFiles?: number;
  onDeleteImage?: (id: number) => void;
}

const EditFileUpload: React.FC<EditFileUploadProps> = ({
  onFilesChange,
  initialFiles = [],
  accept = "image/*",
  multiple = true,
  label = "فایل‌ها را انتخاب کنید",
  maxFiles = 5,
  onDeleteImage,
}) => {
  const [files, setFiles] = useState<FileWithPreview[]>([]);


  useEffect(() => {
    const loadedFiles = initialFiles.map((file) => ({
      id: file.id,
      link: file.link,
      description: file.description || "",
      preview: file.link,
    }));
    setFiles(loadedFiles);
  }, []);

  useEffect(() => {
    return () => {
      files.forEach((file) => {
        if (file.file && file.preview) {
          URL.revokeObjectURL(file.preview);
        }
      });
    };
  }, [files]);

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files && e.target.files.length > 0) {
        const newFiles = Array.from(e.target.files);

        const invalidFiles = newFiles.filter(
          (file) => !file.type.match(/image\/(jpeg|png|jpg|svg\+xml)/)
        );

        if (invalidFiles.length > 0) {
          toast.error(
            "فقط فایل‌های با فرمت jpeg, png, jpg, svg+xml مجاز هستند."
          );
          return;
        }

        if (files.length + newFiles.length > maxFiles) {
          toast.error(`حداکثر ${maxFiles} فایل می‌توانید آپلود کنید.`);
          return;
        }

        const newFilesWithPreview: FileWithPreview[] = newFiles.map((file) => ({
          file,
          preview: URL.createObjectURL(file),
          description: file.name.replace(/\.[^/.]+$/, ""),
          id: undefined,
          link: undefined,
        }));

        setFiles((prev) => {
          const updatedFiles = [...prev, ...newFilesWithPreview];
          onFilesChange(
            updatedFiles.map((f) => ({
              file: f.file,
              description: f.description,
              id: f.id,
              link: f.link,
            }))
          );
          return updatedFiles;
        });
      }
    },
    [files.length, maxFiles, onFilesChange]
  );

  const handleRemoveFile = useCallback(
    (index: number) => {
      setFiles((prev) => {
        const fileToRemove = prev[index];

        if (fileToRemove.file && fileToRemove.preview) {
          URL.revokeObjectURL(fileToRemove.preview);
        }

        if (fileToRemove.id && onDeleteImage) {
          onDeleteImage(fileToRemove.id);
        }

        const newFiles = prev.filter((_, i) => i !== index);
        onFilesChange(
          newFiles.map((f) => ({
            file: f.file,
            description: f.description,
            id: f.id,
            link: f.link,
          }))
        );
        return newFiles;
      });
    },
    [onDeleteImage, onFilesChange]
  );

  const handleDescriptionChange = useCallback(
    (index: number, value: string) => {
      setFiles((prev) => {
        const updated = [...prev];
        updated[index] = {
          ...updated[index],
          description: value,
        };
        onFilesChange(
          updated.map((f) => ({
            file: f.file,
            description: f.description,
            id: f.id,
            link: f.link,
          }))
        );
        return updated;
      });
    },
    [onFilesChange]
  );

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
              مجاز: jpeg, png, jpg, svg+xml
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
            {files.map((file, index) => (
              <div
                key={file.id ? `existing-${file.id}` : `new-${index}`}
                className="relative border rounded-lg overflow-hidden group"
              >
                <div className="flex flex-col md:flex-row">
                  <div className="w-full md:w-1/3 bg-gray-100 flex items-center justify-center">
                    <img
                      src={file.preview || file.link}
                      alt={file.description}
                      className="object-contain w-30 h-30"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src =
                          "/images/default-image.png";
                      }}
                    />
                  </div>
                  <div className="w-full md:w-2/3 p-4 flex flex-col">
                    <div className="mb-2">
                      <p className="text-xs text-gray-600 truncate">
                        {file.file?.name ||
                          file.link?.split("/").pop() ||
                          "تصویر"}
                      </p>
                    </div>
                    <div className="flex-1">
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        توضیحات تصویر
                      </label>
                      <input
                        type="text"
                        value={file.description}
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
                  onClick={(e) => {
                    e.stopPropagation();
                    handleRemoveFile(index);
                  }}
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

export default EditFileUpload;
