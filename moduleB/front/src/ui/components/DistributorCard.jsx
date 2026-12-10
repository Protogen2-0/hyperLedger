import {FunctionCard} from "./FunctionCard.jsx";

export const DistributorCard = () => {

    const actionsRU = ["подтвердить заявку", "отклонить заявку"]
    const actions = ["upgradeRequest", "rejectRequest"];
    const inputs = [
        [ "ID заявки", "общая стоимость", "актуальная дата доставки", "актуальные требования к доставке", "актуальная предоплата" ],
        [ "ID заявки" ]
    ]

    return (
        <div className="container2">
            <h1>Действия для дистриБУТЕРА:</h1>
            {actions.map((action, index) => (
                <FunctionCard
                    actionRU={ actionsRU[index] }
                    inputs = { inputs[index] }
                    action = { actions[index] }
                    isPost = { true }
                    key={index}
                    name={actions[index]}
                />
            ))}
        </div>
    )
}