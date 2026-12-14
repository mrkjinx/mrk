const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function parseStudentId(rawId) {
  const parsed = Number(rawId);
  if (!Number.isInteger(parsed) || parsed <= 0) {
    return null;
  }
  return parsed;
}

function validateCreatePayload(body) {
  const errors = [];

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { valid: false, errors: ["Request body must be a JSON object."] };
  }

  if (!Number.isInteger(body.studentId) || body.studentId <= 0) {
    errors.push("studentId must be a positive integer.");
  }

  if (!isNonEmptyString(body.name)) {
    errors.push("name is required and must be a non-empty string.");
  }

  if (!isNonEmptyString(body.department)) {
    errors.push("department is required and must be a non-empty string.");
  }

  if (!Number.isInteger(body.semester) || body.semester < 1 || body.semester > 8) {
    errors.push("semester must be an integer between 1 and 8.");
  }

  if (typeof body.email !== "string" || !EMAIL_REGEX.test(body.email.trim())) {
    errors.push("email must be a valid email address.");
  }

  if (typeof body.cgpa !== "number" || Number.isNaN(body.cgpa) || body.cgpa < 0 || body.cgpa > 4) {
    errors.push("cgpa must be a number between 0.00 and 4.00.");
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    data: {
      studentId: body.studentId,
      name: body.name.trim(),
      department: body.department.trim(),
      semester: body.semester,
      email: body.email.trim().toLowerCase(),
      cgpa: Number(body.cgpa.toFixed(2))
    }
  };
}

function validateUpdatePayload(body) {
  const errors = [];
  const updates = {};

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { valid: false, errors: ["Request body must be a JSON object."] };
  }

  if ("studentId" in body) {
    errors.push("studentId cannot be modified.");
  }

  if ("name" in body) {
    if (!isNonEmptyString(body.name)) {
      errors.push("name must be a non-empty string.");
    } else {
      updates.name = body.name.trim();
    }
  }

  if ("department" in body) {
    if (!isNonEmptyString(body.department)) {
      errors.push("department must be a non-empty string.");
    } else {
      updates.department = body.department.trim();
    }
  }

  if ("semester" in body) {
    if (!Number.isInteger(body.semester) || body.semester < 1 || body.semester > 8) {
      errors.push("semester must be an integer between 1 and 8.");
    } else {
      updates.semester = body.semester;
    }
  }

  if ("email" in body) {
    if (typeof body.email !== "string" || !EMAIL_REGEX.test(body.email.trim())) {
      errors.push("email must be a valid email address.");
    } else {
      updates.email = body.email.trim().toLowerCase();
    }
  }

  if ("cgpa" in body) {
    if (typeof body.cgpa !== "number" || Number.isNaN(body.cgpa) || body.cgpa < 0 || body.cgpa > 4) {
      errors.push("cgpa must be a number between 0.00 and 4.00.");
    } else {
      updates.cgpa = Number(body.cgpa.toFixed(2));
    }
  }

  if (Object.keys(updates).length === 0 && errors.length === 0) {
    errors.push("Provide at least one editable field: name, department, semester, email, or cgpa.");
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  return { valid: true, updates };
}

function parsePagination(query) {
  const pageRaw = query.page !== undefined ? Number(query.page) : 1;
  const limitRaw = query.limit !== undefined ? Number(query.limit) : 10;

  if (!Number.isInteger(pageRaw) || pageRaw < 1) {
    return { valid: false, error: "page must be a positive integer." };
  }

  if (!Number.isInteger(limitRaw) || limitRaw < 1 || limitRaw > 100) {
    return { valid: false, error: "limit must be an integer between 1 and 100." };
  }

  return { valid: true, page: pageRaw, limit: limitRaw };
}

module.exports = {
  parseStudentId,
  validateCreatePayload,
  validateUpdatePayload,
  parsePagination
};
