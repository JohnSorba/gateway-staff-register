const pool = require("../db");

const StaffModel = {
  // get all staff
  async getAllStaff() {
    try {
      const query = "SELECT * FROM staff";
      const { rows } = await pool.query(query);

      return rows;
    } catch (error) {
      throw error;
    }
  },

  // get staff member by id
  async getStaffById(staffId) {
    try {
      const query = "SELECT * FROM staff WHERE staff_id = $1";
      const { rows } = await pool.query(query, [staffId]);

      return rows[0];
    } catch (error) {
      throw error;
    }
  },

  // add staff member
  async addStaff(
    firstName,
    lastName,
    department,
    position,
    email,
    phone,
    address
  ) {
    function generateStaffId() {
      const characters = "abcdefghijklmnopqrstuvwxyz0123456789";
      let staffId = "";
      for (let i = 0; i < 6; i++) {
        staffId += characters.charAt(
          Math.floor(Math.random() * characters.length)
        );
      }
      return staffId;
    }

    const staffId = generateStaffId();
    console.log(staffId);

    // return {
    //   message: "Added Successfully!",
    //   type: "success",
    //   staffId,
    // };

    try {
      const query =
        "INSERT INTO staff(staff_id, first_name, last_name, department, position, email, phone, address) VALUES($1, $2, $3, $4, $5, $6, $7, $8)";

      await pool.query(query, [
        staffId,
        firstName,
        lastName,
        department,
        position,
        email,
        phone,
        address,
      ]);

      return { type: "success", message: "Staff Record Created!", staffId };
    } catch (error) {
      throw error;
    }
  },

  // update staff member
  async updateStaff(staffId, updates) {
    try {
      const allowedFields = [
        "first_name",
        "last_name",
        "department",
        "position",
        "email",
        "phone",
        "address",
      ];

      const setClauses = [];
      const values = [];

      allowedFields.forEach((field) => {
        if (updates[field] !== undefined) {
          values.push(updates[field]);
          setClauses.push(`${field} = $${values.length}`);
        }
      });

      if (setClauses.length === 0) {
        return { type: "failure", message: "No valid fields to update." };
      }

      values.push(staffId);
      const query = `UPDATE staff SET ${setClauses.join(
        ", "
      )} WHERE staff_id = $${values.length} RETURNING *`;
      const { rows } = await pool.query(query, values);

      if (rows.length === 0) {
        return { type: "failure", message: "Staff record not found." };
      }

      return {
        type: "success",
        message: "Staff record updated.",
        staff: rows[0],
      };
    } catch (error) {
      throw error;
    }
  },

  // delete staff member
  async deleteStaff(staffId) {
    try {
      const staffCheck = await pool.query(
        "SELECT staff_id FROM staff WHERE staff_id = $1",
        [staffId]
      );

      if (staffCheck.rows.length === 0) {
        return { type: "failure", message: "Staff record not found." };
      }

      await pool.query("DELETE FROM attendance WHERE staff_id = $1", [staffId]);
      await pool.query("DELETE FROM staff WHERE staff_id = $1", [staffId]);

      return { type: "success", message: "Staff record deleted." };
    } catch (error) {
      throw error;
    }
  },

  // search staff
  async searchStaff({ query, department, limit = 25, offset = 0 }) {
    try {
      const conditions = [];
      const values = [];

      if (query) {
        values.push(`%${query}%`);
        conditions.push(
          `(first_name ILIKE $${values.length} OR last_name ILIKE $${values.length} OR email ILIKE $${values.length} OR staff_id ILIKE $${values.length})`
        );
      }

      if (department) {
        values.push(department);
        conditions.push(`department = $${values.length}`);
      }

      const whereClause = conditions.length
        ? `WHERE ${conditions.join(" AND ")}`
        : "";

      values.push(Number(limit) || 25);
      values.push(Number(offset) || 0);

      const queryText = `SELECT * FROM staff ${whereClause} ORDER BY last_name, first_name LIMIT $${
        values.length - 1
      } OFFSET $${values.length}`;

      const { rows } = await pool.query(queryText, values);

      return rows;
    } catch (error) {
      throw error;
    }
  },

  // staff attendance history
  async getStaffAttendanceHistory(
    staffId,
    { from, to, limit = 30, offset = 0 }
  ) {
    try {
      const conditions = ["staff_id = $1"];
      const values = [staffId];

      if (from) {
        values.push(from);
        conditions.push(`date >= $${values.length}`);
      }

      if (to) {
        values.push(to);
        conditions.push(`date <= $${values.length}`);
      }

      values.push(Number(limit) || 30);
      values.push(Number(offset) || 0);

      const queryText = `SELECT * FROM attendance WHERE ${conditions.join(
        " AND "
      )} ORDER BY date DESC, time_in DESC LIMIT $${
        values.length - 1
      } OFFSET $${values.length}`;

      const { rows } = await pool.query(queryText, values);

      return rows;
    } catch (error) {
      throw error;
    }
  },

  // staff attendance summary
  async getStaffAttendanceSummary(staffId) {
    try {
      const countQuery =
        "SELECT COUNT(*)::int as total_records, MAX(date) as last_attendance_date FROM attendance WHERE staff_id = $1";
      const lastRecordQuery =
        "SELECT attendance_status, date, time_in, time_out, comments FROM attendance WHERE staff_id = $1 ORDER BY date DESC, time_in DESC LIMIT 1";

      const [countResult, lastRecordResult] = await Promise.all([
        pool.query(countQuery, [staffId]),
        pool.query(lastRecordQuery, [staffId]),
      ]);

      return {
        totalRecords: countResult.rows[0]?.total_records || 0,
        lastAttendanceDate: countResult.rows[0]?.last_attendance_date || null,
        lastRecord: lastRecordResult.rows[0] || null,
      };
    } catch (error) {
      throw error;
    }
  },

  // staff stats
  async getStaffStats() {
    try {
      const totalQuery = "SELECT COUNT(*)::int as total_staff FROM staff";
      const departmentQuery =
        "SELECT department, COUNT(*)::int as count FROM staff GROUP BY department ORDER BY department";

      const [totalResult, departmentResult] = await Promise.all([
        pool.query(totalQuery),
        pool.query(departmentQuery),
      ]);

      return {
        totalStaff: totalResult.rows[0]?.total_staff || 0,
        departmentBreakdown: departmentResult.rows,
      };
    } catch (error) {
      throw error;
    }
  },
};

module.exports = { StaffModel };
