
import React, { useEffect, useState } from 'react';
import Head from 'next/head';


export default function ShowSchools() {
  const [schools, setSchools] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/schools')
      .then((r) => r.json())
      .then((data) => {
        setSchools(data);
        setLoading(false);
      })
      .catch((e) => {
        console.error(e);
        setLoading(false);
      });
  }, []);

  return (
    <>
      <Head>
        <title>Schools</title>
      </Head>
      <main className="container">
        <h1 className="title">Schools</h1>
        {loading ? <p>Loading...</p> : (
          <div className="grid">
            {schools.length === 0 && <p>No schools found. Add one!</p>}
            {schools.map((s) => (
              <div key={s.id} className="card">
                <div className="imgWrap">
                  {s.image ? (
                    <img src={s.image} alt={s.name} />
                  ) : (
                    <div className="placeholder">No image</div>
                  )}
                </div>
                <div className="info">
                  <h3 className="name">{s.name}</h3>
                  <p className="city">{s.city}</p>
                  <p className="address">{s.address}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </>
  );
}
