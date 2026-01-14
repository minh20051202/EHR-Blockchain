const API_BASE = `http://${window.location.hostname}:5005`;

async function apiCall(endpoint, method = "GET", body = null) {
  const options = {
    method,
    headers: {
      "Content-Type": "application/json",
    },
  };

  if (body) {
    options.body = JSON.stringify(body);
  }

  try {
    const response = await fetch(`${API_BASE}${endpoint}`, options);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || data.error || "API Error");
    }

    return data;
  } catch (error) {
    console.error(`API Error [${endpoint}]:`, error);
    throw error;
  }
}

export const authAPI = {
  register: (adminId, userId, password, name, dob, city, doctorId = null) =>
    apiCall("/registerPatient", "POST", {
      adminId,
      userId,
      password,
      name,
      dob,
      city,
      doctorId,
    }),

  login: (userId, password) =>
    apiCall("/loginPatient", "POST", { userId, password }),
};

export const patientAPI = {
  getRecords: (userId, patientId) =>
    apiCall("/getAllRecordsByPatientId", "POST", { userId, patientId }),

  getRecordById: (userId, patientId, recordId) =>
    apiCall("/getRecordById", "POST", { userId, patientId, recordId }),

  grantAccess: (userId, patientId, doctorIdToGrant) =>
    apiCall("/grantAccess", "POST", { userId, patientId, doctorIdToGrant }),
};

export const doctorAPI = {
  addRecord: (patientId, fhirData, doctorId) =>
    apiCall("/addRecord", "POST", { patientId, fhirData, doctorId }),

  analyze: (patientId, userQuery) =>
    apiCall("/analyze", "POST", { patientId, userQuery }),
};

export const adminAPI = {
  fetchLedger: (userId) => apiCall("/fetchLedger", "POST", { userId }),

  queryHistory: (userId, recordId) =>
    apiCall("/queryHistoryOfAsset", "POST", { userId, recordId }),
};

export const session = {
  save: (userData) => {
    localStorage.setItem("ehr_user", JSON.stringify(userData));
  },

  get: () => {
    const data = localStorage.getItem("ehr_user");
    return data ? JSON.parse(data) : null;
  },

  clear: () => {
    localStorage.removeItem("ehr_user");
  },

  isLoggedIn: () => {
    return !!session.get();
  },
};
