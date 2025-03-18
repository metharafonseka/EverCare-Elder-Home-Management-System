const NonFinancialContribution = require('../models/NonFinancialContribution');

exports.createContribution = async (req, res) => {
  try {
    const { fullName, contactNo, email, typeOfContribution, quantity, country, address, specialNote } = req.body;

    if (!fullName || !contactNo || !email || !typeOfContribution || !quantity) {
      return res.status(400).json({ message: 'Missing required fields: fullName, contactNo, email, typeOfContribution, and quantity are required' });
    }

    const contribution = new NonFinancialContribution({
      fullName,
      contactNo,
      email,
      typeOfContribution,
      quantity,
      country,
      address,
      specialNote
    });

    await contribution.save();
    res.status(201).json({ message: 'Non-Financial Contribution submitted successfully', contribution });
  } catch (error) {
    res.status(500).json({ message: 'Server error: Unable to save contribution', error: error.message });
  }
};

// Get all non-financial contributions
exports.getAllContributions = async (req, res) => {
  try {
    const contributions = await NonFinancialContribution.find();
    res.status(200).json(contributions);
  } catch (error) {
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
    res.status(500).json({ message: 'Failed to delete contribution', error: error.message });
  }
};

// Update a non-financial contribution
exports.updateContribution = async (req, res) => {
  try {
    const updatedContribution = await NonFinancialContribution.findByIdAndUpdate(
      req.params.id,  // Find by ID
      req.body,       // Update with new data
      { new: true, runValidators: true } // Return the updated record and validate
    );

    if (!updatedContribution) {
      return res.status(404).json({ message: 'Contribution not found' });
    }

    res.status(200).json({ message: 'Contribution updated successfully', updatedContribution });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update contribution', error: error.message });
  }
};
