const { StaffModel } = require("../models/staff");

const StaffController = {
  // add staff member
  async getAllStaff(req, res) {
    try {
      const response = await StaffModel.getAllStaff();

      res.status(200).json(response);
    } catch (error) {
      res
        .status(500)
        .json({ type: "failure", error: "Internal Server Error!" });
    }
  },

  // get staff member by id
  async getStaffById(req, res) {
    const { staffId } = req.params;

    try {
      const staff = await StaffModel.getStaffById(staffId);

      if (!staff) {
        return res
          .status(404)
          .json({ type: "failure", error: "Staff record not found." });
      }

      res.status(200).json(staff);
    } catch (error) {
      res
        .status(500)
        .json({ type: "failure", error: "Internal Server Error!" });
    }
  },

  // add staff member
  async addStaff(req, res) {
    const { formData } = req.body;

    console.log("first name: ", formData.firstName);
    console.log("first name: ", formData.department);

    try {
      const addStaff = await StaffModel.addStaff(
        formData.firstName,
        formData.lastName,
        formData.department,
        formData.position,
        formData.email,
        formData.phone,
        formData.address
      );

      res.status(200).json(addStaff);
    } catch (error) {
      res
        .status(500)
        .json({ type: "failure", error: "Failed to add Staff Record!" });
    }
  },

  // update staff member
  async updateStaff(req, res) {
    const { staffId } = req.params;
    const staffData = req.body?.staffData || req.body || {};

    const updates = {
      first_name: staffData.firstName ?? staffData.first_name,
      last_name: staffData.lastName ?? staffData.last_name,
      department: staffData.department,
      position: staffData.position,
      email: staffData.email,
      phone: staffData.phone,
      address: staffData.address,
    };

    try {
      const updateResult = await StaffModel.updateStaff(staffId, updates);

      if (updateResult.type === "failure") {
        return res.status(400).json(updateResult);
      }

      res.status(200).json(updateResult);
    } catch (error) {
      res
        .status(500)
        .json({ type: "failure", error: "Failed to update Staff Record!" });
    }
  },

  // delete staff member
  async deleteStaff(req, res) {
    const { staffId } = req.params;

    try {
      const deleteResult = await StaffModel.deleteStaff(staffId);

      if (deleteResult.type === "failure") {
        return res.status(404).json(deleteResult);
      }

      res.status(200).json(deleteResult);
    } catch (error) {
      res
        .status(500)
        .json({ type: "failure", error: "Failed to delete Staff Record!" });
    }
  },

  // search staff
  async searchStaff(req, res) {
    const { q, department, limit, offset } = req.query;

    try {
      const results = await StaffModel.searchStaff({
        query: q,
        department,
        limit,
        offset,
      });

      res.status(200).json(results);
    } catch (error) {
      res
        .status(500)
        .json({ type: "failure", error: "Failed to search staff." });
    }
  },

  // staff attendance history
  async getStaffAttendance(req, res) {
    const { staffId } = req.params;
    const { from, to, limit, offset } = req.query;

    try {
      const attendance = await StaffModel.getStaffAttendanceHistory(staffId, {
        from,
        to,
        limit,
        offset,
      });

      res.status(200).json(attendance);
    } catch (error) {
      res
        .status(500)
        .json({ type: "failure", error: "Failed to fetch attendance." });
    }
  },

  // staff attendance summary
  async getStaffSummary(req, res) {
    const { staffId } = req.params;

    try {
      const staff = await StaffModel.getStaffById(staffId);

      if (!staff) {
        return res
          .status(404)
          .json({ type: "failure", error: "Staff record not found." });
      }

      const attendanceSummary = await StaffModel.getStaffAttendanceSummary(
        staffId
      );

      res.status(200).json({ staff, attendanceSummary });
    } catch (error) {
      res
        .status(500)
        .json({ type: "failure", error: "Failed to fetch staff summary." });
    }
  },

  // staff stats
  async getStaffStats(req, res) {
    try {
      const stats = await StaffModel.getStaffStats();

      res.status(200).json(stats);
    } catch (error) {
      res
        .status(500)
        .json({ type: "failure", error: "Failed to fetch staff stats." });
    }
  },
};

module.exports = { StaffController };
