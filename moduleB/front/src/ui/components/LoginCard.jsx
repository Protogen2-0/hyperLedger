import {FormControl} from "react-bootstrap";
import {useContext, useState} from "react";
import {Context} from "../../core/Context.jsx";
import {Link} from "react-router-dom";

export const LoginCard = () => {

    const {login} = useContext(Context)

    const [org, setOrg] = useState("")
    const [name, setName] = useState("")
    const [password, setPassword] = useState("")

    return (
        <div>
            <h2>Авторизация</h2>
            организация
            <FormControl placeholder={"org2"} onChange={(e) => setOrg(e.target.value)}/>
            <hr/>
            имя
            <FormControl placeholder={"igor"} onChange={(e) => setName(e.target.value)}/>
            <hr/>
            пароль
            <FormControl placeholder={"&^s2:3gO^r-gAjF:gM+1s&R_+fF9+&3sF9D^w3"} onChange={(e) => setPassword(e.target.value)}/>
            <hr/>
            <Link onClick={()=> login(org, name, password)} className={"btn btn-primary"} to="user">
                войти
            </Link>
        </div>
    )
}