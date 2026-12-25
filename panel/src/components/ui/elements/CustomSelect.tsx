import React from "react";
import { useField } from "formik";

interface CustomSelectProps
  extends React.SelectHTMLAttributes<HTMLSelectElement> {
  name: string;
  className?: string;
  children: React.ReactNode;
}

const CustomSelect = React.forwardRef<HTMLSelectElement, CustomSelectProps>(
  ({ className = "", children, ...props }, ref) => {
    const [field, meta] = useField(props);

    return (
      <div className="relative">
        <select
          ref={ref}
          {...field}
          {...props}
          className={`px-3 py-2 border rounded-md shadow-sm focus:outline-none text-gray-600 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 w-full ${
            meta.touched && meta.error ? "border-red-500" : "border-gray-300"
          } ${className}`}
        >
          {children}
        </select>
        {meta.touched && meta.error && (
          <div className="mt-1 text-sm text-red-600">{meta.error}</div>
        )}
      </div>
    );
  }
);

CustomSelect.displayName = "CustomSelect";

export default CustomSelect;
