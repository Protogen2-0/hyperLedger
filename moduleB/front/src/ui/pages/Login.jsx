import {useContext, useState} from "react";
import {Header} from "../components/Header.jsx";
import {RegisterCard} from "../components/RegisterCard.jsx";
import {LoginCard} from "../components/LoginCard.jsx";
import {Context} from "../../core/Context.jsx";
import {UserCard} from "../components/UserCard.jsx";

export const Login = () => {

    const {user} = useContext(Context)

    const [isRegistering, setIsRegistering] = useState(false);

    return (
        <>
            <Header/>
            <div className="container">
                {user ?
                    <UserCard user={user} />
                    :
                    isRegistering ?
                        <>
                            <RegisterCard/>
                            есть аккаунт? <a onClick={()=>setIsRegistering(!isRegistering)} className={"link"} style={{color:"black"}}>войти</a>
                        </>
                        :
                        <>
                            <LoginCard/>
                            нет аккаунта? <a onClick={()=>setIsRegistering(!isRegistering)} className={"link"} style={{color:"black"}}>зарегестрироваться</a>
                        </>
                }
            </div>
        </>
    )
}