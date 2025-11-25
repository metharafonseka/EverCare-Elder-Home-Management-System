import React, { useEffect, useState } from 'react';

const EventReport = () => {
  const [events, setEvents] = useState([]);

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    const res = await fetch("http://localhost:5000/api/events");
    const data = await res.json();
    setEvents(data);
  };

  return (
    <div className="p-10 font-sans">
      <h1 className="text-4xl font-bold text-green-600 mb-4">EverCare</h1>
      <h2 className="text-2xl font-semibold mb-2">Event List Report</h2>
      <p className="mb-1">Date Generated: {new Date().toLocaleDateString()}</p>
      <p className="mb-6">Filters Applied: None</p>
      <hr className="mb-6" />

      <table className="w-full border-collapse">
        <thead>
          <tr className="bg-green-500 text-white text-left">
            <th className="px-4 py-2 border">#</th>
            <th className="px-4 py-2 border">Event Name</th>
            <th className="px-4 py-2 border">Date</th>
            <th className="px-4 py-2 border">Time</th>
          </tr>
        </thead>
        <tbody>
          {events.map((event, index) => (
            <tr key={event._id} className={index % 2 === 0 ? 'bg-green-50' : 'bg-white'}>
              <td className="px-4 py-2 border">{index + 1}</td>
              <td className="px-4 py-2 border">{event.title}</td>
              <td className="px-4 py-2 border">{new Date(event.date).toLocaleDateString()}</td>
              <td className="px-4 py-2 border">{event.time}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default EventReport;
