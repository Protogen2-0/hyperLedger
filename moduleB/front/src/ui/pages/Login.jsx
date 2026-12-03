import {useState} from "react";
import {Header} from "../components/Header.jsx";
import {RegisterCard} from "../components/RegisterCard.jsx";
import {LoginCard} from "../components/LoginCard.jsx";

export const Login = () => {

    const [isRegistering, setIsRegistering] = useState(true);

    return (
        <>
            <Header/>
            <div className="container">
                {isRegistering ?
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