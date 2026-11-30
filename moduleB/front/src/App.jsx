import {RouterProvider} from "react-router-dom";
import {ContextProvider} from "./core/Context.jsx";
import {Router} from "./core/Router.jsx";
import "./index.css"
import "bootstrap/dist/css/bootstrap.min.css"

function App() {
  return (
    <>
      <ContextProvider>
        <RouterProvider router={Router}></RouterProvider>
      </ContextProvider>
    </>
  )
}

export default App
