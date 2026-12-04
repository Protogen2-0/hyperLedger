import {FunctionCard} from "./FunctionCard.jsx";

export const ProducerCard = () => {

    const actions = ["addProductCard", "acceptRequestByProducer", "incrementRequestStage"]
    const actionsRU = ["создать продукт", "потвердить заявку", "пройти этап доставки"]

    const inputs = [
        ["имя", "фото", "описание", "доступные регионы поставки"],
        ["ID запроса", "общая стоимость", "актуальная дата доставки", "актуальные требования доставки", "актуальная предоплата"],
        ["ID запроса", "дата прохождения этапа"]
    ]

    return (
        <div className="container2">
            <h1>Действия для клиента:</h1>
            {actions.map((action, index) => (
                <FunctionCard actionRU={actionsRU[index]} inputs={inputs[index]} action={action} isPost={true} />
            ))}
        </div>
    )
}