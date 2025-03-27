import React, { useEffect, useState } from 'react';
import { Pie, Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  LineElement,
  PointElement,
} from 'chart.js';

// Register Chart.js components for pie and line charts
ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, LineElement, PointElement);

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalResidents: 0,
    totalCaregivers: 0,
    totalFinancialContributions: 0,
  });

  useEffect(() => {
    fetch('http://localhost:5000/api/stats/totals')
      .then(response => response.json())
      .then(data => {
        // Convert $numberDecimal object to a number if it exists
        const processedData = {
          totalResidents: data.totalResidents || 0,
          totalCaregivers: data.totalCaregivers || 0,
          totalFinancialContributions: data.totalFinancialContributions?.$numberDecimal
            ? Number(data.totalFinancialContributions.$numberDecimal)
            : data.totalFinancialContributions || 0,
        };
        setStats(processedData);
      })
      .catch(error => console.error('Error fetching stats:', error));
  }, []);

  // Calculate percentages for the pie chart
  const totalPeople = stats.totalResidents + stats.totalCaregivers;
  const residentsPercentage = totalPeople > 0 ? (stats.totalResidents / totalPeople) * 100 : 0;
  const caregiversPercentage = totalPeople > 0 ? (stats.totalCaregivers / totalPeople) * 100 : 0;

  // Prepare data for the pie chart with purple shades
  const pieChartData = {
    labels: ['Residents', 'Caregivers'],
    datasets: [
      {
        label: 'Percentage',
        data: [residentsPercentage, caregiversPercentage],
        backgroundColor: ['#6D28D9', '#A78BFA'], // Purple shades for the chart
        borderColor: ['#5B21B6', '#8B5CF6'],
        borderWidth: 1,
      },
    ],
  };

  const pieChartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
        labels: {
          font: {
            size: 14,
            family: 'Inter, sans-serif',
          },
          color: '#4B5563', // Gray text for legend
        },
      },
      title: {
        display: true,
        text: 'Residents vs Caregivers Distribution',
        font: { size: 16, weight: 'bold', family: 'Inter, sans-serif' },
        color: '#1F2937', // Dark gray for title
      },
      tooltip: {
        callbacks: {
          label: function (context) {
            return `${context.label}: ${context.raw.toFixed(2)}%`;
          },
        },
      },
    },
  };

  // Mock data for Latest Events
  const latestEvents = [
    { id: 43, description: 'Community Health Checkup', organizer: 'Health Dept', date: '2025-01-10 / 22:08' },
    { id: 41, description: 'Caregiver Training Session', organizer: 'Training Team', date: '2024-12-16 / 23:14' },
    { id: 31, description: 'Resident Social Event', organizer: 'Events Team', date: '2024-12-11 / 14:30' },
    { id: 20, description: 'Annual General Meeting', organizer: 'Admin Board', date: '2024-11-13 / 21:43' },
    { id: 19, description: 'Wellness Workshop', organizer: 'Wellness Team', date: '2024-11-11 / 02:23' },
  ];

  // Mock data for Latest Contributions
  const latestContributions = [
    { id: 28, amount: '$500', donor: 'John Doe', date: '2025-01-24 / 11:19' },
    { id: 22, amount: '$300', donor: 'Jane Smith', date: '2024-10-28 / 14:36' },
    { id: 4, amount: '$1000', donor: 'Community Fund', date: '2024-10-23 / 20:00' },
    { id: 17, amount: '$200', donor: 'Anonymous', date: '2024-10-16 / 10:21' },
    { id: 12, amount: '$750', donor: 'Local Business', date: '2024-10-15 / 09:15' },
  ];

  // Mock data for Caregiver Count by Month
  const caregiverCountByMonth = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    data: [5, 3, 7, 4, 2, 0, 0, 0, 0, 0, 0, 0], // Mock caregiver counts
  };

  // Prepare data for the line chart
  const lineChartData = {
    labels: caregiverCountByMonth.labels,
    datasets: [
      {
        label: 'Caregivers (2025)',
        data: caregiverCountByMonth.data,
        fill: true,
        backgroundColor: 'rgba(109, 40, 217, 0.2)', // Light purple fill
        borderColor: '#6D28D9', // Purple line
        tension: 0.4,
      },
    ],
  };

  const lineChartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
        labels: {
          font: {
            size: 14,
            family: 'Inter, sans-serif',
          },
          color: '#4B5563',
        },
      },
      title: {
        display: true,
        text: 'Caregiver Count by Month',
        font: { size: 16, weight: 'bold', family: 'Inter, sans-serif' },
        color: '#1F2937',
      },
    },
    scales: {
      x: {
        title: {
          display: true,
          text: 'Month',
          font: { size: 14, family: 'Inter, sans-serif' },
          color: '#4B5563',
        },
      },
      y: {
        title: {
          display: true,
          text: 'Number of Caregivers',
          font: { size: 14, family: 'Inter, sans-serif' },
          color: '#4B5563',
        },
        beginAtZero: true,
      },
    },
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Main Content */}
      <div className="p-8">
        {/* Header */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-800">Welcome Admin!</h2>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow-lg border-l-4 border-purple-600">
            <h3 className="text-lg font-semibold text-gray-600">Total Residents</h3>
            <p className="text-3xl font-bold text-purple-800 mt-2">{stats.totalResidents}</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-lg border-l-4 border-purple-600">
            <h3 className="text-lg font-semibold text-gray-600">Total Caregivers</h3>
            <p className="text-3xl font-bold text-purple-800 mt-2">{stats.totalCaregivers}</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-lg border-l-4 border-purple-600">
            <h3 className="text-lg font-semibold text-gray-600">Total Financial Contributions</h3>
            <p className="text-3xl font-bold text-purple-800 mt-2">${stats.totalFinancialContributions.toFixed(2)}</p>
          </div>
        </div>

        {/* Charts and Tables Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Pie Chart */}
          <div className="bg-white p-6 rounded-lg shadow-lg">
            <Pie data={pieChartData} options={pieChartOptions} />
          </div>

          {/* Line Chart (Caregiver Count by Month) */}
          <div className="bg-white p-6 rounded-lg shadow-lg">
            <Line data={lineChartData} options={lineChartOptions} />
          </div>
        </div>

        {/* Tables Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Latest Events Table */}
          <div className="bg-white p-6 rounded-lg shadow-lg">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Latest Events</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="text-gray-600 border-b">
                    <th className="py-2 px-4">Id</th>
                    <th className="py-2 px-4">Description</th>
                    <th className="py-2 px-4">Organizer</th>
                    <th className="py-2 px-4">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {latestEvents.map(event => (
                    <tr key={event.id} className="border-b hover:bg-gray-50">
                      <td className="py-2 px-4">{event.id}</td>
                      <td className="py-2 px-4">{event.description}</td>
                      <td className="py-2 px-4">{event.organizer}</td>
                      <td className="py-2 px-4">{event.date}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-4 text-right">
              <a href="#" className="text-purple-600 hover:underline">View All</a>
            </div>
          </div>

          {/* Latest Contributions Table */}
          <div className="bg-white p-6 rounded-lg shadow-lg">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Latest Contributions</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="text-gray-600 border-b">
                    <th className="py-2 px-4">Id</th>
                    <th className="py-2 px-4">Amount</th>
                    <th className="py-2 px-4">Donor</th>
                    <th className="py-2 px-4">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {latestContributions.map(contribution => (
                    <tr key={contribution.id} className="border-b hover:bg-gray-50">
                      <td className="py-2 px-4">{contribution.id}</td>
                      <td className="py-2 px-4">{contribution.amount}</td>
                      <td className="py-2 px-4">{contribution.donor}</td>
                      <td className="py-2 px-4">{contribution.date}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-4 text-right">
              <a href="#" className="text-purple-600 hover:underline">View All</a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;