const cron = require('node-cron');
const Medication = require('./models/medication');


const resetMedicationAdministration = async () => {
  try {
    const currentDate = new Date();
    const startOfDay = new Date(currentDate.setHours(0, 0, 0, 0)); 
    const endOfDay = new Date(currentDate.setHours(23, 59, 59, 999)); 

    const activeMedications = await Medication.find({
      startDate: { $lte: endOfDay },
      endDate: { $gte: startOfDay },
    });


    const resetPromises = activeMedications.map(async (med) => {
      med.administration = 'upcoming';
      await med.save();
    });

    await Promise.all(resetPromises);
    console.log('Medication administration reset successfully for', activeMedications.length, 'records');
  } catch (error) {
    console.error('Error resetting medication administration:', error);
  }
};


const scheduleReset = () => {
  cron.schedule('0 0 * * *', resetMedicationAdministration, {
    scheduled: true,
    timezone: 'Asia/Colombo', 
  });
  console.log('Scheduled daily medication administration reset at midnight Asia/Colombo');
};

module.exports = { scheduleReset, resetMedicationAdministration };