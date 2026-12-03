import {Header} from "../components/Header.jsx";
import {useContext} from "react";
import {Context} from "../../core/Context.jsx";
import {OperatorCard} from "../components/OperatorCard.jsx";

export const Operator = () => {

    const {user} = useContext(Context);

    return (
        <>
            <Header />
            <OperatorCard user={user} />
        </>
    )
}