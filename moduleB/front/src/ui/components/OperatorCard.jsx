import {FunctionCard} from "./FunctionCard.jsx";

export const OperatorCard = ({user}) => {

    const actions = ["accept product", "payPrepayment", "acceptRequestByOperator", "startReclamation", "endReclamation"]
    const actionsRU = ["подтвердить товар", "оплатить предоплату", "принять запрос", "начать рекламационные работы", "закончить рекламационные работы"]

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

    const adminActions = ["blockUser", "unblockUser", "blockRole", "unblockRole", ...actions]
    const adminActionsRU = ["заблокировать пользователя", "разблокировать пользователя", "заблокировать роль", "разблокировать роль", ...actionsRU]

    return (
        <div className="container2">
            {user.isAdmin ?
                <>
                    <h1>Действия для админа:</h1>
                    {adminActions.map((action, index) => (
                        <FunctionCard actionRU={adminActionsRU[index]} inputs={inputs[index]} action={action}/>
                    ))}
                </>
                :
                <>
                    {/*<h1>Действия для оператора</h1>*/}
                    {/*{actions.map((action, index) => (*/}
                    {/*    <div className={"container"} key={index}>*/}
                    {/*        <h2>{actionsRU[index]}</h2>*/}
                    {/*        <p>роль</p>*/}
                    {/*        <FormControl placeholder={"client"} onChange={(e) => setRole(e.target.value)}/>*/}
                    {/*        <p>имя пользователя</p>*/}
                    {/*        <FormControl placeholder={"anton"} onChange={(e) => setName(e.target.value)}/>*/}
                    {/*        <Button onClick={async () => await createRequest(action, [role, name])}>{actionsRU[index]}</Button>*/}
                    {/*    </div>*/}
                    {/*))}*/}
                </>
            }
        </div>
    )
}