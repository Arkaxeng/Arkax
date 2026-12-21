import React from "react";
import { hydrateRoot } from "react-dom/client";
import Home from "./home";
import Privacy from "./privacy";
hydrateRoot(document.getElementById("arkax-root")!, location.pathname.startsWith("/privacy") ? <Privacy/> : <Home/>);
