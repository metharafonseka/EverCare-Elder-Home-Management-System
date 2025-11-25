import React, { useEffect, useState } from 'react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const EventCRUD = () => {
  const [events, setEvents] = useState([]);
  const [eventData, setEventData] = useState({ title: '', date: '', time: '' });
  const [editingId, setEditingId] = useState(null);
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (editingId) {
      await fetch(`http://localhost:5000/api/events/${editingId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(eventData),
      });
      setEditingId(null);
    } else {
      await fetch('http://localhost:5000/api/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(eventData),
      });
    }
    setEventData({ title: '', date: '', time: '' });
    fetchEvents();
  };

  const handleEdit = (event) => {
    setEventData({ title: event.title, date: event.date, time: event.time });
    setEditingId(event._id);
  };

  const handleDelete = async (id) => {
    await fetch(`http://localhost:5000/api/events/${id}`, { method: 'DELETE' });
    fetchEvents();
  };

  const generatePDFReport = () => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();

    // Define color scheme matching the Resident List Report
    const green600 = [34, 197, 94]; // Table header color
    const green100 = [209, 250, 229]; // Border color
    const white = [255, 255, 255]; // Background
    const textColor = [55, 65, 81]; // Gray-700 for text

    // Render header
    const renderHeader = (pageNumber) => {
      if (pageNumber === 1) {
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(24);
        doc.setTextColor(...green600);
        doc.text('EverCare', 14, 20);
        doc.setTextColor(...textColor);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(18);
        const reportTitle = 'Event List Report';
        const reportTitleWidth = doc.getTextWidth(reportTitle);
        doc.text(reportTitle, (pageWidth - reportTitleWidth) / 2, 35);
        doc.setFontSize(12);
        doc.text(`Date Generated: ${new Date().toLocaleDateString()}`, 14, 50);
        doc.text('Filters Applied: None', 14, 60);
        doc.setLineWidth(0.25);
        doc.setDrawColor(...textColor);
        doc.line(14, 65, pageWidth - 14, 65);
        return 70;
      } else {
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(12);
        doc.setTextColor(...green600);
        doc.text('EverCare', 14, 15);
        doc.setFontSize(10);
        doc.setTextColor(...textColor);
        doc.text('Event List Report (Continued)', 14, 22);
        return 30;
      }
    };

    // Generate table
    autoTable(doc, {
      head: [['Res ID', 'Title', 'Date', 'Time']],
      body: events.map((event, index) => [
        index + 1,
        event.title,
        new Date(event.date).toLocaleDateString(),
        event.time,
      ]),
      startY: renderHeader(1),
      theme: 'grid',
      styles: { fontSize: 9, textColor: textColor, font: 'helvetica', fillColor: white, lineColor: green100, lineWidth: 0.1 },
      headStyles: { fillColor: green600, textColor: white, fontStyle: 'bold', lineColor: green100, lineWidth: 0.1 },
      alternateRowStyles: { fillColor: green100 },
      margin: { top: 70, left: 14, right: 14 },
      didDrawPage: (data) => {
        if (data.pageNumber > 1) {
          data.settings.startY = renderHeader(data.pageNumber);
        }
      },
    });

    // Add footer
    const pageCount = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(10);
      doc.setTextColor(...textColor);
      doc.setFont('helvetica', 'italic');
      doc.text(`Page ${i} of ${pageCount}`, pageWidth - 30, doc.internal.pageSize.getHeight() - 10);
      doc.text('EverCare Elder Home', 14, doc.internal.pageSize.getHeight() - 10);
    }

    doc.save('event_list_report.pdf');
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-6xl mx-auto bg-white rounded-lg shadow-lg p-6">
        <h1 className="text-2xl font-bold text-green-800 mb-2">Event Management Dashboard</h1>
        <p className="text-gray-600 mb-4">Manage and review all events</p>
        <div className="flex space-x-4 mb-6">
          <button
            onClick={generatePDFReport}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition flex items-center"
          >
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"></path>
            </svg>
            Generate Report
          </button>
        </div>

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

        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-green-600 text-white">
                <th className="p-3 text-left">RES ID</th>
                <th className="p-3 text-left">TITLE</th>
                <th className="p-3 text-left">DATE</th>
                <th className="p-3 text-left">TIME</th>
                <th className="p-3 text-left">ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {events.length === 0 ? (
                <tr>
                  <td colSpan="5" className="p-4 text-center text-gray-500">
                    No events scheduled yet.
                  </td>
                </tr>
              ) : (
                events
                  .filter((event) => {
                    const matchesTitle = event.title.toLowerCase().includes(searchTitle.toLowerCase());
                    const matchesDate = searchDate === '' || event.date.startsWith(searchDate);
                    return matchesTitle && matchesDate;
                  })
                  .map((event, index) => (
                    <tr key={event._id} className="border-b hover:bg-gray-50">
                      <td className="p-3">{index + 1}</td>
                      <td className="p-3">{event.title}</td>
                      <td className="p-3">{new Date(event.date).toLocaleDateString()}</td>
                      <td className="p-3">{event.time}</td>
                      <td className="p-3 flex space-x-2">
                        <button
                          onClick={() => handleEdit(event)}
                          className="bg-blue-500 text-white px-3 py-1 rounded hover:bg-blue-600 transition"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(event._id)}
                          className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600 transition"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))
              )}
            </tbody>
          </table>
        </div>

        {/* Form Section */}
        <form onSubmit={handleSubmit} className="mt-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="relative">
              <input
                type="text"
                placeholder="Event Title"
                value={eventData.title}
                onChange={(e) => setEventData({ ...eventData, title: e.target.value })}
                required
                className="w-full p-4 border border-gray-200 rounded-xl bg-gray-50 text-gray-700 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200 shadow-sm placeholder-gray-400"
              />
              <span className="absolute -top-2 left-3 px-2 text-xs text-gray-500 bg-white">Title</span>
            </div>
            <div className="relative">
              <input
                type="date"
                value={eventData.date}
                onChange={(e) => setEventData({ ...eventData, date: e.target.value })}
                required
                className="w-full p-4 border border-gray-200 rounded-xl bg-gray-50 text-gray-700 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200 shadow-sm"
              />
              <span className="absolute -top-2 left-3 px-2 text-xs text-gray-500 bg-white">Date</span>
            </div>
            <div className="relative">
              <input
                type="text"
                placeholder="Event Time (e.g., 14:30)"
                value={eventData.time}
                onChange={(e) => setEventData({ ...eventData, time: e.target.value })}
                required
                className="w-full p-4 border border-gray-200 rounded-xl bg-gray-50 text-gray-700 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200 shadow-sm placeholder-gray-400"
              />
              <span className="absolute -top-2 left-3 px-2 text-xs text-gray-500 bg-white">Time</span>
            </div>
          </div>
          <button
            type="submit"
            className="w-full bg-gradient-to-r from-indigo-600 to-blue-600 text-white py-3 rounded-xl hover:from-indigo-700 hover:to-blue-700 transition-all duration-300 shadow-lg font-semibold text-lg transform hover:-translate-y-1"
          >
            {editingId ? 'Update Event' : 'Create Event'}
          </button>
        </form>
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

export default EventCRUD;