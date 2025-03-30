// 路由守卫
import { Navigate } from "react-router-dom";
import useUserStore from "@/stores/modules/userStore";

const AuthRoute = ({ children, roles }) => {
  const { token, role } = useUserStore((state) => ({
    token: state.token,
    role: state.role,
  }));
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  if (roles && role && !roles.includes(role)) {
    return <Navigate to="/404" replace />;
  }
  return children;
};

export default AuthRoute;
