import { combineReducers } from "@reduxjs/toolkit";
import authReducer from "./slices/authSlice";
import menuReducer from './slices/menuSlice'

const rootReducer = combineReducers({
    auth : authReducer ,
    menu : menuReducer
})
export default rootReducer