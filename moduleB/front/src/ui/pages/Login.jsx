import {useContext, useState} from "react";
import {Context} from "../../core/Context.jsx";
import {Header} from "../components/Header.jsx";
import {Button, FormControl} from "react-bootstrap";

export const Login = () => {
    const {login, register} = useContext(Context)

    const [org, setOrg] = useState("")
    const [name, setName] = useState("")
    const [password, setPassword] = useState("")
    const [producingRegions, setProducingRegions] = useState([])
    const [availableRegions, setAvailableRegions] = useState([])
    const [currentRegion, setCurrentRegion] = useState("")
    const [desc, setDesc] = useState("")

    const [isRegistering, setIsRegistering] = useState(true);
    return (
        <>
            <Header/>
            <div className="container">
                {isRegistering ?
                    <>
                        <div>
                            <h2>Регистрация</h2>
                            организация
                            <FormControl placeholder={"org2"} onChange={(e) => setOrg(e.target.value)}/>
                            <hr/>
                            имя
                            <FormControl placeholder={"igor"} onChange={(e) => setName(e.target.value)}/>
                            <hr/>
                            пароль
                            <FormControl placeholder={"&^s2:3gO^r-gAjF:gM+1s&R_+fF9+&3sF9D^w3"} onChange={(e) => setPassword(e.target.value)}/>
                            <hr/>
                            регионы производства (если имеются)
                            <FormControl placeholder={"москоу,мадагаскар"} onChange={(e) => setProducingRegions(e.target.value.split(","))}/>
                            <hr/>
                            регионы поставки (если имеются)
                            <FormControl placeholder={"ИСПАНЦЫ"} onChange={(e) => setAvailableRegions(e.target.value.split(","))}/>
                            <hr/>
                            текущий регион
                            <FormControl placeholder={"bebrakurva"} onChange={(e) => setCurrentRegion(e.target.value)}/>
                            <hr/>
                            описание
                            <FormControl placeholder={"я в кофте черной, драгон мани на правом рукаве, у меня сопли мои, я лысый дрыщавый и злой"} onChange={(e) => setDesc(e.target.value)}/>
                            <hr/>
                            <Button onClick={()=> register(org, name, password, producingRegions, availableRegions, currentRegion, desc)}>
                                зарегестрироваться
                            </Button>
                        </div>
                        есть аккаунт? <a onClick={()=>setIsRegistering(!isRegistering)} className={"link"} style={{color:"black"}}>войти</a>
                    </>
                    :
                    <>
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
                            <Button onClick={()=> login(org, name, password)}>
                                войти
                            </Button>
                        </div>
                        нет аккаунта? <a onClick={()=>setIsRegistering(!isRegistering)} className={"link"} style={{color:"black"}}>зарегестрироваться</a>
                    </>
                }
            </div>
        </>
    )
}