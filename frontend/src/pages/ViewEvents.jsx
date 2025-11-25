import React, { useEffect, useState } from 'react';

const ViewEvents = () => {
  const [events, setEvents] = useState([]);
  const [searchTitle, setSearchTitle] = useState('');
  const [searchDate, setSearchDate] = useState('');

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    const res = await fetch("http://localhost:5000/api/events");
    const data = await res.json();
    setEvents(data);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-blue-50 p-6 lg:p-12 flex items-center justify-center">
      <div className="w-full max-w-4xl bg-white rounded-2xl shadow-2xl p-8">
        <h1 className="text-4xl font-bold text-center text-gray-900 mb-8 tracking-tight">
          View Scheduled Events
        </h1>

        {/* Search Filters */}
        <div className="mb-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            type="text"
            placeholder="Search by title"
            value={searchTitle}
            onChange={(e) => setSearchTitle(e.target.value)}
            className="p-3 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-indigo-400 focus:outline-none"
          />
          <input
            type="date"
            value={searchDate}
            onChange={(e) => setSearchDate(e.target.value)}
            className="p-3 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-indigo-400 focus:outline-none"
          />
        </div>

        {/* Events List */}
        <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2 custom-scrollbar">
          {events.length === 0 ? (
            <p className="text-center text-gray-500 italic">No events found.</p>
          ) : (
            events
              .filter((event) => {
                const matchesTitle = event.title.toLowerCase().includes(searchTitle.toLowerCase());
                const matchesDate = searchDate === '' || event.date.startsWith(searchDate);
                return matchesTitle && matchesDate;
              })
              .map((event) => (
                <div
                  key={event._id}
                  className="flex justify-between items-center bg-gradient-to-r from-gray-50 to-white p-5 rounded-xl border border-gray-100 shadow-md"
                >
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-800">{event.title}</h3>
                    <p className="text-sm text-gray-600">
                      {new Date(event.date).toLocaleDateString()} at{' '}
                      <span className="font-medium">{event.time}</span>
                    </p>
                  </div>
                </div>
              ))
          )}
        </div>
      </div>

      {/* Custom Scrollbar Styling */}
      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 8px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #f1f1f1;
          border-radius: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #a1a1aa;
          border-radius: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #78788a;
        }
      `}</style>
    </div>
  );
};

export default ViewEvents;
