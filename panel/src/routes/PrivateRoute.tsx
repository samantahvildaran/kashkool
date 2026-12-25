import { Outlet } from "react-router";
import { useEffect, useState } from "react";
import { authCheck } from "../services/auth/authService";
import Loader from "../components/ui/Loader";
import NotificationPermission from "../components/NotificationPermission";

const PrivateRoute = () => {
  const [isAuth, setIsAuth] = useState<boolean | null>(null);

  useEffect(() => {
    authCheck().then((res) => {
      if (res?.status === 200) setIsAuth(true);
      else setIsAuth(false);
    });
  }, []);

  if (isAuth === null) return <Loader />;

  return (
    <>
      <Outlet />
      <NotificationPermission />
    </>
  );
};

export default PrivateRoute;
