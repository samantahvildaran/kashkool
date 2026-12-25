import { ReactNode } from "react";

interface StatsContainerProps {
  children: ReactNode;
  cols?: 3 | 4;
}

const StatsContainer = ({ children, cols = 4 }: StatsContainerProps) => {
  const gridClass =
    cols === 4
      ? "xl:grid-cols-4 md:grid-cols-2 grid-cols-1"
      : cols === 3
      ? "xl:grid-cols-3 md:grid-cols-2 grid-cols-1"
      : "grid-cols-3";

  return (
    <div
      className={`grid ${gridClass} divide-x divide-gray-100 bg-white rounded-lg shadow py-4 justify-center`}
    >
      {children}
    </div>
  );
};

export default StatsContainer;
