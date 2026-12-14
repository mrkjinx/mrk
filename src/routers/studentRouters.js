const express = require("express");
const {
  getHealth,
  listStudents,
  getStudentById,
  createStudent,
  updateStudent,
  deleteStudent
} = require("../controllers/studentControllers");

const router = express.Router();

router.get("/health", getHealth);
router.get("/students", listStudents);
router.get("/students/:studentId", getStudentById);
router.post("/students", createStudent);
router.put("/students/:studentId", updateStudent);
router.delete("/students/:studentId", deleteStudent);

module.exports = router;
