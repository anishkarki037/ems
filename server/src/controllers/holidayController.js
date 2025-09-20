const { Holiday } = require('../models');

const holidayController = {
  getAllHolidays: async (req, res) => {
    try {
      const holidays = await Holiday.findAll({
        order: [['date', 'ASC']]
      });
      res.json(holidays);
    } catch (err) {
      console.error('Error fetching holidays:', err);
      res.status(500).json({ message: 'Error fetching holidays' });
    }
  },

  getHolidaysByDateRange: async (req, res) => {
    try {
      const { startDate, endDate } = req.query;
      const holidays = await Holiday.findAll({
        where: {
          date: {
            [Op.between]: [startDate, endDate]
          }
        },
        order: [['date', 'ASC']]
      });
      res.json(holidays);
    } catch (err) {
      console.error('Error fetching holidays:', err);
      res.status(500).json({ message: 'Error fetching holidays' });
    }
  },

  createHoliday: async (req, res) => {
    try {
      const holiday = await Holiday.create(req.body);
      res.status(201).json({
        message: 'Holiday created successfully',
        holiday
      });
    } catch (err) {
      console.error('Error creating holiday:', err);
      res.status(500).json({ message: 'Error creating holiday' });
    }
  },

  updateHoliday: async (req, res) => {
    try {
      const { id } = req.params;
      const holiday = await Holiday.findByPk(id);
      
      if (!holiday) {
        return res.status(404).json({ message: 'Holiday not found' });
      }

      await holiday.update(req.body);
      res.json({
        message: 'Holiday updated successfully',
        holiday
      });
    } catch (err) {
      console.error('Error updating holiday:', err);
      res.status(500).json({ message: 'Error updating holiday' });
    }
  },

  deleteHoliday: async (req, res) => {
    try {
      const { id } = req.params;
      const holiday = await Holiday.findByPk(id);
      
      if (!holiday) {
        return res.status(404).json({ message: 'Holiday not found' });
      }

      await holiday.destroy();
      res.json({ message: 'Holiday deleted successfully' });
    } catch (err) {
      console.error('Error deleting holiday:', err);
      res.status(500).json({ message: 'Error deleting holiday' });
    }
  }
};

module.exports = holidayController;