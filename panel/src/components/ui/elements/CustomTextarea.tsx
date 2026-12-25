import React from "react";
import { useField } from "formik";

interface CustomTextareaProps
  extends React.InputHTMLAttributes<HTMLTextAreaElement> {
  name: string;
  className?: string;
}

const CustomTextarea = React.forwardRef<
  HTMLTextAreaElement,
  CustomTextareaProps
>(({ className = "", ...props }, ref) => {
  const [field, meta] = useField(props);

  return (
    <textarea
      ref={ref}
      {...field}
      {...props}
      className={`px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
        meta.touched && meta.error ? "border-red-500" : "border-gray-300"
      } ${className}`}
    />
  );
});

CustomTextarea.displayName = "CustomTextarea";

export default CustomTextarea;
