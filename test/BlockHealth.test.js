import { expect } from "chai";
import hre from "hardhat";
const { ethers } = hre;

describe("BlockHealth", function () {
  let blockHealth;
  let patientRegistry;
  let doctorRegistry;
  let healthRecord;
  let admin, patient1, patient2, doctor1, doctor2;

  beforeEach(async function () {
    [admin, patient1, patient2, doctor1, doctor2] = await ethers.getSigners();

    // Deploy BlockHealth contract
    const BlockHealth = await ethers.getContractFactory("BlockHealth");
    blockHealth = await BlockHealth.deploy();
    await blockHealth.waitForDeployment();

    // Get sub-contract addresses
    const patientRegistryAddress = await blockHealth.patientRegistry();
    const doctorRegistryAddress = await blockHealth.doctorRegistry();
    const healthRecordAddress = await blockHealth.healthRecord();

    // Get contract instances
    patientRegistry = await ethers.getContractAt("PatientRegistry", patientRegistryAddress);
    doctorRegistry = await ethers.getContractAt("DoctorRegistry", doctorRegistryAddress);
    healthRecord = await ethers.getContractAt("HealthRecord", healthRecordAddress);
  });

  describe("Patient Registration", function () {
    it("Should register a new patient", async function () {
      await blockHealth.connect(patient1).registerPatient("John Doe", 30, "john@example.com");
      
      expect(await blockHealth.isPatient(patient1.address)).to.be.true;
      
      const patientProfile = await blockHealth.getPatientProfile(patient1.address);
      expect(patientProfile.name).to.equal("John Doe");
      expect(patientProfile.age).to.equal(30);
    });

    it("Should not allow duplicate patient registration", async function () {
      await blockHealth.connect(patient1).registerPatient("John Doe", 30, "john@example.com");
      
      await expect(
        blockHealth.connect(patient1).registerPatient("John Doe", 30, "john@example.com")
      ).to.be.revertedWith("Patient already registered");
    });
  });

  describe("Doctor Application and Verification", function () {
    it("Should allow doctor application", async function () {
      await blockHealth.connect(doctor1).applyAsDoctor(
        "Dr. Smith",
        "Cardiology",
        "MD-12345",
        "dr.smith@hospital.com"
      );

      const doctorProfile = await blockHealth.getDoctorProfile(doctor1.address);
      expect(doctorProfile.name).to.equal("Dr. Smith");
      expect(doctorProfile.specialization).to.equal("Cardiology");
    });

    it("Should allow admin to verify doctor", async function () {
      await blockHealth.connect(doctor1).applyAsDoctor(
        "Dr. Smith",
        "Cardiology",
        "MD-12345",
        "dr.smith@hospital.com"
      );

      await blockHealth.connect(admin).verifyDoctor(doctor1.address);
      
      expect(await blockHealth.isDoctor(doctor1.address)).to.be.true;
    });

    it("Should not allow non-admin to verify doctor", async function () {
      await blockHealth.connect(doctor1).applyAsDoctor(
        "Dr. Smith",
        "Cardiology",
        "MD-12345",
        "dr.smith@hospital.com"
      );

      await expect(
        blockHealth.connect(patient1).verifyDoctor(doctor1.address)
      ).to.be.revertedWith("Only admin can perform this action");
    });
  });

  describe("Medical Records", function () {
    beforeEach(async function () {
      // Register patient and doctor
      await blockHealth.connect(patient1).registerPatient("John Doe", 30, "john@example.com");
      await blockHealth.connect(doctor1).applyAsDoctor("Dr. Smith", "Cardiology", "MD-12345", "dr.smith@hospital.com");
      await blockHealth.connect(admin).verifyDoctor(doctor1.address);
    });

    it("Should allow patient to grant access to doctor", async function () {
      await blockHealth.connect(patient1).grantDoctorAccess(doctor1.address);
      
      // Should not revert when doctor tries to access
      const records = await blockHealth.connect(doctor1).getPatientRecords(patient1.address);
      expect(records).to.be.an('array');
    });

    it("Should allow doctor to add medical record", async function () {
      await blockHealth.connect(patient1).grantDoctorAccess(doctor1.address);
      
      await blockHealth.connect(doctor1).addMedicalRecord(
        patient1.address,
        "QmTestHash123",
        "diagnosis",
        "Patient diagnosed with hypertension"
      );

      const records = await blockHealth.connect(patient1).getPatientRecords(patient1.address);
      expect(records.length).to.equal(1);
      expect(records[0].recordType).to.equal("diagnosis");
      expect(records[0].description).to.equal("Patient diagnosed with hypertension");
    });

    it("Should not allow unauthorized doctor to add records", async function () {
      // Don't grant access to doctor1
      await expect(
        blockHealth.connect(doctor1).addMedicalRecord(
          patient1.address,
          "QmTestHash123",
          "diagnosis",
          "Test record"
        )
      ).to.be.revertedWith("Doctor doesn't have access to patient");
    });

    it("Should not allow unverified doctor to add records", async function () {
      // Try to grant access to unverified doctor - this should fail
      await expect(
        blockHealth.connect(patient1).grantDoctorAccess(doctor2.address)
      ).to.be.revertedWith("Doctor not verified");
    });
  });

  describe("System Statistics", function () {
    it("Should return correct system statistics", async function () {
      // Register patients and doctors
      await blockHealth.connect(patient1).registerPatient("Patient 1", 25, "patient1@example.com");
      await blockHealth.connect(patient2).registerPatient("Patient 2", 35, "patient2@example.com");
      
      await blockHealth.connect(doctor1).applyAsDoctor("Doctor 1", "Cardiology", "MD-1", "doc1@example.com");
      await blockHealth.connect(admin).verifyDoctor(doctor1.address);

      // Grant access and add record
      await blockHealth.connect(patient1).grantDoctorAccess(doctor1.address);
      await blockHealth.connect(doctor1).addMedicalRecord(
        patient1.address,
        "QmTestHash",
        "diagnosis",
        "Test record"
      );

      const stats = await blockHealth.getSystemStats();
      expect(stats.totalPatients).to.equal(2);
      expect(stats.totalDoctors).to.equal(1);
      expect(stats.totalRecords).to.equal(1);
    });
  });
});
