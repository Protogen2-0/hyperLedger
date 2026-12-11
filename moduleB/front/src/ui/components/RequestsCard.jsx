import {useContext, useEffect, useState} from "react";
import {Context} from "../../core/Context.jsx";

export const RequestsCard = () => {

    const {get} = useContext(Context)

    const [requests, setRequests] = useState([]);

    useEffect(() => {
        (async () => {
            const res = await get("getProducts");
            setRequests(res);
        })()
    },[])

    return (
        <>
            {requests?.length ? requests.map((item, index) => (
                    <div key={index} className={"container2"}>
                        <h3>заявка: {item.id}</h3>
                        <p className={"container"}>название: {item.name}</p>
                        <p className={"container"}>картинка: {item.image}</p>
                        <p className={"container"}>описание: {item.desc}</p>
                        <p className={"container"}>регион(ы) доставки: {JSON.stringify(item.availableRegions)}</p>
                        <p className={"container"}>производитель: {item.producer}</p>
                    </div>
                )) :
                <p>продуктов на данный момент нет</p>
            }
        </>
    )
}