import logo from "./logo.svg";
import "./App.css";
import AppRoutes from "./Routes";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

function App() {
  return (
    <>
      <AppRoutes />;
      <ToastContainer position="top-right" autoClose={3000} />
    </>
  );
}

export default App;
