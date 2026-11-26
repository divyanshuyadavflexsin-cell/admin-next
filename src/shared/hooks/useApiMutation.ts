"use client";

import { useMutation, useQueryClient, type QueryKey } from "@tanstack/react-query";
import { unwrapEnvelope } from "@/core/api";
import { notify } from "@/shared/notify/notifier";

interface Envelope {
  status?: boolean;
  success?: boolean;
  message?: string;
}

/**
 * One way to save, delete or update through the API: it throws when the backend answers `status: false`, shows the
 * backend's message as a toast, and refreshes the lists that changed. Angular repeated this block (subscribe,
 * check `response.status`, Swal, reload) in every form and every delete.
 */
export function useApiMutation<TInput, TResponse extends Envelope>({
  run,
  refresh = [],
  successMessage,
  onDone,
}: {
  run: (input: TInput) => Promise<TResponse>;
  /** Query keys to refetch afterwards (e.g. `["attributes"]`). */
  refresh?: QueryKey[];
  /** Overrides the backend's message. */
  successMessage?: string;
  onDone?: (response: TResponse) => void;
}) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: TInput) => unwrapEnvelope(await run(input)),
    onSuccess: (response) => {
      notify.success(successMessage ?? response.message ?? "Saved.");
      // Refresh in the background and finish at once: a dialog should close on success, not after the list reloads.
      refresh.forEach((queryKey) => void queryClient.invalidateQueries({ queryKey }));
      onDone?.(response);
    },
    onError: (error) => notify.error(error),
  });
}
