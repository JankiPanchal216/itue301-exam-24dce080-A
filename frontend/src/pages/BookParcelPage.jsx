import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import { api } from '../api';

export default function BookParcelPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [hubs, setHubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [hubError, setHubError] = useState('');
  // These state values control what appears in the booking form fields.
  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weight, setWeight] = useState('');
  const [serviceType, setServiceType] = useState('standard');
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);
  const [trackingId, setTrackingId] = useState('');

  const weightKg = Number(weight);
  const validWeight = weightKg >= 0.1 && weightKg <= 30;
  // Derive the estimate during each render from weight and service type.
  const estimate = validWeight
    ? Math.round((50 + 20 * weightKg) * (serviceType === 'express' ? 1.5 : 1))
    : null;

  useEffect(() => {
    // Fetch the hub list on entry and cancel the request when the page closes.
    const controller = new AbortController();
    api('/hubs', { signal: controller.signal })
      .then(data => setHubs(data.hubs))
      .catch(() => {
        if (!controller.signal.aborted) setHubError('Unable to load origin hubs. Please try again.');
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, []);

  async function submit(event) {
    event.preventDefault();
    setPending(true);
    setError('');
    setTrackingId('');
    try {
      // Send the form values and display the tracking ID returned by Express.
      const { parcel } = await api('/parcels', {
        token, method: 'POST', body: { originHubId, destinationCity, weightKg, serviceType },
      });
      setTrackingId(parcel.trackingId);
    } catch (failure) {
      if (failure.status === 401) {
        logout();
        navigate('/', { replace: true });
      } else {
        setError(failure.message);
      }
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <div className="page-heading">
        <h1>Book a parcel</h1>
        <p>Choose a pickup hub and enter your shipment details.</p>
      </div>
      <form className="card fields booking" onSubmit={submit}>
        {hubError && <p className="notice error" role="alert">{hubError}</p>}
        <label>Origin hub
          <select required value={originHubId} onChange={event => setOriginHubId(event.target.value)} disabled={loading || Boolean(hubError)}>
            <option value="">{loading ? 'Loading hubs…' : 'Select a hub'}</option>
            {hubs.map(hub => <option key={hub._id} value={hub._id} disabled={!hub.isOperational}>{hub.name}, {hub.city}{!hub.isOperational ? ' (closed)' : ''}</option>)}
          </select>
        </label>
        <label>Destination city<input required value={destinationCity} onChange={event => setDestinationCity(event.target.value)} /></label>
        <div className="form-row">
          <label>Weight (kg)<input type="number" inputMode="decimal" min="0.1" max="30" step="any" required value={weight} onChange={event => setWeight(event.target.value)} /></label>
          <label>Service type
            <select value={serviceType} onChange={event => setServiceType(event.target.value)}>
              <option value="standard">Standard</option>
              <option value="express">Express</option>
            </select>
          </label>
        </div>
        <p className="estimate" aria-live="polite">Estimated charge: <strong>{estimate === null ? '₹—' : `₹${estimate}`}</strong></p>
        {error && <p className="notice error" role="alert">{error}</p>}
        {trackingId && <p className="notice success" role="status">Booked. Tracking ID <strong>{trackingId}</strong> · <Link to="/my-parcels">View My Parcels</Link></p>}
        <button className="button" disabled={pending || loading || !originHubId}>{pending ? 'Booking…' : 'Book parcel'}</button>
      </form>
    </>
  );
}
