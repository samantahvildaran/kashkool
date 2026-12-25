import { ReactNode } from "react";

interface StatCardProps {
  value: string | number;
  title: string;
  icon?: ReactNode;
  showBorder?: boolean;
  isPrice?: boolean;
  showRialText?: boolean;
  showGramText?: boolean
}

const StatCard = ({
  value,
  title,
  icon,
  showBorder = true,
  isPrice,
  showRialText = false,
  showGramText = false
}: StatCardProps) => {
  return (
    <div
      className={`flex items-center p-2 px-5 justify-between ${showBorder ? "border-r border-gray-200" : ""
        }`}
    >
      <div>
        <div className="text-xl font-bold text-gray-800">
          {isPrice ? Number(value || 0).toLocaleString().replaceAll(",", "/") : value} {showRialText && "ریال"} {showGramText && "گرم"}
        </div>
        <span className=" text-gray-500">{title}</span>
      </div>
      <div className="flex items-center mt-2 bg-[#dbbd86] p-2 rounded-lg">
        {icon && <span className="">{icon}</span>}
      </div>
    </div>
  );
};

export default StatCard;
