// 路由守卫
import { Navigate } from "react-router-dom";
import useUserStore from "@/stores/modules/userStore";

const AuthRoute = ({ children }) => {
  const token = useUserStore((state) => state.token);
  console.log("路由守卫token" + token);
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

export default AuthRoute;
