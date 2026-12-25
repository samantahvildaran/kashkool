import { OrderItem } from "../../utils/types/common.types";

interface IncomeSourceCardProps {
  title: string;
  subtitle: string;
  items: OrderItem[] | undefined;
  colorScheme?: "primary" | "secondary";
}

const IncomeSourceCard: React.FC<IncomeSourceCardProps> = ({
  title,
  subtitle,
  items,
  colorScheme = "primary",
}) => {
  const colors = {
    secondary: {
      bg: "bg-[#00a1a7]",
      bg2: "bg-[#087579]",
      border: "border-b-[#019297]",
      text: "text-white",
    },
    primary: {
      bg: "bg-[#f5d8a4]",
      bg2: "bg-[#bdbdbd92]",
      border: "border-b-[#c1a46f]",
      text: "text-black",
    },
  };

  const currentColor = colors[colorScheme];

  return (
    <div
      className={`col-span-6 p-6 pt-5 px-4 relative rounded-lg shadow-md overflow-hidden ${currentColor.bg} ${currentColor.text}`}
    >
      <h2
        className={`text-xl font-bold mb-2 border-b ${currentColor.border} pb-2`}
      >
        {title}
      </h2>
      <p className="text mb-8 mt-8">{subtitle}</p>

      <div className="flex w-full justify-between items-center z-20">
        <div className="grid grid-cols-2 gap-4 py-4 w-full md:w-auto z-20">
          {items &&
            items.length !== 0 &&
            items?.map((item, index) => (
              <div key={index} className="flex items-center gap-2 z-20">
                <span
                  className={`font-medium ${currentColor.bg2} min-w-8 text-center py-1 rounded-lg ${currentColor.text}`}
                >
                  {item.qty}
                </span>
                <span className="text-sm">{item.name}</span>
              </div>
            ))}
        </div>
        <img
          className="absolute h-70 w-96 lg:-bottom-8 -left-10"
          src="/images/bg-store-2.png"
          alt=""
        />
      </div>
    </div>
  );
};

export default IncomeSourceCard;
