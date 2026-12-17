import { queryOptions } from "@tanstack/react-query";

import { getFires } from "@/data/fires";

export const firesQueryOptions = queryOptions({
  queryKey: ["fires"],
  queryFn: getFires,
  staleTime: Infinity,
});
