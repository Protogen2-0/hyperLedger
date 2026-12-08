import {FunctionCard} from "./FunctionCard.jsx";

export const ProducerCard = () => {

    const actions = ["addProductCard", "incrementRequestStage"]
    const actionsRU = ["создать продукт", "пройти этап доставки"]

    const inputs = [
        ["имя", "фото", "описание", "доступные регионы поставки"],
        ["ID запроса", "дата прохождения этапа"]
    ]

    return (
        <div className="container2">
            <h1>Действия для производителя:</h1>
            {actions.map((action, index) => (
                <FunctionCard actionRU={actionsRU[index]} inputs={inputs[index]} action={action} isPost={true} key={index}/>
            ))}
        </div>
    )
}