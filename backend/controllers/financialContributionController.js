const FinancialContribution = require('../models/FinancialContribution');
const nodemailer = require('nodemailer');

// Configure Nodemailer transporter
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: 'dheemanisandanayaka@gmail.com', 
    pass: 'miun ilrw fsph njbr',      
  },
});

// Create a new financial contribution
exports.createContribution = async (req, res) => {
  try {
    const { fullName, contactNo, email, country, address, specialNote, amount, creditCardNo } = req.body;

    console.log('Request Body:', req.body); // Log incoming data

    if (!fullName || !contactNo || !email || !amount || !creditCardNo) {
      return res.status(400).json({ message: 'Missing required fields: fullName, contactNo, email, amount, and creditCardNo are required' });
    }

    const contribution = new FinancialContribution({
      fullName,
      contactNo,
      email,
      country,
      address,
      specialNote,
      amount,
      creditCardNo
    });

    console.log('Saving contribution...');
    await contribution.save();
    console.log('Contribution saved');

    // Send email
    const mailOptions = {
      from: '"EverCare Elder Home" <pamodaSandanayaka@gmail.com>', 
      to: email,
      subject: 'Thank You for Your Financial Contribution',
      html: `
        <p>Dear ${fullName},</p>
        <p>We are writing to formally acknowledge and express our sincere gratitude for your generous financial contribution to EverCare Elder Home. Your support is greatly appreciated and will contribute significantly to our mission.</p>
        <p><strong>Contribution Details:</strong></p>
        <ul>
          <li><strong>Amount:</strong> Rs. ${Number(amount).toFixed(2)}</li>
          <li><strong>Date:</strong> ${new Date().toLocaleDateString()}</li>
        </ul>
        <p>Thank you once again for your kind contribution.</p>
        <p>Yours sincerely,<br>S.D.P.D Sandanayaka<br>Owner<br>EverCare Elder Home</p>
      `,
    };

    console.log('Sending email to:', email);
    await transporter.sendMail(mailOptions);
    console.log('Email sent');

    res.status(201).json({ message: 'Contribution submitted successfully', contribution });
  } catch (error) {
    console.error('Error in createContribution:', error.stack); 
    res.status(500).json({ message: 'Server error: Unable to save contribution or send email', error: error.message });
  }
};

// Get all contributions
exports.getContributions = async (req, res) => {
  try {
    const contributions = await FinancialContribution.find();
    res.status(200).json(contributions);
  } catch (error) {
    console.error('Error in getContributions:', error.stack);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get total amount of all contributions
exports.getTotalAmount = async (req, res) => {
  try {
    const contributions = await FinancialContribution.find();
    const totalAmount = contributions.reduce((sum, contribution) => {
      return sum + Number(contribution.amount); // Convert Decimal128 to number
    }, 0);
    res.status(200).json({ totalAmount });
  } catch (error) {
    console.error('Error in getTotalAmount:', error.stack);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};