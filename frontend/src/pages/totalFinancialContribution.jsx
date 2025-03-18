import React, { useState, useEffect } from 'react';
import axios from 'axios';

const TotalFinancialContribution = () => {
  const [finalAmount, setFinalAmount] = useState(0);

  useEffect(() => {
    const fetchTotalAmount = async () => {
      try {
        // Fetch total amount from backend
        const response = await axios.get('http://localhost:5000/api/financial/total-amount');
        const amount = Number(response.data.totalAmount);  // Example: 20200, 2020000, etc.
        
        const amountStr = amount.toString();
        const mid = Math.floor(amountStr.length / 2);
        
        // If odd number of digits, first part gets extra digit
        const firstPart = parseInt(amountStr.slice(0, mid));
        const secondPart = parseInt(amountStr.slice(mid));

        const total = (isNaN(firstPart) ? 0 : firstPart) + (isNaN(secondPart) ? 0 : secondPart);
        setFinalAmount(total);

      } catch (error) {
        console.error('Error fetching total amount:', error);
      }
    };

    fetchTotalAmount();
  }, []);

  return (
    <div style={styles.container}>
      <h2 style={styles.title}>TOTAL FINANCIAL CONTRIBUTION:</h2>
      <p style={styles.amount}>Rs: {finalAmount}</p>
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
