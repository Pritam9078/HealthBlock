// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title PatientRegistry
 * @dev Manages patient registration and profiles
 */
contract PatientRegistry {
    struct Patient {
        address patientAddress;
        string name;
        uint256 age;
        string contactInfo;
        uint256 registrationDate;
        bool isRegistered;
    }
    
    mapping(address => Patient) private patients;
    address[] private patientAddresses;
    
    event PatientRegistered(address indexed patient, string name);
    event PatientUpdated(address indexed patient, string name);
    
    modifier onlyRegisteredPatient() {
        require(patients[msg.sender].isRegistered, "Patient not registered");
        _;
    }
    
    /**
     * @dev Register a new patient
     */
    function registerPatient(
        address _patientAddress,
        string memory _name,
        uint256 _age,
        string memory _contactInfo
    ) external {
        require(!patients[_patientAddress].isRegistered, "Patient already registered");
        require(bytes(_name).length > 0, "Name cannot be empty");
        require(_age > 0 && _age < 150, "Invalid age");
        
        patients[_patientAddress] = Patient({
            patientAddress: _patientAddress,
            name: _name,
            age: _age,
            contactInfo: _contactInfo,
            registrationDate: block.timestamp,
            isRegistered: true
        });
        
        patientAddresses.push(_patientAddress);
        
        emit PatientRegistered(_patientAddress, _name);
    }
    
    /**
     * @dev Update patient profile
     */
    function updatePatient(
        string memory _name,
        uint256 _age,
        string memory _contactInfo
    ) external onlyRegisteredPatient {
        Patient storage patient = patients[msg.sender];
        patient.name = _name;
        patient.age = _age;
        patient.contactInfo = _contactInfo;
        
        emit PatientUpdated(msg.sender, _name);
    }
    
    /**
     * @dev Get patient details
     */
    function getPatient(address _patientAddress) external view returns (Patient memory) {
        require(patients[_patientAddress].isRegistered, "Patient not found");
        return patients[_patientAddress];
    }
    
    /**
     * @dev Check if address is registered patient
     */
    function isRegisteredPatient(address _patientAddress) external view returns (bool) {
        return patients[_patientAddress].isRegistered;
    }
    
    /**
     * @dev Get total number of registered patients
     */
    function getTotalPatients() external view returns (uint256) {
        return patientAddresses.length;
    }
    
    /**
     * @dev Get all patient addresses (for admin purposes)
     */
    function getAllPatients() external view returns (address[] memory) {
        return patientAddresses;
    }
}
