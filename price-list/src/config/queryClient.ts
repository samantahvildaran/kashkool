import type { CategoriesDTO } from "@/services/dtos/categories.dto";
import { getCategories } from "@/services/getCategories";
import { prefetchQuery } from "@/services/utils/prefetchQuery";
import { QueryClient } from "@tanstack/react-query";

const queryClient = new QueryClient()

prefetchQuery<CategoriesDTO>(['categories'], getCategories, 10 * 60 * 60 * 60, 2)

export default queryClient