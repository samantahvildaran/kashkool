import { useEffect, useState } from "react";

export const useRealTime = () => {
    const [time, setTime] = useState<Date>(new Date());

    useEffect(() => {
        const timer = setInterval(() => setTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    const timeString = time.toLocaleTimeString("fa-IR", { hour12: false });

    const weekday = time.toLocaleDateString("fa-IR", { weekday: "long" });

    const persianDate = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
        year: "numeric",
        month: "numeric",
        day: "numeric",
    }).format(time);

    return [timeString, weekday, persianDate]
}