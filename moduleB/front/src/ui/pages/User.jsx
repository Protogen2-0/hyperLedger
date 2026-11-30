import {Header} from "../components/Header.jsx";
import {useContext} from "react";
import {Context} from "../../core/Context.jsx";
import {Button} from "react-bootstrap";

export const User = () => {

    const {name, user} = useContext(Context)

    return (
        <>
            <Header />
            {name}
            {JSON.stringify(user)}
            <Button onClick={() => console.log(name, user)}>aaaa</Button>
        </>
    )
}