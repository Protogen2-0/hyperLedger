import {useContext, useEffect, useState} from "react";
import {Context} from "../../core/Context.jsx";
import {Button} from "react-bootstrap";

export const ProductsCard = ({user}) => {

    const {get} = useContext(Context)

    const [products, setProducts] = useState([]);

    useEffect(() => {
        const id = setTimeout(async () => {
            const res = await get("getProducts");
            // res.filter((item) => {
            //     [].includes(item.id);
            // })
            setProducts(res);
        } )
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
            <Button onClick={() => {console.log(products)}}>asdasdasd</Button>
            <Button onClick={() => {console.log(products.filter((item) => {
                user.products.includes(item.id);
            }))}}>asdasd</Button>
        </>
    )
}