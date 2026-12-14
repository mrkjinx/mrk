const { getCollection, isDatabaseReachable } = require("../config/db");
const {
  parseStudentId,
  validateCreatePayload,
  validateUpdatePayload,
  parsePagination
} = require("../validation/studentValidation");

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

async function getHealth(req, res, next) {
  try {
    const dbReachable = await isDatabaseReachable();
    res.status(200).json({
      status: "ok",
      api: "running",
      mongodbReachable: dbReachable
    });
  } catch (err) {
    next(err);
  }
}

async function listStudents(req, res, next) {
  try {
    const pagination = parsePagination(req.query);
    if (!pagination.valid) {
      return res.status(400).json({ error: pagination.error });
    }

    const filter = {};
    if (typeof req.query.name === "string" && req.query.name.trim().length > 0) {
      filter.name = { $regex: escapeRegex(req.query.name.trim()), $options: "i" };
    }

    if (typeof req.query.department === "string" && req.query.department.trim().length > 0) {
      filter.department = req.query.department.trim();
    }

    const collection = getCollection();
    const skip = (pagination.page - 1) * pagination.limit;

    const [total, students] = await Promise.all([
      collection.countDocuments(filter),
      collection
        .find(filter, { projection: { _id: 0 } })
        .sort({ studentId: 1 })
        .skip(skip)
        .limit(pagination.limit)
        .toArray()
    ]);

    return res.status(200).json({
      data: students,
      pagination: {
        page: pagination.page,
        limit: pagination.limit,
        total,
        totalPages: Math.ceil(total / pagination.limit)
      }
    });
  } catch (err) {
    console.error("LIST_STUDENTS_ERR:", err);
    next(err);
  }
}

async function getStudentById(req, res, next) {
  try {
    const studentId = parseStudentId(req.params.studentId);
    if (!studentId) {
      return res.status(400).json({ error: "studentId must be a positive integer." });
    }

    const collection = getCollection();
    const student = await collection.findOne({ studentId }, { projection: { _id: 0 } });

    if (!student) {
      return res.status(404).json({ error: "Student not found." });
    }

    return res.status(200).json({ data: student });
  } catch (err) {
    next(err);
  }
}

async function createStudent(req, res, next) {
  try {
    const validation = validateCreatePayload(req.body);
    if (!validation.valid) {
      return res.status(400).json({ error: "Validation failed.", details: validation.errors });
    }

    const collection = getCollection();
    const existing = await collection.findOne({ studentId: validation.data.studentId }, { projection: { _id: 1 } });
    if (existing) {
      return res.status(409).json({ error: "A student with this studentId already exists." });
    }

    await collection.insertOne(validation.data);
    return res.status(201).json({
      message: "Student created successfully.",
      data: validation.data
    });
  } catch (err) {
    if (err && err.code === 11000) {
      return res.status(409).json({ error: "A student with this studentId already exists." });
    }
    next(err);
  }
}

async function updateStudent(req, res, next) {
  try {
    const studentId = parseStudentId(req.params.studentId);
    if (!studentId) {
      return res.status(400).json({ error: "studentId must be a positive integer." });
    }

    const validation = validateUpdatePayload(req.body);
    if (!validation.valid) {
      return res.status(400).json({ error: "Validation failed.", details: validation.errors });
    }

    const collection = getCollection();
    const updated = await collection.findOneAndUpdate(
      { studentId },
      { $set: validation.updates },
      { returnDocument: "after", projection: { _id: 0 } }
    );

    if (!updated) {
      return res.status(404).json({ error: "Student not found." });
    }

    return res.status(200).json({
      message: "Student updated successfully.",
      data: updated
    });
  } catch (err) {
    next(err);
  }
}

async function deleteStudent(req, res, next) {
  try {
    const studentId = parseStudentId(req.params.studentId);
    if (!studentId) {
      return res.status(400).json({ error: "studentId must be a positive integer." });
    }

    const collection = getCollection();
    const result = await collection.deleteOne({ studentId });

    if (result.deletedCount === 0) {
      return res.status(404).json({ error: "Student not found." });
    }

    return res.status(200).json({
      message: "Student deleted successfully.",
      studentId
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getHealth,
  listStudents,
  getStudentById,
  createStudent,
  updateStudent,
  deleteStudent
};
