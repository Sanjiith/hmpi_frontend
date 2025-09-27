import React from 'react';

export default function Card(props) {
  const { title, headerRight, className, children } = props;
  
  return (
    <div className={`card card-shadcn mb-3 ${className || ''}`}>
      <div className="card-header d-flex justify-content-between align-items-center flex-column flex-md-row gap-2 gap-md-0">
        <div className="fw-semibold text-center text-md-start">
          {title || ''}
        </div>
        {headerRight && (
          <div className="d-flex justify-content-center justify-content-md-end">
            {headerRight}
          </div>
        )}
      </div>
      <div className="card-body">
        {children}
      </div>
    </div>
  );
}