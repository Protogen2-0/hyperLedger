import {FunctionCard} from "./FunctionCard.jsx";
import {Button, FormControl} from "react-bootstrap";
import {useContext, useState} from "react";
import {Context} from "../../core/Context.jsx";

export const OperatorCard = ({user}) => {

    const {register} = useContext(Context)

    const actions = ["acceptProduct", "payPrepayment", "acceptRequestByOperator", "startReclamation", "endReclamation"]
    const actionsRU = ["подтвердить товар", "оплатить предоплату", "принять запрос", "начать рекламационные работы", "закончить рекламационные работы"]

    const adminActions = ["blockUser", "unblockUser", "blockRole", "unblockRole", ...actions]
    const adminActionsRU = ["заблокировать пользователя", "разблокировать пользователя", "заблокировать роль", "разблокировать роль", ...actionsRU]

    const inputs = [
        ["роль", "пользователь"],
        ["роль", "пользователь"],
        ["роль"],
        ["роль"],
        ["ID продукта", "имя", "фото", "описание", "доступные регионы", "мин обьем", "макс обьем", "список дистрибуторов"],
        ["ID запроса"],
        ["ID запроса"],
        ["ID запроса", "дата начала"],
        ["ID запроса", "дата начала", "комментарий работ"]
    ]

    const [params, setParams] = useState([]);

    return (
        <div className="container2">
            {user.role === "admin" ?
                <>
                    <h1>Действия для админа:</h1>
                    <div className="container">
                        <h2>зарегестрировать пользователя</h2>
                        {
                            ["организация(org1,org2)", "роль", "имя(логин)","пароль", "название организации", "тип организации(operator\\distributor...)", "описание", "регион(ы)", "контактные данные"]
                                .map((input, index) => (
                                    <div key={index}>
                                        <p>{input}</p>
                                        <FormControl onChange={e => {
                                            let arr = params;
                                            arr[index] = e.target.value;
                                            setParams(arr);
                                        }} name={input}/>
                                    </div>
                            ))
                        }
                        <Button onClick={async() => await register(...params)}>зарегестрировать пользователя</Button>
                    </div>
                    {adminActions.map((action, index) => (
                        <FunctionCard actionRU={adminActionsRU[index]} inputs={inputs[index]} action={action} isPost={true} key={index}/>
                    ))}
                </>
                :
                <>
                    <h1>Действия для оператора:</h1>
                    {actions.map((action, index) => (
                        <FunctionCard actionRU={actionsRU[index]} inputs={inputs[index + 4]} action={action} isPost={true} key={index}/>
                    ))}
                </>
            }
        </div>
    )
}