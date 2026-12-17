import React from "react";
import { createRoot } from "react-dom/client";
import { GraduationCap } from "lucide-react";
import Page from "./Students";
import "./style.css";
createRoot(document.querySelector("#root")).render(
  <>
    <header>
      <nav>
        <strong>
          <GraduationCap /> Student API
        </strong>
        <small>STUDENT DIRECTORY</small>
      </nav>
    </header>
    <main>
      <Page />
    </main>
  </>,
);
