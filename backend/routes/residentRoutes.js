//residentRoutes.js
const express = require('express');
const Resident = require('../models/Resident');
const User = require('../models/User'); // Import User model
const authMiddleware = require('../middleware/authMiddleware');
const bcrypt = require('bcryptjs'); // For password hashing
const router = express.Router();
const path = require('path');
const fs = require('fs');
const { body, validationResult } = require('express-validator');
const nodemailer = require('nodemailer');

// Set up nodemailer transporter
const transporter = nodemailer.createTransport({
  service: 'Gmail',
  auth: {
    user: 'chenuli530@gmail.com',
    pass: 'cmjruatqsjrigxmf',
  },
});

// Function to send email with login credentials
const sendLoginCredentialsEmail = async (toEmail, fullName, loginEmail, tempPassword) => {
  const mailOptions = {
    from: 'chenuli530@gmail.com',
    to: toEmail,
    subject: 'Your Login Credentials for EverCare - Elder Home Management System',
    html: `
      <h2>Welcome to the EverCare - Elder Home Management System, ${fullName}!</h2>
      <p>A resident account has been created for you. Below are your login credentials:</p>
      <p><strong>Email:</strong> ${loginEmail}</p>
      <p><strong>Temporary Password:</strong> ${tempPassword}</p>
      <p>Please log in using these credentials and change your password upon first login for security.</p>
      <p>Best regards,<br/>Owner</p>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`Email sent successfully to ${toEmail}`);
  } catch (error) {
    console.error(`Error sending email to ${toEmail}:`, error);
    throw new Error('Failed to send login credentials email');
  }
};

// Function to get the next available residentId
const getNextResidentId = async () => {
  const lastResident = await Resident.findOne().sort({ residentId: -1 }); // Find highest ID
  return lastResident ? lastResident.residentId + 1 : 1; // If no resident, start from 1
};

//Add new resident
router.post(
  '/',
  [
    // Required field validations
    body('fullName').trim().notEmpty().withMessage('Full Name is required'),
    body('dob').notEmpty().withMessage('Date of Birth is required'),
    body('gender').notEmpty().withMessage('Gender is required'),
    body('phoneNumber').trim().notEmpty().withMessage('Phone Number is required'),
    body('address').trim().notEmpty().withMessage('Address is required'),
    body('familyContactName').trim().notEmpty().withMessage('Family Contact Name is required'),
    body('familyContactPhone').trim().notEmpty().withMessage('Family Contact Phone is required'),
    body('relationshipToResident').trim().notEmpty().withMessage('Relationship to Resident is required'),
    body('familyContactEmail').trim().notEmpty().withMessage('Family Contact Email is required'),
    body('roomNumber').trim().notEmpty().withMessage('Room Number is required'),
    body('bedNumber').trim().notEmpty().withMessage('Bed Number is required'),
    body('dateOfAdmission').notEmpty().withMessage('Date of Admission is required'),

    // Phone number format validation (10 digits)
    body('phoneNumber')
      .matches(/^\d{10}$/)
      .withMessage('Phone Number must be 10 digits'),
    body('familyContactPhone')
      .matches(/^\d{10}$/)
      .withMessage('Family Contact Phone must be 10 digits'),

    // Email format validation
    body('familyContactEmail')
      .isEmail()
      .withMessage('Family Contact Email must be a valid email address'),

    // Date of Birth validation (must be at least 18 years old)
    body('dob').custom((value) => {
    const dob = new Date(value);
    const today = new Date();
    let age = today.getFullYear() - dob.getFullYear(); 
    const monthDiff = today.getMonth() - dob.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
      age--;
    }
    if (age < 18) {
      throw new Error('Resident must be at least 18 years old');
    }
    return true;
  }),

    // Custom validation for unique roomNumber and bedNumber combination
    body('roomNumber').custom(async (value, { req }) => {
      const bedNumber = req.body.bedNumber;
      const existingResident = await Resident.findOne({
        roomNumber: value,
        bedNumber: bedNumber,
      });
      if (existingResident) {
        throw new Error('This Room Number and Bed Number combination is already in use');
      }
      return true;
    }),
  ],
  async (req, res) => {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const {
        fullName,
        dob,
        gender,
        phoneNumber,
        address,
        familyContactName,
        familyContactPhone,
        relationshipToResident,
        familyContactEmail,
        roomNumber,
        bedNumber,
        dateOfAdmission,
      } = req.body;

      let photo = '';

      // Check if an image file is uploaded
      if (!req.files || !req.files.photo) {
        return res.status(400).json({ error: 'No image file uploaded' });
      }

      // Handle File Upload
      const file = req.files.photo;
      photo = `${Date.now()}_${file.name}`;
      const uploadPath = path.join(__dirname, '../uploads', photo);

      // Ensure the 'uploads' folder exists before saving the file
      if (!fs.existsSync(path.join(__dirname, '../uploads'))) {
        fs.mkdirSync(path.join(__dirname, '../uploads'), { recursive: true });
      }

      // Move file and only proceed if successful
      await file.mv(uploadPath);

      // Generate a new residentId
      const residentId = await getNextResidentId();

      // Create a new resident
      const newResident = new Resident({
        residentId,
        fullName,
        dob,
        gender,
        phoneNumber,
        address,
        photo,
        familyContactName,
        familyContactPhone,
        relationshipToResident,
        familyContactEmail,
        roomNumber,
        bedNumber,
        dateOfAdmission,
      });

      await newResident.save();
      console.log("✅ Resident added successfully!");

      // Check if the email is already used for a User
      const existingUser = await User.findOne({ email: familyContactEmail });
      if (existingUser) {
        return res.status(400).json({ error: "User with this email already exists" });
      }

      // Generate a unique password using first name + residentId
      const tempPassword = `${fullName.split(" ")[0]}@${residentId}`;
      console.log(`🔑 Generated Password (Plaintext): ${tempPassword}`);

      // Create a corresponding user for login
      const newUser = new User({
        name: fullName,
        email: familyContactEmail,
        password: tempPassword,
        userType: "resident/family",
      });

      await newUser.save();
      console.log("✅ User login credentials created!");
      
      // Send email with login credentials
      await sendLoginCredentialsEmail(
        familyContactEmail,
        fullName,
        familyContactEmail,
        tempPassword
      );

      // Return the response
      return res.status(201).json({
        message: "Resident added successfully",
        residentId: newResident.residentId,
        loginCredentials: { email: newUser.email, password: tempPassword },
      });
    } catch (error) {
      console.error('Error adding resident:', error.message, error.stack);
      res.status(500).json({ error: 'Internal Server Error', details: error.message });
    }
  }
);

// Get All Residents
router.get('/', async (req, res) => {
  try {
    const residents = await Resident.find();
    res.json(residents);
  } catch (error) {
    console.error('Error fetching residents:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// Get resident details for the logged-in family member
router.get('/resident-details', authMiddleware, async (req, res) => {
  try {
    const { email } = req.user; // Extract email from the decoded JWT
    console.log("Email from JWT Token:", email); // Log the email value

    if (!email) {
      return res.status(400).json({ error: 'Email not found in token' });
    }

    // Find the resident using the family contact email
    const resident = await Resident.findOne({ familyContactEmail: email });

    if (!resident) {
      return res.status(404).json({ error: 'Resident not found for this family member' });
    }

    res.status(200).json(resident);
  } catch (error) {
    console.error('Error fetching resident details:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});


// Update resident details
router.put(
  '/:residentId',
  [
    // Required field validations (optional for PUT, but enforced if provided)
    body('fullName').optional().trim().notEmpty().withMessage('Full Name is required'),
    body('dob').optional().notEmpty().withMessage('Date of Birth is required'),
    body('gender').optional().notEmpty().withMessage('Gender is required'),
    body('phoneNumber').optional().trim().notEmpty().withMessage('Phone Number is required'),
    body('address').optional().trim().notEmpty().withMessage('Address is required'),
    body('familyContactName').optional().trim().notEmpty().withMessage('Family Contact Name is required'),
    body('familyContactPhone').optional().trim().notEmpty().withMessage('Family Contact Phone is required'),
    body('relationshipToResident').optional().trim().notEmpty().withMessage('Relationship to Resident is required'),
    body('familyContactEmail').optional().trim().notEmpty().withMessage('Family Contact Email is required'),
    body('roomNumber').optional().trim().notEmpty().withMessage('Room Number is required'),
    body('bedNumber').optional().trim().notEmpty().withMessage('Bed Number is required'),
    body('dateOfAdmission').optional().notEmpty().withMessage('Date of Admission is required'),

    // Phone number format validation
    body('phoneNumber')
      .optional()
      .matches(/^\d{10}$/)
      .withMessage('Phone Number must be 10 digits'),
    body('familyContactPhone')
      .optional()
      .matches(/^\d{10}$/)
      .withMessage('Family Contact Phone must be 10 digits'),

    // Email format validation
    body('familyContactEmail')
      .optional()
      .isEmail()
      .withMessage('Family Contact Email must be a valid email address'),

    // Date of Birth validation (must be at least 18 years old)
    body('dob').optional().custom((value) => {
      const dob = new Date(value);
      const today = new Date();
      let age = today.getFullYear() - dob.getFullYear();
      const monthDiff = today.getMonth() - dob.getMonth();
      if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
        age--;
      }
      if (age < 18) {
        throw new Error('Resident must be at least 18 years old');
      }
      return true;
    }),

    // Custom validation for unique roomNumber and bedNumber combination (excluding current resident)
    body('roomNumber').optional().custom(async (value, { req }) => {
      const bedNumber = req.body.bedNumber;
      if (value && bedNumber) {
        const existingResident = await Resident.findOne({
          roomNumber: value,
          bedNumber: bedNumber,
          residentId: { $ne: req.params.residentId }, // Exclude the current resident
        });
        if (existingResident) {
          throw new Error('This Room Number and Bed Number combination is already in use');
        }
      }
      return true;
    }),
  ],
  async (req, res) => {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const { residentId } = req.params;
      const updateData = req.body;

      // Handle file upload if a new photo is provided
      if (req.files && req.files.photo) {
        const file = req.files.photo;
        const photo = `${Date.now()}_${file.name}`;
        const uploadPath = path.join(__dirname, '../uploads', photo);
        
        await file.mv(uploadPath);
        updateData.photo = photo;
      }

      const updatedResident = await Resident.findOneAndUpdate(
        { residentId: residentId },
        { $set: updateData },
        { new: true, runValidators: true }
      );

      if (!updatedResident) {
        return res.status(404).json({ error: 'Resident not found' });
      }

      // Update corresponding user if email changes
      if (updateData.familyContactEmail) {
        await User.findOneAndUpdate(
          { email: updatedResident.familyContactEmail },
          { email: updateData.familyContactEmail }
        );
      }

      res.status(200).json({
        message: 'Resident updated successfully',
        resident: updatedResident
      });
    } catch (error) {
      console.error('Error updating resident:', error);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  }
);

// Get single resident by residentId
router.get('/:residentId', async (req, res) => {
  try {
    const resident = await Resident.findOne({ residentId: req.params.residentId });
    if (!resident) {
      return res.status(404).json({ error: 'Resident not found' });
    }
    res.json(resident);
  } catch (error) {
    console.error('Error fetching resident:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

module.exports = router;