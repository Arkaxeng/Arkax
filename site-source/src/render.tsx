import React from "react";
import { renderToString } from "react-dom/server";
import Home from "./home";
import Privacy from "./privacy";
export function render(isPrivacy:boolean){return renderToString(isPrivacy?<Privacy/>:<Home/>)}

export { pageMeta } from "./seo";
