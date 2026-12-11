import {Button, FormControl} from "react-bootstrap";
import {useContext, useState} from "react";
import {Context} from "../../core/Context.jsx";

export const RegisterCard = () => {

    const {register} = useContext(Context)

    const [params, setParams] = useState([]);

    const createRequest = async() => {
        if(Object.keys(params).length !== params.length) {
            throw new Error("all params must be filled")
        }
        let arr = params;
        params.forEach((param, index)  => {
            if(param.includes(",")){
                arr[index] = JSON.stringify(param.split(","))
            }
        })
        setParams(arr);
        console.log(arr)
        await register(...params)
    }

    return (
        <>
            <h1>Действия для админа:</h1>
            <div className="container">
                <h2>зарегестрировать пользователя</h2>
                {
                    ["организация(org1,org2)", "роль", "имя(логин)","пароль", "название организации", "тип организации(operator\\distributor...)", "описание", "регион(ы)", "контактные данные"]
                        .map((input, index) => (
                            <div key={index}>
                                <p style={{marginBottom: 0, marginTop: "10px"}}>{input}</p>
                                <FormControl onChange={e => {
                                    let arr = params;
                                    arr[index] = e.target.value;
                                    setParams(arr);
                                }} name={input}/>
                            </div>
                        ))
                }
                <Button onClick={async() => {
                    console.log(...params)
                    await createRequest()
                }}>зарегестрировать пользователя</Button>
            </div>
        </>
    )
}