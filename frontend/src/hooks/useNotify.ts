import { useAppDispatch } from "../store/hooks";
import { showNotification } from "../store/slices/notificationSlice";

export function useNotify() {
  const dispatch = useAppDispatch();

  return {
    success: (message: string) =>
      dispatch(showNotification({ type: "success", message })),
    error: (message: string) =>
      dispatch(showNotification({ type: "error", message })),
  };
}
