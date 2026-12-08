import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import ParcelCard, { statusLabels } from '../components/ParcelCard';
import { api } from '../api';

export default function MyParcelsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');
  const [cancelling, setCancelling] = useState({});
  const [cancelError, setCancelError] = useState('');

  useEffect(() => {
    // Reload for the current token and cancel an old request if the session changes.
    const controller = new AbortController();

    async function load() {
      setLoading(true);
      setError('');
      try {
        const data = await api('/parcels/my', { token, signal: controller.signal });
        if (!controller.signal.aborted) setParcels(data.parcels);
      } catch (failure) {
        if (controller.signal.aborted) return;
        // Clear an expired session and show a load error for other failures.
        if (failure.status === 401) {
          logout();
          navigate('/', { replace: true });
        } else {
          setError('Unable to load your parcels. Please try again.');
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    load();
    return () => controller.abort();
  }, [token, logout, navigate]);

  async function cancel(trackingId) {
    // The card sends a tracking ID, and the API route needs the MongoDB document ID.
    const parcel = parcels.find(item => item.trackingId === trackingId);
    if (!parcel || cancelling[trackingId]) return;
    setCancelError('');
    setCancelling(current => ({ ...current, [trackingId]: true }));
    try {
      const data = await api(`/parcels/${parcel._id}/cancel`, { token, method: 'PATCH' });
      // Replace only the cancelled parcel with the server response.
      setParcels(current => current.map(item => item._id === parcel._id ? data.parcel : item));
    } catch (failure) {
      if (failure.status === 401) {
        logout();
        navigate('/', { replace: true });
      } else {
        setCancelError(failure.message);
      }
    } finally {
      setCancelling(current => ({ ...current, [trackingId]: false }));
    }
  }

  // Filter the loaded array during render without sending another request.
  const visible = parcels.filter(parcel => filter === 'all' || parcel.status === filter);

  return (
    <>
      <div className="page-heading list-heading">
        <div><h1>My Parcels</h1><p>Track the parcels you’ve booked.</p></div>
        <Link className="button" to="/book">Book a parcel</Link>
      </div>
      <div className="filter-row">
        <label>Status
          <select value={filter} onChange={event => setFilter(event.target.value)}>
            <option value="all">All</option>
            {Object.entries(statusLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
      </div>
      {loading && <p role="status">Loading your parcels…</p>}
      {error && <p className="notice error" role="alert">{error}</p>}
      {cancelError && <p className="notice error" role="alert">{cancelError}</p>}
      {!loading && !error && visible.length === 0 && (
        <p className="card empty">{filter === 'all' ? 'You have no parcels yet.' : 'No parcels match this status.'}</p>
      )}
      {!loading && !error && (
        <div className="parcel-grid">
          {visible.map(parcel => (
            <ParcelCard key={parcel._id} {...parcel} cancelling={cancelling[parcel.trackingId]} onCancel={cancel} />
          ))}
        </div>
      )}
    </>
  );
}
