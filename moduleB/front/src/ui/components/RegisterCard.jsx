import {Link} from "react-router-dom";
import {FormControl} from "react-bootstrap";
import {useContext, useState} from "react";
import {Context} from "../../core/Context.jsx";

export const RegisterCard = () => {

    const {register} = useContext(Context)

    const [org, setOrg] = useState("")
    const [role, setRole] = useState("")
    const [name, setName] = useState("")
    const [password, setPassword] = useState("")
    const [producingRegions, setProducingRegions] = useState([])
    const [availableRegions, setAvailableRegions] = useState([])
    const [currentRegion, setCurrentRegion] = useState("")
    const [desc, setDesc] = useState("")

    return (
        <div>
            <h2>Регистрация</h2>
            организация
            <FormControl placeholder={"org2"} onChange={(e) => setOrg(e.target.value)}/>
            <hr/>
            роль
            <FormControl placeholder={"client"} onChange={(e) => setRole(e.target.value)}/>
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
            <Link onClick={()=> register(org, role, name, password, producingRegions, availableRegions, currentRegion, desc)} className={"btn btn-primary"} to="user">
                зарегестрироваться
            </Link>
        </div>
    )
}