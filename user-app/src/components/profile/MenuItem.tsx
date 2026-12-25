import { Link } from "react-router";
import { ArrorLeft } from "../icons";
import type { JSX } from "react";

export const MenuItem: React.FC<{
  to: string;
  text: string;
  icon?: JSX.Element;
  phoneNumber?: number;
  showPhoneNumber?: boolean;
  badge?: boolean;
  activated_at?: string | null;
}> = ({
  to,
  text,
  icon,
  badge,
  activated_at,
  showPhoneNumber,
  phoneNumber,
}) => {
  return (
    <li className="mb-3">
      <Link
        to={to}
        className="py-4 hover:bg-gray-50 transition-colors duration-200 flex items-center justify-between font-semibold text-gray-600"
      >
        <div className="flex items-center gap-2 text-sm">
          {icon || ""}
          <div className="flex gap-2 items-center">
            {badge ? (
              <div className="flex flex-col">
                {text}
                {/* <span className="text-gray-400">200,000</span> */}
              </div>
            ) : (
              text
            )}
            {badge ? (
              activated_at ? (
                <div className="text-xs bg-green-100 text-green-800 px-2 flex items-center rounded h-6">
                  تأیید شده
                </div>
              ) : (
                "-"
              )
            ) : (
              ""
            )}
          </div>
          {showPhoneNumber && (
            <span className="px-2 h-6 text-xs rounded flex items-center bg-gray-100 text-gray-600">{phoneNumber}</span>
          )}
        </div>
        <ArrorLeft color="#051061" />
      </Link>
    </li>
  );
};
