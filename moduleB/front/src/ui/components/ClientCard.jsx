import {FunctionCard} from "./FunctionCard.jsx";

export const ClientCard = () => {

    const actions = ["addRequest", "acceptRequestByClient", "rejectRequestByClient"]
    const actionsRU = ["создать запрос", "потвердить заявку", "отклонить заявку"]

    const inputs = [
        ["имя", "обьем", "срок доставки", "тех требования", "требования к доставке", "адрес доставки", "требуется предоплата"],
        ["ID запроса"],
        ["ID запроса"]
    ]

    return (
        <div className="container2">
            <h1>Действия для клиента:</h1>
            {actions.map((action, index) => (
                <FunctionCard actionRU={actionsRU[index]} inputs={inputs[index]} action={action} isPost={true} key={index}/>
            ))}
        </div>
    )
}