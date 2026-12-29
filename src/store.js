
import {configureStore,createSlice} from '@reduxjs/toolkit';
const slice=createSlice({name:'app',initialState:{user:JSON.parse(localStorage.getItem('kr_user')||'null'),view:'dashboard',orders:[],clients:[],products:[],production:[],dashboard:{},settings:{},demo:false},
reducers:{setUser:(s,a)=>{s.user=a.payload},setView:(s,a)=>{s.view=a.payload},setData:(s,a)=>{Object.assign(s,a.payload)},setDemo:(s,a)=>{s.demo=a.payload}}});
export const {setUser,setView,setData,setDemo}=slice.actions;
export const store=configureStore({reducer:{app:slice.reducer}});
