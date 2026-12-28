import React from 'react';
import { Link } from 'react-router-dom';
import { BriefcaseIcon, ArrowRightIcon } from '../components/Icons';

export default function NotFound() {
  return (
    <div className="page-container page-container-narrow">
      <div className="empty-state" style={{ marginTop: '2.5rem' }}>
        <div className="empty-icon">
          <BriefcaseIcon width={24} height={24} />
        </div>
        <h1 className="empty-title" style={{ fontSize: '1.35rem' }}>Page not found</h1>
        <p className="empty-desc">
          The page you are looking for doesn&apos;t exist or may have been moved.
        </p>
        <Link to="/" className="btn btn-primary">
          Back to Open Positions
          <ArrowRightIcon width={16} height={16} />
        </Link>
      </div>
    </div>
  );
}
