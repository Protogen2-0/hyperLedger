export const UserCard = ({user}) => {

    return (
        <div className={"container2"}>
            <p className={"container"}>имя: {user.login}</p>
            <p className={"container"}>роль: {user.role}</p>
            <p className={"container"}>имя организации: {user.orgName}</p>
            <p className={"container"}>состояние блокировки: {user.blocked ? "заблокирован":"не заблокирован"}</p>
            <p className={"container"}>описание: {user.desc}</p>
            <p className={"container"}>контактные данные:{user.contacts}</p>
            <p className={"container"}>регионы : {user.regions?.length ? JSON.stringify(user.availableRegions) : "-"}</p>
            <p className={"container"}>список продуктов(id): {user.products?.length ? JSON.stringify(user.productList) : "-"}</p>
        </div>
    )
}