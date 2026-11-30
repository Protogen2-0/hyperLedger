import {createContext, useState} from "react";

const Context = createContext({});

const ContextProvider = ({children}) => {

    const [name, setName] = useState(localStorage.getItem("name") || "");
    const [user, setUser] = useState(localStorage.getItem("user") || "");
    /*     ^^^^
    {
        role: role,
        name: name,
        producingRegions: "[...]",
        availableRegions: "[...]",
        currentRegion: currentRegion,
        desc: desc,
        productList: "[...]",
        isBlocked: isBlocked
    }
    */
    const [token, setToken] = useState("");

    const API = "http://localhost:8091";

    async function request (method, path, body, token){
        let res;
        console.log(`______request______${method}, ${path}`);
        try{
            console.log("r_____1______")
            res = await fetch(API + path, {
                method: method,
                headers: {"Content-Type": "application/json", "Authorization": token || ""},
                body: JSON.stringify(body), // if body = undefined, JSON.stringify will return undefined
            })
            console.log("r_____2______")
            console.log(JSON.stringify(body))
        }
        catch(e){
            const message = `probably unable to connect to the server. Status: ${res?.status ?? res}: ${res?.statusText ?? res}`
            console.log(message)
            console.error(e)
        }
        const result = await res.json();
        if(!res.ok){
            console.log("r_____3______")
            console.log(result)
            console.error(result.error);
            throw new Error(result.error);
        }
        console.log("r_____4______")
        return result;
    }

    const getMe = async (name, token) => {
        setUser(await request("GET", "/contract/getMe", undefined, token));
        setName(name);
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
            await getMe(name, res.token);
        }
        catch(e){
            console.log("error in getMe")
            console.error(e)
        }
    }

    const register = async (org, name, password, producingRegions, availableRegions, currentRegion, desc) => {
        try{
            console.log("register________1________")
            const res = await request("POST", "/register", {org, name, password, producingRegions, availableRegions, currentRegion, desc});
            console.log("reg________2________")
            if(!res.ok){
                console.log("reg________3________")
                console.error(res.message)
            }
            console.log("reg________4________")
            await getMe(name, res.token);
            console.log("reg________5________")
        }
        catch(e){
            console.log("req________6________")
            console.error(e)
            throw new Error(e)
        }
    }

    const logout = () => {
        setToken("");
        setName("");
        setUser("");
        localStorage.removeItem("name");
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
        name,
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