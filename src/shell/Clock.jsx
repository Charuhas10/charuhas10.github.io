import { useEffect, useState } from "react";

const pad = (n) => String(n).padStart(2, "0");
const format = (d) => `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;

/** Live 24h clock. The only component that re-renders every second; ticks aligned to the second. */
export default function Clock() {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    let interval = 0;
    const timeout = setTimeout(() => {
      setNow(new Date());
      interval = setInterval(() => setNow(new Date()), 1000);
    }, 1000 - (Date.now() % 1000));
    return () => {
      clearTimeout(timeout);
      clearInterval(interval);
    };
  }, []);

  return (
    <time className="taskbar__clock" dateTime={now.toISOString()} aria-hidden="true">
      {format(now)}
    </time>
  );
}
