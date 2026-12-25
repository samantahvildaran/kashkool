import Layout from "../../components/shared/Layout";
import { NotFountIcon } from "../../components/ui/icons";

const AccessDeniedPage = () => {
  return (
    <Layout>
      <div className="bg-white p-6 rounded-lg shadow-md mb-6 min-h-[50vh] flex flex-col justify-center items-center">
        <NotFountIcon />

        <h2 className="text-lg font-bold mb-4 text-gray-600 mt-4">
          شما به این صفحه دسترسی ندارید.
        </h2>
      </div>
    </Layout>
  );
};

export default AccessDeniedPage;
