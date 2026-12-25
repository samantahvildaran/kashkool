import type { FieldErrors } from "react-hook-form";
import type { Inputs } from "../pages/register/components/RegisterForm";

export type LogoProps = {
  logoParentCustomClass?: string;
  logoCustomClass?: string;
  src: string;
};

export type ChildrenProp = {
  children: React.ReactNode;
};

export type InputContainerProps = {
  children: React.ReactNode;
  error?: FieldErrors<Inputs>;
  name?: keyof Inputs;
  className?: string;
};

export type InputErrorProp = {
  message: string;
};

export type RegisterOtpProp = {
  setStep: React.Dispatch<React.SetStateAction<1 | 2>>;
};

export type RegisterFormProp = RegisterOtpProp;

export type SubmitButtonProp = {
  isLoading: boolean;
  buttonText: string;
};

export type TimerProps = {
  time: number;
  handleClickFunc: () => void;
};
