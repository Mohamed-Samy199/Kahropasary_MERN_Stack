import { RouterProvider, createBrowserRouter } from "react-router-dom";
import { ToastContainer } from "react-toastify"
import { Home } from "./Pages/Home/Home";
import MainLayout from "./MainLayout/MainLayout";
import Register from "./Pages/Register/Register";
import Login from "./Pages/Login/Login";
import { useContext } from "react";
import { AuthContext } from "./Context/auth";
import CameraDetails from "./Pages/CameraDetails/CameraDetails";
import UpdateCamera from "./Pages/UpdateCamera/UpdateCamera";
import SoldiersManoob from "./Pages/SoldiersManoob/SoldiersManoob";
import SoldierPoint from "./Pages/SoldierPoint/SoldierPoint";



const App = () => {
    const { userData } = useContext(AuthContext);

    let routes = createBrowserRouter([
        {
            path: '/',
            element: <MainLayout />,
            children: [
                { index: true, element: <Home /> },
                { path: "register", element: <Register /> },
                { path: "login", element: <Login /> },
                { path: "camera-details/:_id/:name", element:<CameraDetails/>},
                { path: "camera-details/:_id/:name/update", element:<UpdateCamera/>},
                { path: "soldiers-manoob", element:<SoldiersManoob/>},
                { path: "soldiers-point", element:<SoldierPoint/>},

                
            ]
        }
    ]);

    return (
        <div>
            <ToastContainer theme="colored" />
            <RouterProvider router={routes} />
        </div>
    )
}

export default App;