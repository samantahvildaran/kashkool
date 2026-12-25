import { useState, useEffect } from "react";
import type { TimerProps } from "../../../../types/component-props.types";

const Timer = ({ time, handleClickFunc }: TimerProps) => {
  const [timer, setTimer] = useState<number>(time);

  useEffect(() => {
    if (timer <= 0) return;
    const interval = setInterval(() => {
      setTimer((cur) => cur - 1);
    }, 10);
    return () => clearInterval(interval);
  }, [timer]);

  const minutes = Math.floor(timer / 60);
  const seconds = timer % 60;

  return (
    <>
      {timer > 0 ? (
        <div className="mt-2.5 text-sm text-gray-300 flex items-center gap-x-1">
          <span>زمان باقی مانده :</span>
          <span>
            {minutes}:{seconds.toString().padStart(2, "0")}
          </span>
        </div>
      ) : (
        <button
          onClick={handleClickFunc}
          className="mt-2.5 text-[#D9B167] text-xs font-black"
        >
          درخواست مجدد کد
        </button>
      )}
    </>
  );
};

export default Timer;
