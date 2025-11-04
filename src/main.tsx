import ReactDOM from "react-dom/client";
import {ConfigProvider} from "antd";
import {theme} from "./theme";
import App from "./App";
import "antd/dist/reset.css";


ReactDOM.createRoot(document.getElementById("root")!).render(
    <ConfigProvider theme={theme}>
        <App/>
    </ConfigProvider>
);