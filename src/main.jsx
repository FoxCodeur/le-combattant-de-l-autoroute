import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./components/App/App.jsx";
import "./styles/index.scss";
import ChapterProvider from "./context/ChapterProvider";
import StatNotificationProvider from "./context/StatNotificationProvider"; // << Ajoute ceci

const root = createRoot(document.getElementById("root"));

root.render(
  <StrictMode>
    <StatNotificationProvider>
      <ChapterProvider>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </ChapterProvider>
    </StatNotificationProvider>
  </StrictMode>
);
