// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "./PatientRegistry.sol";
import "./DoctorRegistry.sol";
import "./HealthRecord.sol";

/**
 * @title BlockHealth
 * @dev Main contract that orchestrates the decentralized health record system
 */
contract BlockHealth {
    PatientRegistry public patientRegistry;
    DoctorRegistry public doctorRegistry;
    HealthRecord public healthRecord;
    
    address public admin;
    
    event SystemInitialized(address patient, address doctor, address health);
    event RecordAdded(address indexed patient, address indexed doctor, string ipfsHash);
    event AccessGranted(address indexed patient, address indexed doctor);
    
    modifier onlyAdmin() {
        require(msg.sender == admin, "Only admin can perform this action");
        _;
    }
    
    constructor() {
        admin = msg.sender;
        
        // Deploy sub-contracts
        patientRegistry = new PatientRegistry();
        doctorRegistry = new DoctorRegistry(admin);
        healthRecord = new HealthRecord(address(patientRegistry), address(doctorRegistry));
        
        emit SystemInitialized(address(patientRegistry), address(doctorRegistry), address(healthRecord));
    }
    
    /**
     * @dev Register a new patient
     */
    function registerPatient(
        string memory _name,
        uint256 _age,
        string memory _contactInfo
    ) external {
        patientRegistry.registerPatient(msg.sender, _name, _age, _contactInfo);
    }
    
    /**
     * @dev Apply to become a doctor
     */
    function applyAsDoctor(
        string memory _name,
        string memory _specialization,
        string memory _licenseNumber,
        string memory _contactInfo
    ) external {
        doctorRegistry.applyAsDoctor(msg.sender, _name, _specialization, _licenseNumber, _contactInfo);
    }
    
    /**
     * @dev Verify a doctor (admin only)
     */
    function verifyDoctor(address _doctor) external onlyAdmin {
        doctorRegistry.verifyDoctor(_doctor);
    }
    
    /**
     * @dev Add a medical record
     */
    function addMedicalRecord(
        address _patient,
        string memory _ipfsHash,
        string memory _recordType,
        string memory _description
    ) external {
        healthRecord.addRecord(_patient, msg.sender, _ipfsHash, _recordType, _description);
        emit RecordAdded(_patient, msg.sender, _ipfsHash);
    }
    
    /**
     * @dev Grant access to a doctor
     */
    function grantDoctorAccess(address _doctor) external {
        require(patientRegistry.isRegisteredPatient(msg.sender), "Not a registered patient");
        require(doctorRegistry.isVerifiedDoctor(_doctor), "Doctor not verified");
        
        healthRecord.grantAccess(msg.sender, _doctor);
        emit AccessGranted(msg.sender, _doctor);
    }
    
    /**
     * @dev Revoke access from a doctor
     */
    function revokeDoctorAccess(address _doctor) external {
        healthRecord.revokeAccess(msg.sender, _doctor);
    }
    
    /**
     * @dev Get patient's medical records
     */
    function getPatientRecords(address _patient) external view returns (HealthRecord.MedicalRecord[] memory) {
        return healthRecord.getPatientRecords(_patient, msg.sender);
    }
    
    /**
     * @dev Get system statistics
     */
    function getSystemStats() external view returns (uint256 totalPatients, uint256 totalDoctors, uint256 totalRecords) {
        totalPatients = patientRegistry.getTotalPatients();
        totalDoctors = doctorRegistry.getTotalVerifiedDoctors();
        totalRecords = healthRecord.getTotalRecords();
    }
    
    /**
     * @dev Check if user is registered patient
     */
    function isPatient(address _user) external view returns (bool) {
        return patientRegistry.isRegisteredPatient(_user);
    }
    
    /**
     * @dev Check if user is verified doctor
     */
    function isDoctor(address _user) external view returns (bool) {
        return doctorRegistry.isVerifiedDoctor(_user);
    }
    
    /**
     * @dev Get patient profile
     */
    function getPatientProfile(address _patient) external view returns (PatientRegistry.Patient memory) {
        return patientRegistry.getPatient(_patient);
    }
    
    /**
     * @dev Get doctor profile
     */
    function getDoctorProfile(address _doctor) external view returns (DoctorRegistry.Doctor memory) {
        return doctorRegistry.getDoctor(_doctor);
    }
}
