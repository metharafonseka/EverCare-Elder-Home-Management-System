import React, { useState, useEffect } from 'react';
import axios from 'axios';

const TotalFinancialContribution = () => {
  const [totalAmount, setTotalAmount] = useState(0);

  useEffect(() => {
    const fetchTotalAmount = async () => {
      try {
        const response = await axios.get('http://localhost:5000/api/financial/total-amount');
        console.log('Backend response:', response.data); 
        const amount = Number(response.data.totalAmount); // Convert to number
        setTotalAmount(amount);
      } catch (error) {
        console.error('Error fetching total amount:', error);
      }
    };

    fetchTotalAmount();
  }, []);

  return (
    <div style={styles.container}>
      <h2 style={styles.title}>TOTAL FINANCIAL CONTRIBUTION:</h2>
      <p style={styles.amount}>
        Rs: {totalAmount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
      </p>
    </div>
  );
};

const styles = {
  container: {
    backgroundColor: '#E6F0FA',
    borderRadius: '10px',
    padding: '20px',
    textAlign: 'center',
    width: '400px',
    margin: 'auto',
  },
  title: {
    fontSize: '24px',
    fontWeight: 'bold',
    marginBottom: '10px',
  },
  amount: {
    fontSize: '32px',
    color: '#000',
  },
};

export default TotalFinancialContribution;