import { useEffect } from "react";
import toast from "react-hot-toast";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { clearNotification } from "../../store/slices/notificationSlice";

export function NotificationHost() {
  const dispatch = useAppDispatch();
  const notice = useAppSelector((state) => state.notification);

  useEffect(() => {
    if (!notice.message) return;

    if (notice.type === "success") toast.success(notice.message);
    if (notice.type === "error") toast.error(notice.message);
    if (notice.type === "loading") toast.loading(notice.message);

    dispatch(clearNotification());
  }, [dispatch, notice.id, notice.message, notice.type]);

  return null;
}
