import {Button, FormControl} from "react-bootstrap";
import {useContext, useState} from "react";
import {Context} from "../../core/Context.jsx";

export const FunctionCard = ({actionRU, inputs, action, isPost}) => {

    const {post, get} = useContext(Context)
    const [params, setParams] = useState([])

    const createRequest = async (action) => {
        if(Object.keys(params).length !== params.length) {
            console.error("all params must be filled")
            throw new Error("all params must be filled")
        }
        let arr = params;
        params.forEach((param, index)  => {
            if(param.includes(",")){
                arr[index] = JSON.stringify(param.split(","))
            }
        })
        setParams(arr);
        console.log(action, arr)
        isPost ? await post(action, params) : await get(action, params);
    }

    return (
        <div className="container">
            <h2>{actionRU}</h2>
            {inputs.map((input, index) => (
                <div key={index}>
                    <p style={{marginBottom: 0, marginTop: "10px"}}>{input}</p>
                    <FormControl onChange={e => {
                        let arr = params;
                        arr[index] = e.target.value;
                        setParams(arr);
                    }} name={action}/>
                </div>
            ))}
            <Button onClick={async() => await createRequest(action)}>{actionRU}</Button>
        </div>
    )
}