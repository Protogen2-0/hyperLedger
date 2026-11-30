import {Navbar} from "react-bootstrap";
import {Link} from "react-router-dom";
import "../../index.css"
import {useContext} from "react";
import {Context} from "../../core/Context.jsx";

export const Header = () => {

    const {logout} = useContext(Context)

    return (
        <div style={{ backgroundColor: "#4b59ca"}}>
            <h2>Профессионалы 2026</h2>
            <Navbar>
                <Link to="/" className={"btn btn-primary"} style={{margin:"10px"}}>регистрация/вход</Link>
                <Link to="/user" className={"btn btn-primary"} style={{margin:"10px"}}>страница пользователя</Link>
                <Link to="/client" className={"btn btn-primary"} style={{margin:"10px"}}>страница клиента</Link>
                <Link to="/distributor" className={"btn btn-primary"} style={{margin:"10px"}}>страница дистрибутера</Link>
                <Link to="/operator" className={"btn btn-primary"} style={{margin:"10px"}}>страница оператора</Link>
                <Link to="/producer" className={"btn btn-primary"} style={{margin:"10px"}}>страница производителя</Link>
                <Link to="/" className={"btn btn-primary"} style={{margin:"10px"}} onClick={logout}>выйти</Link>
            </Navbar>
        </div>
    )
}