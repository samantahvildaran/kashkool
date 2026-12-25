import Logo from "../../components/Logo";
import useSettings from "../../hooks/useSettings";
import RegisterLayout from "./components/RegisterLayout";

const RegisterPage = () => {
  const { settings } = useSettings();
  return (
    <>
      <div className="auth-page__background bg-grad-gold min-h-svh">
        <Logo
          src={settings?.logo_link as string}
          logoParentCustomClass="w-full"
          logoCustomClass="size-70 max-md:size-40"
        />
        <RegisterLayout />
      </div>
    </>
  );
};

export default RegisterPage;
