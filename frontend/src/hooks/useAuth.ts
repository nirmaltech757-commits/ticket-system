import { useAppDispatch, useAppSelector } from "../store/hooks";
import {
  login,
  logout,
  register,
  restoreSession,
} from "../store/slices/authSlice";

export function useAuth() {
  const dispatch = useAppDispatch();
  const { user, loading, error } = useAppSelector((state) => state.auth);

  return {
    user,
    loading,
    error,
    restoreSession: () => dispatch(restoreSession()),
    login: (email: string, password: string) =>
      dispatch(login({ email, password })).unwrap(),
    logout: () => dispatch(logout()).unwrap(),
    register: (name: string, email: string, password: string) =>
      dispatch(register({ name, email, password })).unwrap(),
  };
}
