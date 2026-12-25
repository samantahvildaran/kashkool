import { ComponentProps } from "react";
type TButton = ComponentProps<"button"> & {};
function CusButton({ children, style, className, ...rest }: TButton) {
  return (
    <button
      className={`max-w-[300px] text-center rounded-3xl border border-border-primary-light font-bold duration-300 hover:opacity-80 ${className}`}
      style={{ ...style }}
      {...rest}
    >
      {children}
    </button>
  );
}

export default CusButton;
