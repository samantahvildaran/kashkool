import React from "react";

interface Category {
  id: number;
  name: string;
  link?: string;
  type?: {
    slug: string;
  };
}

interface CategoryListProps {
  categories: Category[];
  selectedCategory: string;
  handleCategorySelect: (categoryId: string) => void;
  setSelectedCategorySlug: (slug: string) => void;
}

const CategoryList: React.FC<CategoryListProps> = ({
  categories,
  selectedCategory,
  handleCategorySelect,
  setSelectedCategorySlug,
}) => {
  return (
    <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
      {categories.map((category) => (
        <div
          key={category.id}
          onClick={() => {
            handleCategorySelect(category.id.toString());
            setSelectedCategorySlug(category?.type?.slug || "");
          }}
          className={`group relative overflow-hidden rounded-xl cursor-pointer transition-all duration-300 min-w-[160px] flex-shrink-0 ${
            selectedCategory === category.id.toString()
              ? "bg-gradient-to-br from-amber-50 to-orange-50 border-2 border-amber-400 shadow-lg scale-105"
              : "bg-white hover:bg-gradient-to-br hover:from-gray-50 hover:to-amber-50 border border-gray-200 hover:border-amber-300 hover:shadow-md hover:scale-102"
          }`}
        >
          {/* Background gradient effect */}
          <div className="absolute inset-0 bg-gradient-to-br from-transparent to-amber-100/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          
          {/* Content */}
          <div className="relative z-10 p-4 text-center">
            {/* Category Icon & Name */}
            <div className="flex flex-col items-center gap-3 mb-3">
              {category.link && (
                <div className="relative">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-amber-100 to-amber-200 p-2 border border-amber-300/50 shadow-sm group-hover:scale-110 transition-transform duration-300">
                    <img 
                      className="w-full h-full object-contain" 
                      src={category.link} 
                      alt={category.name}
                      loading="lazy"
                    />
                  </div>
                  {selectedCategory === category.id.toString() && (
                    <div className="absolute -top-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full border-2 border-white flex items-center justify-center">
                      <div className="w-2 h-2 bg-white rounded-full"></div>
                    </div>
                  )}
                </div>
              )}
              
              <h3 className={`font-bold text-sm leading-tight transition-colors duration-200 ${
                selectedCategory === category.id.toString()
                  ? "text-amber-800"
                  : "text-gray-700 group-hover:text-amber-700"
              }`}>
                {category.name}
              </h3>
            </div>

            {/* Action Text */}
            <div className={`text-xs font-medium transition-colors duration-200 ${
              selectedCategory === category.id.toString()
                ? "text-amber-600"
                : "text-gray-500 group-hover:text-amber-600"
            }`}>
              مشاهده محصولات
            </div>

            {/* Selected indicator line */}
            <div className={`absolute bottom-0 left-1/2 transform -translate-x-1/2 h-1 bg-gradient-to-r from-amber-400 to-orange-400 rounded-full transition-all duration-300 ${
              selectedCategory === category.id.toString()
                ? "w-8 opacity-100"
                : "w-0 opacity-0"
            }`}></div>
          </div>

          {/* Hover effect overlay */}
          <div className="absolute inset-0 border-2 border-transparent group-hover:border-amber-200/50 rounded-xl transition-all duration-300"></div>
        </div>
      ))}
    </div>
  );
};

export default CategoryList;