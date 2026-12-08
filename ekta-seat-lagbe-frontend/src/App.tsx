import Header from "./components/Header";
import Home from "./components/Home";
import Footer from "./components/Footer";
import { installExternalLinkSafety } from "./utils.js";
import { installAnimations } from "./animations";
import { useEffect } from "react";
export default function App(){useEffect(()=>{installExternalLinkSafety(); return installAnimations();},[]);return <><Header/><Home/><Footer/></>;}
