import React from "react";

export const Icon: React.FC = () => {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        width: "32px",
        height: "32px",
      }}
    >
      <img
        src="/assets/home/favicon.svg"
        alt="Firewatch Icon"
        style={{
          width: "28px",
          height: "28px",
          objectFit: "contain",
          display: "block",
        }}
      />
    </div>
  );
};

