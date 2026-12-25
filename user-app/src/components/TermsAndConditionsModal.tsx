interface TermsAndConditionsModalProps {
  onAccept: () => void;
  isModal?: boolean;
}

const TermsAndConditionsModal = ({
  onAccept,
  isModal = false,
}: TermsAndConditionsModalProps) => {
  return (
    <div
      className={`${
        isModal
          ? "fixed inset-0 z-50 flex items-center justify-center bg-grad-gold bg-opacity-50 p-4"
          : "min-h-screen overflow-hidden flex items-center justify-center bg-[#fff] pt-12 px-4 sm:px-6 lg:px-8"
      }`}
    >
      <div
        className={`w-full flex flex-col items-center justify-center bg-white p-4 rounded-t-4xl transition-all duration-300 max-w-lg ${
          isModal ? "rounded-b-4xl" : ""
        }`}
      >
        <h2 className="text-gray-500 font-black text-2xl mb-4">
          شرایط و قوانین
        </h2>
        <div className="p-6 border border-gray-300 rounded-2xl mt-4 max-h-80 overflow-y-auto custom-scrollbar">
          <p className="text-gray-600 text-center text-sm leading-relaxed">
            لورم ایپسوم متن ساختگی با تولید سادگی نامفهوم از صنعت چاپ و با
            استفاده از طراحان گرافیک است چاپگرها و متون بلکه روزنامه و مجله در
            ستون و سطرآنچنان که لازم است و برای شرایط فعلی تکنولوژی مورد نیاز و
            کاربردهای متنوع با هدف بهبود ابزارهای کاربردی می باشد لورم ایپسوم
            متن ساختگی با تولید سادگی نامفهوم از صنعت چاپ و با استفاده از طراحان
            گرافیک است چاپگرها و متون بلکه روزنامه و مجله در ستون و سطرآنچنان که
            لازم است. لورم ایپسوم متن ساختگی با تولید سادگی نامفهوم از صنعت چاپ
            و با استفاده از طراحان گرافیک است چاپگرها و متون بلکه روزنامه و مجله
            در ستون و سطرآنچنان که لازم است. لورم ایپسوم متن ساختگی با تولید
            سادگی نامفهوم از صنعت چاپ و با استفاده از طراحان گرافیک است چاپگرها
            و متون بلکه روزنامه و مجله در ستون و سطرآنچنان که لازم است و برای
            شرایط فعلی تکنولوژی مورد نیاز و کاربردهای متنوع با هدف بهبود
            ابزارهای کاربردی می باشد لورم ایپسوم متن ساختگی با تولید سادگی
            نامفهوم از صنعت چاپ و با استفاده از طراحان گرافیک است چاپگرها و متون
            بلکه روزنامه و مجله در ستون و سطرآنچنان که لازم است. لورم ایپسوم متن
            ساختگی با تولید سادگی نامفهوم از صنعت چاپ و با استفاده از طراحان
            گرافیک است چاپگرها و متون بلکه روزنامه و مجله در ستون و سطرآنچنان که
            لازم است.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row justify-center items-center gap-4 mt-6 w-full">
          <button
            onClick={onAccept}
            className="w-full sm:w-auto bg-grad-gold hover:bg-opacity-90 text-white py-2 px-4 rounded-md text-sm font-medium transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
          >
            تایید و ادامه
          </button>
        </div>
      </div>
    </div>
  );
};

export default TermsAndConditionsModal;
