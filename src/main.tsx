import React from "react";
import ReactDOM from "react-dom/client";
import "./styles.css";

const root = ReactDOM.createRoot(document.getElementById("root")!);
import("./App")
  .then(({ default: App }) => root.render(<React.StrictMode><App /></React.StrictMode>))
  .catch((e) => root.render(
    <div style={{ padding: 24, direction: "rtl", lineHeight: 2 }}>
      <h2>خطا در راه‌اندازی برنامه</h2>
      <p>تنظیمات Firebase (کلید API) در این نسخه قرار داده نشده است.</p>
      <pre style={{ direction: "ltr", whiteSpace: "pre-wrap", opacity: 0.7 }}>{String(e)}</pre>
    </div>
  ));
