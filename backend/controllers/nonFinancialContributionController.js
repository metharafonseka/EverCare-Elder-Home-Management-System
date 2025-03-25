const NonFinancialContribution = require('../models/NonFinancialContribution');
const nodemailer = require('nodemailer');

// Configure Nodemailer transporter
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: 'dheemanisandanayaka@gmail.com',
    pass: 'miun ilrw fsph njbr',
  },
});

// Create a new non-financial contribution
exports.createContribution = async (req, res) => {
  try {
    const { fullName, contactNo, email, typeOfContribution, country, address, specialNote } = req.body;

    console.log('Request Body:', req.body); // Log incoming data

    if (!fullName || !contactNo || !email || !typeOfContribution || typeOfContribution.length === 0) {
      return res.status(400).json({ message: 'Missing required fields: fullName, contactNo, email, and at least one typeOfContribution are required' });
    }

    // Validate each item in typeOfContribution array
    for (const item of typeOfContribution) {
      if (!item.type || !item.quantity) {
        return res.status(400).json({ message: 'Each contribution type must have a type and quantity' });
      }
    }

    const contribution = new NonFinancialContribution({
      fullName,
      contactNo,
      email,
      typeOfContribution, // Now an array of { type, quantity }
      country,
      address,
      specialNote
    });

    console.log('Saving contribution...');
    await contribution.save();
    console.log('Contribution saved');

    // Send email with all contribution types and quantities
    const contributionList = typeOfContribution
      .map(item => `<li><strong>Type:</strong> ${item.type}, <strong>Quantity:</strong> ${item.quantity}</li>`)
      .join('');
    
    const mailOptions = {
      from: '"EverCare Elder Home" <dheemanisandanayaka@gmail.com>',
      to: email,
      subject: 'Thank You for Your Non-Financial Contribution',
      html: `
        <p>Dear ${fullName},</p>
        <p>We are writing to formally acknowledge and express our sincere gratitude for your generous non-financial contribution to EverCare Elder Home. Your support is greatly appreciated and will contribute significantly to our mission.</p>
        <p><strong>Contribution Details:</strong></p>
        <ul>
          ${contributionList}
          <li><strong>Date:</strong> ${new Date().toLocaleDateString()}</li>
        </ul>
        <p>Thank you once again for your kind contribution.</p>
        <p>Yours sincerely,<br>S.D.P.D Sandanayaka<br>Owner<br>EverCare Elder Home</p>
      `,
    };

    console.log('Sending email to:', email);
    await transporter.sendMail(mailOptions);
    console.log('Email sent');

    res.status(201).json({ message: 'Non-Financial Contribution submitted successfully', contribution });
  } catch (error) {
    console.error('Error in createContribution:', error.stack);
    res.status(500).json({ message: 'Server error: Unable to save contribution or send email', error: error.message });
  }
};

// Get all non-financial contributions
exports.getAllContributions = async (req, res) => {
  try {
    const contributions = await NonFinancialContribution.find();
    res.status(200).json(contributions);
  } catch (error) {
    console.error('Error in getAllContributions:', error.stack);
    res.status(500).json({ message: 'Failed to fetch contributions', error: error.message });
  }
};

// Get a single non-financial contribution by ID
exports.getContributionById = async (req, res) => {
  try {
    const contribution = await NonFinancialContribution.findById(req.params.id);
    if (!contribution) {
      return res.status(404).json({ message: 'Contribution not found' });
    }
    res.status(200).json(contribution);
  } catch (error) {
    console.error('Error in getContributionById:', error.stack);
    res.status(500).json({ message: 'Error retrieving contribution', error: error.message });
  }
};

// Delete a non-financial contribution
exports.deleteContribution = async (req, res) => {
  try {
    const deletedContribution = await NonFinancialContribution.findByIdAndDelete(req.params.id);
    if (!deletedContribution) {
      return res.status(404).json({ message: 'Contribution not found' });
    }
    res.status(200).json({ message: 'Contribution deleted successfully' });
  } catch (error) {
    console.error('Error in deleteContribution:', error.stack);
    res.status(500).json({ message: 'Failed to delete contribution', error: error.message });
  }
};

// Update a non-financial contribution
exports.updateContribution = async (req, res) => {
  try {
    const updatedContribution = await NonFinancialContribution.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!updatedContribution) {
      return res.status(404).json({ message: 'Contribution not found' });
    }

    res.status(200).json({ message: 'Contribution updated successfully', updatedContribution });
  } catch (error) {
    console.error('Error in updateContribution:', error.stack);
    res.status(500).json({ message: 'Failed to update contribution', error: error.message });
  }
};