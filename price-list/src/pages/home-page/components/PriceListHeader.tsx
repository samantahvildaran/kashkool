import type { PriceListHeaderProp } from "@/types/component-props.types"

const PriceListHeader = ({ headerTitle }: PriceListHeaderProp) => {
    return (
        <div className="rounded-xl max-md:rounded-lg font-titr text-xl max-md:text-lg h-14 max-md:h-10 flex items-center justify-center bg-secondary text-white">{headerTitle}</div>
    )
}

export default PriceListHeader