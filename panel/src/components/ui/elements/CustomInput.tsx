import React from "react";
import { useField } from "formik";

interface CustomInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  name: string;
  className?: string;
}

const CustomInput = React.forwardRef<HTMLInputElement, CustomInputProps>(
  ({ className = "", ...props }, ref) => {
    const [field, meta] = useField(props);

    return (
      <input
        ref={ref}
        {...field}
        {...props}
        className={`px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
          meta.touched && meta.error ? "border-red-500" : "border-gray-300"
        } ${className}`}
      />
    );
  }
);

CustomInput.displayName = "CustomInput";

export default CustomInput;
