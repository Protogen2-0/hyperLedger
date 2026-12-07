import {FunctionCard} from "./FunctionCard.jsx";

export const DistributorCard = () => {

    return (
        <div className="container2">
            <h1>Действия для дистриБУТЕРА:</h1>
            <FunctionCard
                actionRU={ "подтвердить заявку" }
                inputs = { [ "ID заявки", "общая стоимость", "актуальная дата доставки", "актуальные требования к доставке", "актуальная предоплата" ] }
                action = { "acceptByDistributor" }
                isPost = { true }
            />
        </div>
    )
}