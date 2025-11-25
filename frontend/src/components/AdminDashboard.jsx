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
    const fetchData = async () => {
      try {
        // Fetch totals stats
        const statsResponse = await fetch('http://localhost:5000/api/stats/totals');
        const statsData = await statsResponse.json();
        const processedStats = {
          totalResidents: statsData.totalResidents || 0,
          totalCaregivers: statsData.totalCaregivers || 0,
          totalFinancialContributions: statsData.totalFinancialContributions?.$numberDecimal
            ? Number(statsData.totalFinancialContributions.$numberDecimal)
            : statsData.totalFinancialContributions || 0,
        };
        setStats(processedStats);
      } catch (error) {
        console.error('Error fetching stats:', error);
      }
    };

    fetchData();
  }, []);

  // Calculate percentages for the pie chart
  const totalPeople = stats.totalResidents + stats.totalCaregivers;
  const residentsPercentage = totalPeople > 0 ? (stats.totalResidents / totalPeople) * 100 : 0;
  const caregiversPercentage = totalPeople > 0 ? (stats.totalCaregivers / totalPeople) * 100 : 0;

  // Prepare data for the pie chart with green and yellow shades
  const pieChartData = {
    labels: ['Residents', 'Caregivers'],
    datasets: [
      {
        label: 'Percentage',
        data: [residentsPercentage, caregiversPercentage],
        backgroundColor: ['#16A34A', '#FACC15'], // Green and yellow shades for the chart
        borderColor: ['#15803D', '#CA8A04'],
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

  // Mock data for Caregiver Count by Month (retained as per request)
  const caregiverCountByMonth = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    data: [5, 3, 7, 4, 2, 0, 0, 0, 0, 0, 0, 0], // Mock caregiver counts
  };

  const lineChartData = {
    labels: caregiverCountByMonth.labels,
    datasets: [
      {
        label: 'Caregivers (2025)',
        data: caregiverCountByMonth.data,
        fill: true,
        backgroundColor: 'rgba(253, 224, 71, 0.2)', // Light yellow fill (Tailwind's yellow-300 with opacity)
        borderColor: '#EAB308', // Yellow line (Tailwind's yellow-500)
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
    <div className="min-h-screen" style={{ backgroundColor: '#E6F4EA' }}>
      {/* Main Content */}
      <div className="p-8">
        {/* Header */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-800">Welcome Admin!</h2>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow-lg border-l-4 border-green-600">
            <h3 className="text-lg font-semibold text-gray-600">Total Residents</h3>
            <p className="text-3xl font-bold text-green-800 mt-2">{stats.totalResidents}</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-lg border-l-4 border-green-600">
            <h3 className="text-lg font-semibold text-gray-600">Total Caregivers</h3>
            <p className="text-3xl font-bold text-green-800 mt-2">{stats.totalCaregivers}</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-lg border-l-4 border-green-600">
            <h3 className="text-lg font-semibold text-gray-600">Total Financial Contributions</h3>
            <p className="text-3xl font-bold text-green-800 mt-2">Rs {stats.totalFinancialContributions.toFixed(2)}</p>
          </div>
        </div>

        {/* Charts Section */}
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
      </div>
    </div>
  );
};

export default AdminDashboard;