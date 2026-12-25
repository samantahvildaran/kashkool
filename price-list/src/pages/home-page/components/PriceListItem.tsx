import type { PriceListItemProp } from "@/types/component-props.types"
import PriceListHeader from "./PriceListHeader"
// import InformationTable from "./InformationTable"
import ProductListContainer from "./ProductListContainer"

const PriceListItem = ({ itemTitle }: PriceListItemProp) => {
    return (
        <div className="col-span-12 flex flex-col gap-y-4 max-md:gap-y-2">
            <PriceListHeader headerTitle={itemTitle} />
            {/* <InformationTable /> */}
            <ProductListContainer productName={itemTitle} />
        </div>
    )
}

export default PriceListItem