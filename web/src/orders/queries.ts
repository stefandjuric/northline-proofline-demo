import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createOrder, getOrder, listOrders } from "../api/client";
import type { OrderDraft } from "../api/types";
import { orderKeys } from "./keys";

export function useOrders() {
  return useQuery({
    queryKey: orderKeys.all,
    queryFn: listOrders,
  });
}

export function useOrder(id: string) {
  return useQuery({
    queryKey: orderKeys.detail(id),
    queryFn: () => getOrder(id),
  });
}

export function useCreateOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (draft: OrderDraft) => createOrder(draft),
    onSuccess: (order) => {
      queryClient.setQueryData(orderKeys.detail(order.id), order);
    },
    onSettled: async () => {
      await queryClient.invalidateQueries({ queryKey: orderKeys.all });
    },
  });
}
