const Router = require("express");
const router = Router();

const { StaffController } = require("../controllers/staff");

// add staff member
router.post("/add", StaffController.addStaff);

// staff stats
router.get("/stats", StaffController.getStaffStats);

// search staff
router.get("/search", StaffController.searchStaff);

// get all staff
router.get("/get-staff", StaffController.getAllStaff);

// get staff member by id
router.get("/:staffId", StaffController.getStaffById);

// get staff attendance history
router.get("/:staffId/attendance", StaffController.getStaffAttendance);

// get staff summary
router.get("/:staffId/summary", StaffController.getStaffSummary);

// update staff member
router.put("/:staffId", StaffController.updateStaff);

// delete staff member
router.delete("/:staffId", StaffController.deleteStaff);

module.exports = router;
