import type { SubmitButtonProp } from "../../../types/component-props.types";
// @ts-ignore
const SubmitButton = ({ isLoading, buttonText, onClick }: SubmitButtonProp) => {
  return (
    <button
      disabled={isLoading}
      onClick={onClick}
      type="submit"
      className="w-full h-12 max-md:h-10 bg-grad-gold rounded-lg flex items-center justify-center text-white font-bold text-base max-md:text-xs"
    >
      {isLoading ? `درحال ${buttonText} ...` : buttonText}
    </button>
  );
};

export default SubmitButton;
