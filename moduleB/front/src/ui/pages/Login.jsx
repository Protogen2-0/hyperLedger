import {useContext} from "react";
import {Header} from "../components/Header.jsx";
import {LoginCard} from "../components/LoginCard.jsx";
import {Context} from "../../core/Context.jsx";
import {UserCard} from "../components/UserCard.jsx";

export const Login = () => {

    const {user} = useContext(Context)

    return (
        <>
            <Header/>
            <div className="container">
                {user ?
                    <UserCard user={user}/>
                    :
                    <LoginCard/>
                }
            </div>
        </>
    )
}