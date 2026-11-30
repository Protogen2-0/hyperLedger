import {createBrowserRouter} from "react-router-dom";
import {Client} from "../ui/pages/Client.jsx";
import {Distributor} from "../ui/pages/Distributor.jsx";
import {Operator} from "../ui/pages/Operator.jsx";
import {Producer} from "../ui/pages/Producer.jsx";
import {Login} from "../ui/pages/Login.jsx";
import {User} from "../ui/pages/User.jsx";

export const Router = createBrowserRouter([
    {
        path: "/",
        element: <Login/>,
    },
    {
        path: "/user",
        element: <User/>,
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
]);