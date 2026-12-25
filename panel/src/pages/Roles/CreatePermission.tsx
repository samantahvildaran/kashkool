import { useEffect, useState } from "react";
import Layout from "../../components/shared/Layout";
import { API_ENDPOINTS } from "../../services/api/apiEndpoints";
import { Role, Route } from "../../utils/types/common.types";
import { toast } from "react-toastify";
import axiosInstance from "../../services/api/axiosConfig";
import { ArrowDownIcon } from "../../components/ui/icons";

function PermissionManagement() {
  const [roles, setRoles] = useState<Role[]>([]);
  const [routes, setRoutes] = useState<Route[]>([]);
  const [selectedRole, setSelectedRole] = useState<number | null>(null);
  const [selectedRoutes, setSelectedRoutes] = useState<number[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [expandedSections, setExpandedSections] = useState<
    Record<string, boolean>
  >({});
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const [rolesRes, routesRes] = await Promise.all([
          axiosInstance.get<{ data: Role[] }>(API_ENDPOINTS.ROLES),
          axiosInstance.get<{ data: Route[] }>(API_ENDPOINTS.ROUTES),
        ]);

        setRoles(rolesRes.data.data);
        if (routesRes.data.data[0]) {
          // const routesWithoutLock = routesRes.data.data[1]?.children.map(() => {
          // })
          setRoutes(routesRes.data.data[0]?.children);
        }

        const expanded: Record<string, boolean> = {};
        routesRes.data.data.forEach((route) => {
          expanded[route.id] = true;
          route.children?.forEach((child) => {
            expanded[child.id] = true;
          });
        });
        setExpandedSections(expanded);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleRoleSelect = async (roleId: number) => {
    try {
      setIsLoading(true);
      setSelectedRole(roleId);

      const roleRoutesRes = await axiosInstance.get<{
        data: [{ routes: Route[] }];
      }>(`${API_ENDPOINTS.GET_ROLE_ROUTES}?role_id=${roleId}`);

      const roleRouteIds = roleRoutesRes.data.data[0].routes.map(
        (route) => route.id
      );
      setSelectedRoutes(roleRouteIds);
    } catch (err) {
      setSelectedRoutes([]);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleSection = (id: number) => {
    setExpandedSections((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const findParentRoute = (routeId: number): number | null => {
    for (const route of routes) {
      if (route.children) {
        const child = route.children.find((child) => child.id === routeId);
        if (child) return route.id;
      }
    }
    return null;
  };
  const handleRouteSelect = (route: Route, isChecked: boolean) => {
    const newSelectedRoutes = [...selectedRoutes];

    if (isChecked) {
      if (!newSelectedRoutes.includes(route.id)) {
        newSelectedRoutes.push(route.id);
      }

      const parentId = findParentRoute(route.id);
      if (parentId && !newSelectedRoutes.includes(parentId)) {
        newSelectedRoutes.push(parentId);
      }
    } else {
      const index = newSelectedRoutes.indexOf(route.id);
      if (index > -1) {
        newSelectedRoutes.splice(index, 1);
      }
      if (route.children && route.children.length > 0) {
        route.children.forEach((child) => {
          if (isChecked && !newSelectedRoutes.includes(child.id)) {
            newSelectedRoutes.push(child.id);
          } else if (!isChecked) {
            const childIndex = newSelectedRoutes.indexOf(child.id);
            if (childIndex > -1) {
              newSelectedRoutes.splice(childIndex, 1);
            }
          }
        });
      }
    }

    setSelectedRoutes(newSelectedRoutes);
  };

  const isRouteSelected = (route: Route) => {
    return selectedRoutes.includes(route.id);
  };

  const areAllChildrenSelected = (route: Route) => {
    if (!route.children || route.children.length === 0) return false;
    return route.children.every((child) => selectedRoutes.includes(child.id));
  };

  const areSomeChildrenSelected = (route: Route) => {
    if (!route.children || route.children.length === 0) return false;
    return (
      route.children.some((child) => selectedRoutes.includes(child.id)) &&
      !areAllChildrenSelected(route)
    );
  };

  const handleSubmit = async () => {
    if (!selectedRole) {
      toast.error("لطفا یک نقش انتخاب کنید.");
      return;
    }

    try {
      setIsLoading(true);
      await axiosInstance.post(API_ENDPOINTS.ASSIGN_ROUTE, {
        role_id: selectedRole,
        route_ids: selectedRoutes,
      });
      toast.success("دسترسی‌ها با موفقیت ذخیره شدند.");
    } finally {
      setIsLoading(false);
    }
  };

  const renderRoutes = (routes: Route[], level = 0) => {
    return routes?.map((route) => (
      <div key={route.id} className={`${level > 0 ? "mr-6" : ""}`}>
        <div className="flex items-center p-2 ">
          {route.children && route.children.length > 0 && (
            <button
              onClick={() => toggleSection(route.id)}
              className="ml-2 text-gray-500"
            >
              {expandedSections[route.id] ? (
                <ArrowDownIcon />
              ) : (
                <div className="rotate-90">
                  <ArrowDownIcon />
                </div>
              )}
            </button>
          )}

          <input
            type="checkbox"
            id={`route-${route.id}`}
            checked={isRouteSelected(route) || areAllChildrenSelected(route)}
            ref={(input) => {
              if (input) {
                input.indeterminate = areSomeChildrenSelected(route);
              }
            }}
            onChange={(e) => handleRouteSelect(route, e.target.checked)}
            className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 ml-2"
          />

          <label htmlFor={`route-${route.id}`} className="flex-1 mr-2">
            <span className="font-medium">{route.display_name}</span>
          </label>
        </div>

        {route.children &&
          route.children.length > 0 &&
          expandedSections[route.id] && (
            <div className="mr-4 flex flex-wrap gap-4 border-b border-gray-400 py-4">
              {renderRoutes(route.children, level + 1)}
            </div>
          )}
      </div>
    ));
  };

  return (
    <Layout>
      <h1 className="text-xl font-bold mb-4">مدیریت سطوح دسترسی</h1>
      <p className="text-gray-500 mb-6">
        در اینجا می‌توانید سطوح دسترسی در سایت را برای کاربران اعمال کنید.
      </p>
      <div className="bg-white p-6 rounded-lg shadow-md">
        <div className="flex flex-col gap-6">
          <div className="border border-gray-300 rounded-lg p-4  w-1/4">
            <h2 className="text-lg font-semibold mb-4">لیست نقش‌ها</h2>
            <div className="max-h-96 overflow-y-auto">
              {roles.map((role) => (
                <div
                  key={role.id}
                  onClick={() => handleRoleSelect(role.id)}
                  className={`p-2 rounded cursor-pointer ${
                    selectedRole === role.id
                      ? "bg-[#7367F0B2] text-white"
                      : "hover:bg-gray-100"
                  }`}
                >
                  {role.display_name}
                </div>
              ))}
            </div>
          </div>

          <div className="flex-1 border border-gray-300 rounded-lg">
            <div className=" p-4 rounded-lg">
              <h2 className="text-lg font-semibold mb-4">لیست دسترسی‌ها</h2>
              <div className="max-h-[500px] overflow-y-auto">
                {selectedRole ? (
                  renderRoutes(routes)
                ) : (
                  <p className="text-gray-500">لطفا یک نقش انتخاب کنید</p>
                )}
              </div>
            </div>

            <div className="mt-4 flex justify-end p-4">
              <button
                onClick={handleSubmit}
                disabled={isLoading || !selectedRole}
                className="bg-blue-600 text-white py-2 px-6 rounded-md hover:bg-blue-700 disabled:opacity-50"
              >
                {isLoading ? "در حال ذخیره..." : "ذخیره تغییرات"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}

export default PermissionManagement;
