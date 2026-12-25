/* eslint-disable @typescript-eslint/no-explicit-any */
import React from "react";
import { useField } from "formik";
import { NumericFormat } from "react-number-format";

interface PriceInputProps {
  name: string;
  className?: string;
  [key: string]: any; 
}

const PriceInput: React.FC<PriceInputProps> = ({
  className = "",
  name,
  ...props
}) => {
  const [field, meta, helpers] = useField(name);

  const handleValueChange = (values: any) => {
    helpers.setValue(values.value);
  };

  return (
    <div>
      <NumericFormat
        {...props}
        name={name}
        value={field.value || ""}
        onValueChange={handleValueChange}
        thousandSeparator="/"
        onBlur={field.onBlur}
        className={`px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
          meta.touched && meta.error ? "border-red-500" : "border-gray-300"
        } ${className}`}
      />
    </div>
  );
};

export default PriceInput;
