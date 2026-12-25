const ProductLoader = () => {
    return (
        <div className="h-14 max-md:h-10 bg-black/90 rounded-xl max-md:rounded-lg flex items-center justify-between gap-x-6 px-4 max-md:px-2">
            <span className="max-md:w-30 w-50 h-5 bg-white/10 rounded-md animate-pulse"></span>
            <div className="flex items-center gap-x-3 max-md:gap-x-1.5">
                <span className="max-md:w-10 w-15 h-5 bg-white/10 rounded-md animate-pulse"></span>
                <span className="block h-3 w-px bg-gray-600/40"></span>
                <span className="max-md:w-10 w-15 h-5 bg-white/10 rounded-md animate-pulse"></span>
            </div>
        </div>
    )
}

export default ProductLoader