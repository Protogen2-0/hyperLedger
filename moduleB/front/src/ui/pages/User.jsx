import {Header} from "../components/Header.jsx";
import {useContext} from "react";
import {Context} from "../../core/Context.jsx";
import {UserCard} from "../components/UserCard.jsx";

export const User = () => {

    const {user} = useContext(Context)

    return (
        <>
            <Header />
            {user &&
                <UserCard user={user} />
            }
        </>
    )
}