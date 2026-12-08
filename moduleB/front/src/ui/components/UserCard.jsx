import {useContext, useEffect} from "react";
import {Context} from "../../core/Context.jsx";

export const UserCard = ({user}) => {

    const {getMe, token} = useContext(Context)

    // useEffect(() => {
    //     const id = setTimeout(async () => {
    //         await getMe(token)
    //     })
    //     return () => {
    //         clearTimeout(id)
    //     }
    // }, [])

    return (
        <div className={"container2"}>
            <p className={"container"}>организация: {user.org}</p>
            <p className={"container"}>роль: {user.role}</p>
            <p className={"container"}>имя: {user.name}</p>
            <p className={"container"}>является админом: {user.isAdmin ? "да" : "нет"}</p>
            <p className={"container"}>регионы поставки: {user.availableRegions?.length ? JSON.stringify(user.availableRegions) : "-"}</p>
            <p className={"container"}>текущий регион: {user.currentRegion ? user.currentRegion : "-"}</p>
            <p className={"container"}>описание: {user.desc}</p>
            <p className={"container"}>состояние блокировки: {user.isBlocked ? "заблокирован":"не заблокирован"}</p>
            <p className={"container"}>регионы производства: {user.producingRegions?.length ? JSON.stringify(user.producingRegions) : "-"}</p>
            <p className={"container"}>список продуктов(id): {user.productList?.length ? user.productList : "-"}</p>
        </div>
    )
}