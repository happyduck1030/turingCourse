import { createBrowserRouter } from "react-router-dom";
import Home from "@/pages/Home/indexs";
import Login from "@/pages/Login/index";

const router = createBrowserRouter([
  {
    path: "/",
    element: <Home />,
  },
  {
    path: "/login",
    element: <Login />,
  },
]);
export { router };
