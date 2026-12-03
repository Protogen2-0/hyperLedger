import {Button, FormControl} from "react-bootstrap";
import {useContext, useState} from "react";
import {Context} from "../../core/Context.jsx";

export const FunctionCard = ({actionRU, inputs, action}) => {

    const {get} = useContext(Context)
    const [params, setParams] = useState([])

    const createRequest = async (action) => {
        if(Object.keys(params).length !== params.length) {
            throw new Error("all params must be filled")
        }
        console.log(action, params)
        await get(action, params);
    }

    return (
        <div className="container">
            <h2>{actionRU}</h2>
            {inputs.map((input, index) => (
                <div key={index}>
                    <p>{input}</p>
                    <FormControl onChange={e => {
                        let arr = params;
                        arr[index] = e.target.value;
                        setParams(arr);
                    }}/>
                </div>
            ))}
            <Button onClick={async() => await createRequest(action)}>{actionRU}</Button>
        </div>
    )
}