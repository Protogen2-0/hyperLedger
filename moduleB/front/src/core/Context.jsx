import {createContext, useEffect, useState} from "react";

const Context = createContext({});

const ContextProvider = ({children}) => {

    const [user, setUser] = useState(localStorage.getItem("user") || "");
    /*     ^^^^
        {
            "blocked": false,
            "contacts": "bebrazxc@mail.com",
            "desc": "another operator",
            "login": "igor",
            "orgName": "operators1",
            "products": [],
            "regions": [],
            "role": "operator"
        }
    */

    useEffect(() => {
        (async()=>{
            setUser(JSON.parse(localStorage.getItem("user")));
        })()
    },[])

    const [token, setToken] = useState("");

    const API = "http://localhost:8091";

    async function request (method, path, body, token){
        let res;
        console.log(`request: ${method}, ${path}`);
        try{
            res = await fetch(API + path, {
                method: method,
                headers: {"Content-Type": "application/json", "Authorization": token || ""},
                body: JSON.stringify(body), // if body = undefined, JSON.stringify will return undefined
            })
            console.log(JSON.stringify(body))
        }
        catch(e){
            const message = `probably unable to connect to the server. Status: ${res?.status ?? res}: ${res?.statusText ?? res}`
            console.log(message)
            console.error(e)
        }
        const result = await res.json();
        if(!res.ok){
            console.log(result)
            console.error(result.error);
            throw new Error(result.error);
        }
        return result;
    }

    const getMe = async (token) => {
        const res = await request("GET", "/contract/getMe", undefined, token)
        setUser(res);
        localStorage.setItem("user", JSON.stringify(res));
        setToken(token);
    }

    const login = async (org, name, password) => {
        let res;
        try{
            res = await request("POST", "/login", {org, name, password}, token);
        }
        catch(e){
            console.log("error in request")
            console.error(e)
        }
        try{
            await getMe(res.token);
        }
        catch(e){
            console.log("error in getMe")
            console.error(e)
        }
    }

    const register = async (org, role, login, password, orgName, type, desc, regions, contacts) => {
        try{
            console.log({org, role, login, password, orgName, type, desc, regions, contacts}, token)
            const res = await request("POST", "/register", {org, role, login, password, orgName, type, desc, regions, contacts}, token);
            if(!res.ok){
                console.error(res.message)
            }
        }
        catch(e){
            console.error(e)
        }
    }

    const logout = () => {
        setToken("");
        setUser("");
        localStorage.removeItem("user");
    }

    const get = async (path, args = []) => {
        const params = new URLSearchParams(args.map((arg) => ["args", arg]))
        return await request("GET",  `/contract/${path}?${params}`, undefined, token);
    }

    const post = async (path, args = []) => {
        return await request("POST", `/contract/${path}`, {args}, token);
    }

    const values = {
        user,
        token,
        getMe,
        login,
        register,
        logout,
        get,
        post
    }

    return(
        <Context.Provider value={values}>{children}</Context.Provider>
    )
}

export {Context, ContextProvider};