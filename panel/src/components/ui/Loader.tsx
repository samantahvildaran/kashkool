const Loader = ({caption = "درحال ورود به کشکول"}) => {
  return (
    <div className="fixed inset-0 size-full flex items-center justify-center flex-col">
      <div className="flex flex-col items-center">
        <img src="/images/logo.png" alt="Logo" className="size-30 -mr-3" />
        <span className="font-black text-xl">کشکول</span>
      </div>
      <span className="text-base mt-1.5 block">{caption}</span>
      <div className="flex flex-row gap-x-0.5 mt-3">
        <div className="size-1.5 rounded-full bg-gray-400 animate-bounce"></div>
        <div className="size-1.5 rounded-full bg-gray-400 animate-bounce [animation-delay:-.3s]"></div>
        <div className="size-1.5 rounded-full bg-gray-400 animate-bounce [animation-delay:-.5s]"></div>
      </div>
    </div>
  );
};

export default Loader;
