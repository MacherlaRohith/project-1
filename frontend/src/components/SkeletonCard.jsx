import React from "react";

const SkeletonCard = () => {
  return (
    <div className="skeleton-card skeleton" style={{ border: "1px solid var(--border-card)", background: "var(--bg-card)" }}>
      <div className="skeleton-img skeleton"></div>
      <div className="skeleton-title skeleton"></div>
      <div className="skeleton-text skeleton" style={{ width: "50%" }}></div>
      <div className="skeleton-text skeleton" style={{ width: "30%", marginBottom: "16px" }}></div>
      <div style={{ marginTop: "auto" }}>
        <div className="skeleton-btn skeleton"></div>
      </div>
    </div>
  );
};

export default SkeletonCard;
