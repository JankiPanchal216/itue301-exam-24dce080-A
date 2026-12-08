import React from 'react';

export default function AgentPanel() {
  return (
    <>
      <div className="page-heading"><h1>Agent Panel</h1></div>
      <section className="card empty" aria-labelledby="status-heading">
        <h2 id="status-heading">Status updates</h2>
        <p>Parcel status tools will appear here.</p>
      </section>
    </>
  );
}
