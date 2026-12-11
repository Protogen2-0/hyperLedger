import {Navbar} from "react-bootstrap";
import {Link} from "react-router-dom";
import "../../index.css"
import {useContext} from "react";
import {Context} from "../../core/Context.jsx";

export const Header = () => {

    const {logout, user} = useContext(Context)

    return (
        <div style={{ backgroundColor: "#4b59ca"}}>
            <h2>Профессионалы 2026</h2>
            <Navbar>
                {user ?
                    <>
                        <Link to="/" className={"btn btn-primary"} style={{margin:"10px"}}>страница пользователя</Link>
                        {(user.role === "operator" || user.role === "admin") &&
                            <>
                                <Link to="/operator" className={"btn btn-primary"} style={{margin:"10px"}}>страница оператора</Link>
                                <Link to="/requests" className={"btn btn-primary"} style={{margin:"10px"}}>заявки</Link>
                            </>
                        }
                        {user.role === "client" &&
                            <Link to="/client" className={"btn btn-primary"} style={{margin:"10px"}}>страница клиента</Link>
                        }
                        {user.role === "distributor" &&
                            <>
                                <Link to="/distributor" className={"btn btn-primary"} style={{margin:"10px"}}>страница дистрибутера</Link>
                                <Link to="/products" className={"btn btn-primary"} style={{margin:"10px"}}>продукты</Link>
                            </>
                        }
                        {user.role === "producer" &&
                            <Link to="/producer" className={"btn btn-primary"} style={{margin:"10px"}}>страница производителя</Link>
                        }
                        <Link to="/" className={"btn btn-primary"} style={{margin:"10px"}} onClick={logout}>выйти</Link>
                    </>
                    :
                    <>
                        <Link to="/" className={"btn btn-primary"} style={{margin:"10px"}}>вход</Link>
                    </>
                }
            </Navbar>
        </div>
    )
}