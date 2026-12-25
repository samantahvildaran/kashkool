import CreateGoldTransferForm from "../../components/GoldTransfer/CreateGoldTransferForm";
import { useNavigate } from "react-router";
import Layout from "../../components/shared/Layout";

const CreateGoldTransfer = () => {
  const navigate = useNavigate();

  const handleSuccess = () => {
    // Navigate back to list after successful creation
    navigate("/gold-transfers");
  };

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
              ایجاد انتقال طلای جدید
            </h1>
            <p className="mt-1 text-gray-600">
              فرم زیر را برای ثبت انتقال طلای جدید تکمیل کنید
            </p>
          </div>
        </div>

        {/* Form */}
        <CreateGoldTransferForm onSuccess={handleSuccess} />
      </div>
    </Layout>
  );
};

export default CreateGoldTransfer;
