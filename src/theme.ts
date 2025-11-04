import type {ThemeConfig} from "antd";


export const theme: ThemeConfig = {
    token: {
        colorPrimary: "#4f3f8b", // theo palette bạn đã dùng
    },
    components: {
        Button: {borderRadius: 12},
        Card: {borderRadius: 16},
    },
};