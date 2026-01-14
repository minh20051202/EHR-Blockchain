"use strict";

const express = require("express");
const helper = require("./helper");
const authStore = require("./authStore");
const invoke = require("./invoke");
const query = require("./query");
const cors = require("cors");
const crypto = require("crypto");
const PinataSDK = require("@pinata/sdk");
const axios = require("axios");
const app = express();
require("dotenv").config();
app.use(express.json());
app.use(cors());
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} ${req.method} ${req.url}`);
  next();
});

const pinataApiKey = process.env.PINATA_API_KEY;
const pinataSecretApiKey = process.env.PINATA_API_SECRET;
const pinata = new PinataSDK(pinataApiKey, pinataSecretApiKey);

// 2. Secret Key (For encryption)
const SECRET_KEY = process.env.SECRET_KEY
  ? Buffer.from(process.env.SECRET_KEY, "hex")
  : crypto.randomBytes(32);
const IV = process.env.IV
  ? Buffer.from(process.env.IV, "hex")
  : crypto.randomBytes(16);

if (!process.env.SECRET_KEY || !process.env.IV) {
  console.warn(
    "WARNING: SECRET_KEY or IV not found in .env. Using random keys. Data will not be persistable across restarts."
  );
}

function encryptData(data) {
  const cipher = crypto.createCipheriv("aes-256-cbc", SECRET_KEY, IV);

  let encrypted = cipher.update(JSON.stringify(data), "utf8", "hex");
  encrypted += cipher.final("hex");

  return encrypted; // IV is global, no need to return
}

function decryptData(encryptedHex, iv = IV) {
  const decipher = crypto.createDecipheriv("aes-256-cbc", SECRET_KEY, iv);

  let decrypted = decipher.update(encryptedHex, "hex", "utf8");
  decrypted += decipher.final("utf8");

  return JSON.parse(decrypted);
}

function simplifyForAI(fhirData) {
  const context = {
    conditions: [],
    medications: [],
    vitals: [],
    procedures: [],
    demographics: [],
  };

  // Since we are uploading individual resources, fhirData is the resource itself
  const r = fhirData;

  if (r.resourceType === "Condition") {
    const name = r.code?.coding?.[0]?.display || "Unknown Condition";
    context.conditions.push(name);
  } else if (r.resourceType === "MedicationRequest") {
    const med =
      r.medicationCodeableConcept?.text ||
      r.medicationCodeableConcept?.coding?.[0]?.display ||
      "Unknown Drug";
    // Check dosage instruction if available
    let dosage = "";
    if (r.dosageInstruction && r.dosageInstruction.length > 0) {
      dosage = ` (${r.dosageInstruction[0].text || ""})`;
    }
    context.medications.push(med + dosage);
  } else if (r.resourceType === "Observation") {
    const testName =
      r.code?.text || r.code?.coding?.[0]?.display || "Unknown Test";

    // Case 1: Simple Value (e.g. Glucose)
    if (r.valueQuantity) {
      const value = `${r.valueQuantity.value} ${r.valueQuantity.unit || ""}`;
      context.vitals.push(`${testName}: ${value}`);
    }
    // Case 2: Component Value (e.g. Blood Pressure)
    else if (r.component && r.component.length > 0) {
      const components = r.component
        .map((c) => {
          const cName = c.code?.text || c.code?.coding?.[0]?.display;
          const cValue = `${c.valueQuantity?.value} ${
            c.valueQuantity?.unit || ""
          }`;
          return `${cName}: ${cValue}`;
        })
        .join(", ");
      context.vitals.push(`${testName} [${components}]`);
    }
  } else if (r.resourceType === "Procedure") {
    const procName =
      r.code?.text || r.code?.coding?.[0]?.display || "Unknown Procedure";
    const date = r.performedDateTime || "Unknown Date";
    context.procedures.push(`${procName} on ${date}`);
  } else if (r.resourceType === "Patient") {
    const name = r.name?.[0]?.text || "Unknown Name";
    const gender = r.gender || "Unknown";
    const dob = r.birthDate || "Unknown";
    context.demographics.push(`Name: ${name}, Gender: ${gender}, DOB: ${dob}`);
  }

  return context;
}

const http = require("http");
const server = http.createServer(app);

server.listen(5005, "0.0.0.0", function () {
  console.log("Node SDK server is running on 5005 port :) ");
  console.log("Address:", server.address());
  console.log("Listening:", server.listening);
  setInterval(() => {}, 10000); // Keep alive hack
});

server.on("error", (e) => console.error("Server Error:", e));
server.on("close", () => console.log("Server Closed"));

process.on("exit", (code) => {
  console.log(`Process exiting with code: ${code}`);
});
process.on("SIGINT", () => {
  console.log("Received SIGINT");
  process.exit();
});
process.on("uncaughtException", (err) => {
  console.error("Uncaught Exception:", err);
});
process.on("unhandledRejection", (reason, promise) => {
  console.error("Unhandled Rejection at:", promise, "reason:", reason);
});

app.get("/status", async function (req, res, next) {
  res.send("Server is up.");
});

app.post("/registerPatient", async function (req, res, next) {
  try {
    let role;
    let { adminId, doctorId, userId, password, name, dob, city } = req.body;

    // check request body
    console.log("Received request:", req.body);
    if (!req.body.userId || !req.body.adminId || !req.body.password) {
      console.log(
        "Missing input data. Please enter userId, adminId, and password."
      );
      throw new Error(
        "Missing input data. Please enter userId, adminId, and password."
      );
    }

    userId = req.body.userId;
    adminId = req.body.adminId;
    password = req.body.password;
    doctorId = adminId; // Use hospital admin as the registering doctor

    role = "patient";

    //call registerEnrollUser function and pass the above as parameters to the function
    const result = await helper.registerUser(adminId, doctorId, userId, role, {
      name,
      dob,
      city,
    });
    console.log("Result from user registration function:", result);

    // Save password credentials after successful blockchain registration
    if (
      result.statusCode === 200 &&
      !result.message.includes("already been enrolled")
    ) {
      await authStore.saveUserCredentials(userId, password);
    }

    // check register function response and set API response accordingly
    res.status(200).send(result);
  } catch (error) {
    console.log(
      "There was an error while registering the user. Error is ",
      error
    );
    next(error);
  }
});

app.post("/loginPatient", async function (req, res, next) {
  try {
    let { userId, password } = req.body;

    // check request body
    if (!req.body.userId || !req.body.password) {
      console.log("Missing input data. Please enter userId and password.");
      throw new Error("Missing input data. Please enter userId and password.");
    }

    userId = req.body.userId;
    password = req.body.password;

    // Verify password first
    const isPasswordValid = await authStore.verifyPassword(userId, password);
    if (!isPasswordValid) {
      console.log(`Invalid password for user: ${userId}`);
      return res.status(401).send({
        statusCode: 401,
        message: "Invalid userId or password.",
      });
    }

    const result = await helper.login(userId);
    console.log("Result from user login function: ", result);
    //check response returned by login function and set API response accordingly
    res.status(200).send(result);
  } catch (error) {
    console.log("There was an error while logging in. Error is ", error);
    next(error);
  }
});

app.post("/queryHistoryOfAsset", async function (req, res, next) {
  try {
    //  queryHistory(ctx, Id)
    let userId = req.body.userId;
    let recordId = req.body.recordId;

    const result = await query.getQuery(
      "queryHistoryOfAsset",
      { recordId },
      userId
    );
    // console.log("Response from chaincode", result);
    //check response returned by login function and set API response accordingly
    res.status(200).send(JSON.parse(result.data));
  } catch (error) {
    next(error);
  }
});

app.post("/addRecord", async function (req, res, next) {
  try {
    const { patientId, fhirData, doctorId } = req.body;

    console.log(`[Step 1] Encrypting data for patient ${patientId}...`);
    const encryptedContent = encryptData(fhirData);

    console.log(`[Step 2] Uploading to Pinata...`);
    // Wrap string in JSON for easy pinning
    const body = { content: encryptedContent };
    const options = {
      pinataMetadata: {
        name: `Patient_${patientId}_Record_${Date.now()}`,
      },
      pinataOptions: {
        cidVersion: 0,
      },
    };

    const result = await pinata.pinJSONToIPFS(body, options);
    const ipfsCid = result.IpfsHash;
    console.log(`> Pinata CID: ${ipfsCid}`);

    console.log(`[Step 3] Hashing original data...`);
    const dataHash = crypto
      .createHash("sha256")
      .update(JSON.stringify(fhirData))
      .digest("hex");

    console.log(`[Step 4] Submitting to Hyperledger Fabric...`);
    const chaincodeArgs = {
      patientId: patientId,
      ipfsCid: ipfsCid,
      dataHash: dataHash,
    };

    const txResult = await invoke.invokeTransaction(
      "addRecord",
      chaincodeArgs,
      doctorId
    );

    res.json({ success: true, ipfsCid, blockchainHash: dataHash, txResult });
  } catch (error) {
    console.error(`Error: ${error}`);
    res.status(500).json({ error: error.message });
  }
});

app.post("/analyze", async (req, res) => {
  try {
    const { patientId, userQuery } = req.body;
    const requesterId = "Hospital01";

    console.log(`[Step 1] Querying Blockchain...`);
    const records = await query.getQuery(
      "getAllRecordsByPatientId",
      { patientId },
      requesterId
    );

    if (!records || records.length === 0) {
      return res.json({ response: "No records found." });
    }

    let aggregatedContext = {
      conditions: [],
      medications: [],
      vitals: [],
      procedures: [],
      demographics: [],
    };

    for (const record of records) {
      try {
        // [Step 2] Fetch from Pinata Gateway
        const gatewayUrl = `https://gateway.pinata.cloud/ipfs/${record.ipfsCid}`;
        console.log(`> Fetching: ${gatewayUrl}`);

        const response = await axios.get(gatewayUrl);
        // Pinata stores JSON pins as objects, so we access the 'content' key we created above
        const encryptedPayload = response.data.content;

        // [Step 3] Decrypt
        let fhirJson;
        if (typeof encryptedPayload === "object" && encryptedPayload.data) {
          // Handle case where IPFS returns { iv: ..., data: ... }
          const ivBuffer = Buffer.from(encryptedPayload.iv, "hex");
          fhirJson = decryptData(encryptedPayload.data, ivBuffer);
        } else {
          // Fallback for string-only data (uses global IV - likely to fail if restarted)
          fhirJson = decryptData(encryptedPayload);
        }

        // [Step 4] Verify Integrity
        const currentHash = crypto
          .createHash("sha256")
          .update(JSON.stringify(fhirJson))
          .digest("hex");
        if (currentHash !== record.dataHash) {
          console.warn(
            `Tampering detected for record ${record.recordId}. Skipping.`
          );
          continue;
        }

        // [Step 5] Simplify
        const simple = simplifyForAI(fhirJson);
        aggregatedContext.conditions.push(...simple.conditions);
        aggregatedContext.medications.push(...simple.medications);
        aggregatedContext.vitals.push(...simple.vitals);
        aggregatedContext.procedures.push(...simple.procedures);
        aggregatedContext.demographics.push(...simple.demographics);
      } catch (err) {
        console.error(`Error processing record: ${err.message}`);
      }
    }

    console.log("Aggregated Context:", aggregatedContext);

    // [Step 6] AI
    const prompt = `
        You are a medical administrative assistant acting as an interface between a doctor and patient records.
        
        Using ONLY the provided Patient Context below, answer the user's specific question.
        
        Guidelines:
        1. If the user asks for a summary, provide a concise medical summary.
        2. If the user asks a specific question (e.g., "Is he diabetic?"), answer ONLY that question based on the records.
        3. Do NOT provide a differential diagnosis or treatment plan unless explicitly asked to "suggest diagnoses" or "suggest treatments".
        4. If the information is not in the context, state "Not found in records."
        
        PATIENT CONTEXT:
        - Demographics: ${
          aggregatedContext.demographics.join(", ") || "Not specified"
        }
        - Known Conditions: ${
          aggregatedContext.conditions.join(", ") || "None recorded"
        }
        - Current Medications: ${
          aggregatedContext.medications.join(", ") || "None recorded"
        }
        - Procedures History: ${
          aggregatedContext.procedures.join(", ") || "None recorded"
        }
        - Recent Vitals/Labs: ${
          aggregatedContext.vitals.join(", ") || "None recorded"
        }
        
        USER QUESTION: ${userQuery}
        
        ANSWER:
        `;

    const aiResponse = await axios.post("http://localhost:11434/api/generate", {
      model: "koesn/llama3-openbiollm-8b:q5_K_M",
      prompt: prompt,
      stream: false,
    });

    res.json({
      ai_analysis: aiResponse.data.response,
      verified_records_count: records.length,
    });
  } catch (error) {
    console.error(`Error: ${error}`);
    res.status(500).json({ error: error.message });
  }
});

app.post("/getAllRecordsByPatientId", async function (req, res, next) {
  try {
    // getAllRecordsByPatientId(ctx, patientId)
    const { userId, patientId } = req.body;
    const records = await query.getQuery(
      "getAllRecordsByPatientId",
      { patientId },
      userId
    );

    console.log("Response from chaincode", records);

    if (!records || records.length === 0) {
      return res.status(200).send({ success: true, data: [] });
    }

    // Decrypt data (Sequentially to avoid Pinata 429)
    const decryptedRecords = [];

    for (const record of records) {
      try {
        // [Step 1] Fetch from Pinata Gateway
        const gatewayUrl = `https://gateway.pinata.cloud/ipfs/${record.ipfsCid}`;
        console.log(`> Fetching: ${gatewayUrl}`);

        // Small delay to be gentle on the rate limit
        await new Promise((r) => setTimeout(r, 200));

        const response = await axios.get(gatewayUrl);
        const encryptedPayload = response.data.content;

        // [Step 2] Decrypt
        let fhirJson;
        if (typeof encryptedPayload === "object" && encryptedPayload.data) {
          const ivBuffer = Buffer.from(encryptedPayload.iv, "hex");
          fhirJson = decryptData(encryptedPayload.data, ivBuffer);
        } else {
          fhirJson = decryptData(encryptedPayload);
        }

        // [Step 3] Verify Integrity
        const currentHash = crypto
          .createHash("sha256")
          .update(JSON.stringify(fhirJson))
          .digest("hex");

        const isValid = currentHash === record.dataHash;
        if (!isValid) {
          console.warn(`Tampering detected for record ${record.recordId}.`);
        }

        // Return record with decrypted FHIR data
        decryptedRecords.push({
          recordId: record.recordId,
          patientId: record.patientId,
          doctorId: record.doctorId,
          timestamp: record.timestamp,
          ipfsCid: record.ipfsCid,
          dataHash: record.dataHash,
          integrityValid: isValid,
          fhirData: fhirJson,
        });
      } catch (err) {
        console.error(
          `Error processing record ${record.recordId}: ${err.message}`
        );
        // Still include the record but without decrypted data
        decryptedRecords.push({
          recordId: record.recordId,
          patientId: record.patientId,
          doctorId: record.doctorId,
          timestamp: record.timestamp,
          ipfsCid: record.ipfsCid,
          dataHash: record.dataHash,
          integrityValid: false,
          fhirData: null,
          error: err.message,
        });
      }
    }

    decryptedRecords.sort(
      (a, b) => new Date(b.timestamp) - new Date(a.timestamp)
    );

    res.status(200).send({ success: true, data: decryptedRecords });
  } catch (error) {
    next(error);
  }
});

app.post("/getRecordById", async function (req, res, next) {
  try {
    // getRecordById(ctx, patientId, recordId)
    const { userId, patientId, recordId } = req.body;
    const record = await query.getQuery(
      "getRecordById",
      { patientId, recordId },
      userId
    );

    console.log("Response from chaincode", record);

    if (!record || !record.ipfsCid) {
      return res.status(200).send({ success: true, data: record });
    }

    try {
      // [Step 1] Fetch from Pinata Gateway
      const gatewayUrl = `https://gateway.pinata.cloud/ipfs/${record.ipfsCid}`;
      console.log(`> Fetching: ${gatewayUrl}`);

      const response = await axios.get(gatewayUrl);
      const encryptedPayload = response.data.content;

      // [Step 2] Decrypt
      let fhirJson;
      if (typeof encryptedPayload === "object" && encryptedPayload.data) {
        const ivBuffer = Buffer.from(encryptedPayload.iv, "hex");
        fhirJson = decryptData(encryptedPayload.data, ivBuffer);
      } else {
        fhirJson = decryptData(encryptedPayload);
      }

      // [Step 3] Verify Integrity
      const currentHash = crypto
        .createHash("sha256")
        .update(JSON.stringify(fhirJson))
        .digest("hex");

      const isValid = currentHash === record.dataHash;
      if (!isValid) {
        console.warn(`Tampering detected for record ${record.recordId}.`);
      }

      const decryptedRecord = {
        ...record,
        integrityValid: isValid,
        fhirData: fhirJson,
      };

      res.status(200).send({ success: true, data: decryptedRecord });
    } catch (err) {
      console.error(
        `Error processing record ${record.recordId}: ${err.message}`
      );
      res.status(200).send({
        success: true,
        data: {
          ...record,
          integrityValid: false,
          fhirData: null,
          error: err.message,
        },
      });
    }
  } catch (error) {
    next(error);
  }
});

app.post("/grantAccess", async function (req, res, next) {
  try {
    // call this from patient
    // grantAccess(ctx, patientId, doctorIdToGrant) - call by patient
    const { userId, patientId, doctorIdToGrant } = req.body;
    const result = await invoke.invokeTransaction(
      "grantAccess",
      { patientId: patientId, doctorIdToGrant: doctorIdToGrant },
      userId
    );

    console.log("Response from chaincode", result);
    res.status(200).send({ success: true, data: result });
  } catch (error) {
    next(error);
  }
});

// fetchLedger(ctx, timeStamp, amount, timeDelay)
app.post("/fetchLedger", async function (req, res, next) {
  try {
    let userId = req.body.userId;
    // fetchLedger(ctx)
    const result = await query.getQuery("fetchLedger", {}, userId);
    console.log("Response from chaincode", result);
    //check response returned by login function and set API response accordingly
    res.status(200).send({ success: true, data: result });
  } catch (error) {
    next(error);
  }
});

app.use((err, req, res, next) => {
  console.error("Global Error Handler:", err);
  // Ensure we send JSON so the frontend doesn't crash on parsing
  res.status(err.status || 400).json({
    success: false,
    message: err.message || "Internal Server Error",
    error: err.message,
  });
});
