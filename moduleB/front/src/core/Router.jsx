import {createBrowserRouter} from "react-router-dom";
import {Client} from "../ui/pages/Client.jsx";
import {Distributor} from "../ui/pages/Distributor.jsx";
import {Operator} from "../ui/pages/Operator.jsx";
import {Producer} from "../ui/pages/Producer.jsx";
import {Login} from "../ui/pages/Login.jsx";
import {Products} from "../ui/pages/Products.jsx";
import {Requests} from "../ui/pages/Requests.jsx";

export const Router = createBrowserRouter([
    {
        path: "/",
        element: <Login/>,
    },
    {
        path: "/client",
        element: <Client/>,
    },
    {
        path: "/distributor",
        element: <Distributor/>,
    },
    {
        path: "/operator",
        element: <Operator/>,
    },
    {
        path: "/producer",
        element: <Producer/>,
    },
    {
        path: "/products",
        element: <Products />,
    },
    {
        path: "/requests",
        element: <Requests/>,
    },
]);