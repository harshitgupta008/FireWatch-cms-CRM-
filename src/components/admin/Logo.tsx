import React from "react";

export const Logo: React.FC = () => {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "12px 0",
      }}
    >
      <img
        src="/assets/navbar/logo.svg"
        alt="Firewatch Logo"
        style={{
          width: "220px",
          maxWidth: "100%",
          height: "auto",
          maxHeight: "65px",
          objectFit: "contain",
          display: "block",
        }}
      />
    </div>
  );
};

