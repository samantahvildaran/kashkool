import { Formik, Form } from "formik";
import * as Yup from "yup";
import CustomInput from "../../components/ui/elements/CustomInput";
import CustomSelect from "../../components/ui/elements/CustomSelect";
import CustomTextarea from "../../components/ui/elements/CustomTextarea";

interface MessageFormProps {
  onSend: (message: {
    phone: string;
    sender: string;
    content: string;
  }) => Promise<void>;
}

const MessageSchema = Yup.object().shape({
  phone: Yup.string()
    .required("شماره تماس الزامی است")
    .matches(/^09[0-9]{9}$/, "شماره تماس معتبر نیست"),
  sender: Yup.string().required("گیرنده الزامی است"),
  content: Yup.string()
    .required("متن پیام الزامی است")
    .min(10, "متن پیام باید حداقل ۱۰ کاراکتر باشد"),
});

function MessageForm({ onSend }: MessageFormProps) {
  const initialValues = {
    phone: "",
    sender: "تست",
    content: "",
  };

  return (
    <Formik
      initialValues={initialValues}
      validationSchema={MessageSchema}
      onSubmit={async (values, { resetForm, setSubmitting }) => {
        await onSend(values);
        resetForm();
        setSubmitting(false);
      }}
    >
      {({ isSubmitting, errors, touched }) => (
        <Form className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                گیرنده
              </label>
              <CustomSelect name="sender">
                <option value="">انتخاب</option>
                <option value="تست">تست</option>
                <option value="تست 2">تست 2</option>
              </CustomSelect>
              {touched.sender && errors.sender && (
                <div className="mt-1 text-sm text-red-600">{errors.sender}</div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                شماره تماس
              </label>
              <CustomInput
                name="phone"
                maxLength={11}
                placeholder="۰۹۱۲۳۴۵۶۷۸۹"
                className="w-full"
                dir="ltr"
              />
              {touched.phone && errors.phone && (
                <div className="mt-1 text-sm text-red-600">{errors.phone}</div>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              متن پیام
            </label>
            <CustomTextarea
              name="content"
              placeholder="متن پیام خود را وارد کنید..."
              className="w-full"
            />
            {touched.content && errors.content && (
              <div className="mt-1 text-sm text-red-600">{errors.content}</div>
            )}
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className="bg-[#a27a25] text-white py-2 px-6 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 gold-btn"
            >
              {isSubmitting ? "در حال ارسال..." : "ارسال پیام"}
            </button>
          </div>
        </Form>
      )}
    </Formik>
  );
}

export default MessageForm;
