import { createBrowserRouter } from "react-router-dom";
import Layout from "./layout";       
import HomeBody from "../components/bodies/homeBody";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,
    children: [
      { index: true, element: <HomeBody /> },
      { path: "*", element: <div>Not Found</div> },
    ],
  },
]);