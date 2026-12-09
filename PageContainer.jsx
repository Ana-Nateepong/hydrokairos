import React from "react";

export function PageContainer({ title, subtitle, badge, actions, children }) {
  return (
    <div className="page-container">
      <div className="page-heading">
        <div>
          <h1>{title}</h1>
          {subtitle && <p>{subtitle}</p>}
        </div>
        {(badge || actions) && (
          <div className="page-heading-right">
            {badge}
            {actions}
          </div>
        )}
      </div>
      {children}
    </div>
  );
}
