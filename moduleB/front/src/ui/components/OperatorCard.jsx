import {FunctionCard} from "./FunctionCard.jsx";
import {RegisterCard} from "./RegisterCard.jsx";

export const OperatorCard = ({user}) => {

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

    return (
        <div className="container2">
            {user.role === "admin" ?
                <>
                    <RegisterCard/>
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