import {useContext, useEffect, useState} from "react";
import {Context} from "../../core/Context.jsx";

export const ProductsCard = ({user}) => {

    const {get} = useContext(Context)

    const [products, setProducts] = useState([]);

    useEffect(() => {
        const id = setTimeout(async () => {
            let res = await get("getProducts");
            setProducts(res.filter(product =>
                user.products.includes(product.id)
            ));
        })
        return () => { clearTimeout(id) }
    },[])

    return (
        <>
            {products?.length ? products.map((item, index) => (

                <div key={index} className={"container2"}>
                    <h3>продукт: {item.id}</h3>
                    <p className={"container"}>название: {item.name}</p>
                    <p className={"container"}>картинка: {item.image}</p>
                    <p className={"container"}>описание: {item.desc}</p>
                    <p className={"container"}>регион(ы) поставки: {JSON.stringify(item.availableRegions)}</p>
                    <p className={"container"}>производитель: {item.producer.login ?? item.producer}</p>
                    <p className={"container"}>мин. обьем: {item.minVolume}</p>
                    <p className={"container"}>макс. обьем: {item.maxVolume}</p>
                </div>
            )) :
                <p>продуктов на данный момент нет</p>
            }
        </>
    )
}