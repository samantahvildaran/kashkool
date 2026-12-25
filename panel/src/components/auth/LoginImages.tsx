export default function LoginImages() {
  return (
    <div className="relative flex w-full h-full justify-center items-center flex-col">
      <img src="/images/login3.png" className="w-96" alt="" />
      <span className="font-bold xl text-gray-500">
        سامانه خرید و فروش{" "}
        <span className="text-2xl text-[#051061]">طلای کشکول</span>
      </span>
      <img
        src="/images/login2.png"
        className="w-22 absolute right-14 bottom-40"
        alt=""
      />
      <img
        src="/images/login1.png"
        className="w-28 absolute left-20 top-10"
        alt=""
      />
    </div>
  );
}
