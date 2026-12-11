import {Header} from "../components/Header.jsx";
import {useContext} from "react";
import {Context} from "../../core/Context.jsx";
import {ProductsCard} from "../components/ProductsCard.jsx";

export const Products = () => {
    const {user} = useContext(Context)
    return (
        <>
            <Header />
            <ProductsCard user={user} />
        </>
    )
}