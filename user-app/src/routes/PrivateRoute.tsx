import Loader from "../components/Loader";
import { Navigate, Outlet } from "react-router";
import { useEffect, useState } from "react";
import { authCheck } from "../services/auth/authService";
import NotificationPermission from "../components/NotificationPermission";

const PrivateRoute = () => {
  const [isAuth, setIsAuth] = useState<boolean | null>(null);

  useEffect(() => {
    authCheck().then((res) => {
      if (res?.status === 200) setIsAuth(true);
      else setIsAuth(false);
    });
  }, []);

  if (isAuth === null)
    return (
      <div className="fixed inset-0 size-full flex items-center justify-center">
        <Loader />
      </div>
    );
  else if (isAuth === false) return <Navigate to={"/logim"} />;

  return (
    <>
      <NotificationPermission />
      <Outlet />
    </>
  );
};

export default PrivateRoute;
