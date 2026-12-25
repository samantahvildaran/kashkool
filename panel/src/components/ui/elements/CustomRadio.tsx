import React from "react";
import { useField } from "formik";

interface CustomRadioProps extends React.InputHTMLAttributes<HTMLInputElement> {
  name: string;
  label: string;
  value: string;
  checked: boolean;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  className?: string;
}

const CustomRadio: React.FC<CustomRadioProps> = ({
  name,
  label,
  value,
  checked,
  onChange,
  className = "",
  ...props
}) => {
  const [field, meta] = useField({ name, type: "radio", value });

  return (
    <label className={`inline-flex items-center ${className}`}>
      <input
        type="radio"
        {...field}
        {...props}
        checked={checked}
        onChange={onChange}
        className={`form-radio h-4 w-4 text-blue-600 transition duration-150 ease-in-out ${
          meta.touched && meta.error ? "border-red-500" : "border-gray-300"
        }`}
      />
      <span className="mr-2 text-gray-700">{label}</span>
    </label>
  );
};

export default CustomRadio;