import { useField, useFormikContext } from "formik";
import { NumericFormat } from "react-number-format";

interface FormikNumericFormatProps {
  name: string;
  placeholder?: string;
  className?: string;
}

const FormikNumericFormat: React.FC<FormikNumericFormatProps> = ({
  name,
  placeholder,
  className,
}) => {
  const { setFieldValue } = useFormikContext();
  const [field, meta] = useField(name);

  return (
    <>
      <NumericFormat
        {...field}
        placeholder={placeholder}
        className={className}
        thousandSeparator="/"
        onValueChange={(values) => {
          setFieldValue(name, values.value);
        }}
        value={field.value}
      />
      {meta.touched && meta.error && (
        <div className="text-red-500 text-sm mt-1">{meta.error}</div>
      )}
    </>
  );
};

export default FormikNumericFormat;
