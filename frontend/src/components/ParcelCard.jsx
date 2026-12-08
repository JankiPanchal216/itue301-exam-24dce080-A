import React from 'react';

export const statusLabels = {
  booked: 'Booked',
  'in-transit': 'In transit',
  'out-for-delivery': 'Out for delivery',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

const statusColors = {
  booked: 'blue',
  'in-transit': 'orange',
  'out-for-delivery': 'purple',
  delivered: 'green',
  cancelled: 'gray',
};

// The parent supplies both the parcel fields and the callback for cancellation.
export default function ParcelCard({
  trackingId, destinationCity, weightKg, serviceType, status, charge, onCancel, cancelling,
}) {
  return (
    <article className="card parcel">
      <div className="parcel-header">
        <div>
          <p className="tracking-id">{trackingId}</p>
          <h2>{destinationCity}</h2>
        </div>
        <span className={`pill ${statusColors[status]}`}>{statusLabels[status]}</span>
      </div>
      <dl className="parcel-details">
        <div><dt>Weight</dt><dd>{weightKg} kg</dd></div>
        <div><dt>Service</dt><dd>{serviceType === 'express' ? <span className="express">EXPRESS</span> : 'Standard'}</dd></div>
        <div><dt>Charge</dt><dd>₹{charge}</dd></div>
      </dl>
      {status === 'booked' && (
        <button
          type="button"
          className="button secondary"
          disabled={cancelling}
          onClick={() => onCancel(trackingId)}
        >
          {cancelling ? 'Cancelling…' : 'Cancel'}
        </button>
      )}
    </article>
  );
}
