export const UserCard = ({user}) => {

    return (
        <div className={"container2"}>
            <p className={"container"}>имя: {user.login}</p>
            <p className={"container"}>роль: {user.role}</p>
            <p className={"container"}>имя организации: {user.orgName}</p>
            <p className={"container"}>состояние блокировки: {user.blocked ? "заблокирован":"не заблокирован"}</p>
            <p className={"container"}>описание: {user.desc}</p>
            <p className={"container"}>контактные данные: {user.contacts}</p>
            <p className={"container"}>регионы : {user.regions?.length ? JSON.stringify(user.regions) : "-"}</p>
        </div>
    )
}