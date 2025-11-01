// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

interface IPatientRegistry {
    function isRegisteredPatient(address _patient) external view returns (bool);
}

interface IDoctorRegistry {
    function isVerifiedDoctor(address _doctor) external view returns (bool);
    function incrementPatientCount(address _doctor) external;
}

/**
 * @title HealthRecord
 * @dev Manages medical records and access control
 */
contract HealthRecord {
    struct MedicalRecord {
        uint256 recordId;
        address patient;
        address doctor;
        string ipfsHash;
        string recordType;
        string description;
        uint256 timestamp;
        bool isActive;
    }
    
    struct AccessPermission {
        address doctor;
        uint256 grantedDate;
        bool isActive;
    }
    
    IPatientRegistry private patientRegistry;
    IDoctorRegistry private doctorRegistry;
    address public mainContract;
    
    mapping(uint256 => MedicalRecord) private records;
    mapping(address => uint256[]) private patientRecords;
    mapping(address => mapping(address => AccessPermission)) private accessPermissions;
    mapping(address => address[]) private patientDoctors;
    
    uint256 private recordCounter;
    uint256 private totalRecords;
    
    event RecordAdded(
        uint256 indexed recordId,
        address indexed patient,
        address indexed doctor,
        string ipfsHash,
        string recordType
    );
    
    event AccessGranted(address indexed patient, address indexed doctor);
    event AccessRevoked(address indexed patient, address indexed doctor);
    event RecordDeactivated(uint256 indexed recordId, address indexed patient);
    
    modifier onlyRegisteredPatient() {
        require(patientRegistry.isRegisteredPatient(msg.sender), "Not a registered patient");
        _;
    }
    
    modifier onlyVerifiedDoctor() {
        require(doctorRegistry.isVerifiedDoctor(msg.sender), "Not a verified doctor");
        _;
    }
    
    modifier onlyAuthorized(address _patient) {
        require(
            msg.sender == _patient || 
            (doctorRegistry.isVerifiedDoctor(msg.sender) && hasAccess(_patient, msg.sender)) ||
            msg.sender == mainContract,
            "Not authorized to access records"
        );
        _;
    }
    
    constructor(address _patientRegistry, address _doctorRegistry) {
        patientRegistry = IPatientRegistry(_patientRegistry);
        doctorRegistry = IDoctorRegistry(_doctorRegistry);
        mainContract = msg.sender; // BlockHealth contract
        recordCounter = 1;
    }
    
    /**
     * @dev Add a new medical record
     */
    function addRecord(
        address _patient,
        address _doctor,
        string memory _ipfsHash,
        string memory _recordType,
        string memory _description
    ) external {
        require(patientRegistry.isRegisteredPatient(_patient), "Patient not registered");
        require(doctorRegistry.isVerifiedDoctor(_doctor), "Not a verified doctor");
        require(msg.sender == _doctor || msg.sender == mainContract, "Only the doctor can add their own records");
        require(hasAccess(_patient, _doctor), "Doctor doesn't have access to patient");
        require(bytes(_ipfsHash).length > 0, "IPFS hash cannot be empty");
        require(bytes(_recordType).length > 0, "Record type cannot be empty");
        
        MedicalRecord memory newRecord = MedicalRecord({
            recordId: recordCounter,
            patient: _patient,
            doctor: _doctor,
            ipfsHash: _ipfsHash,
            recordType: _recordType,
            description: _description,
            timestamp: block.timestamp,
            isActive: true
        });
        
        records[recordCounter] = newRecord;
        patientRecords[_patient].push(recordCounter);
        totalRecords++;
        
        // Increment doctor's patient count
        doctorRegistry.incrementPatientCount(_doctor);
        
        emit RecordAdded(recordCounter, _patient, _doctor, _ipfsHash, _recordType);
        recordCounter++;
    }
    
    /**
     * @dev Grant access to a doctor
     */
    function grantAccess(address _patient, address _doctor) external {
        require(msg.sender == _patient || msg.sender == mainContract, "Only patient can grant access");
        require(patientRegistry.isRegisteredPatient(_patient), "Patient not registered");
        require(doctorRegistry.isVerifiedDoctor(_doctor), "Doctor not verified");
        require(!hasAccess(_patient, _doctor), "Access already granted");
        
        accessPermissions[_patient][_doctor] = AccessPermission({
            doctor: _doctor,
            grantedDate: block.timestamp,
            isActive: true
        });
        
        patientDoctors[_patient].push(_doctor);
        
        emit AccessGranted(_patient, _doctor);
    }
    
    /**
     * @dev Revoke access from a doctor
     */
    function revokeAccess(address _patient, address _doctor) external {
        require(msg.sender == _patient, "Only patient can revoke access");
        require(hasAccess(_patient, _doctor), "Access not granted");
        
        accessPermissions[_patient][_doctor].isActive = false;
        
        // Remove doctor from patient's doctor list
        address[] storage doctors = patientDoctors[_patient];
        for (uint256 i = 0; i < doctors.length; i++) {
            if (doctors[i] == _doctor) {
                doctors[i] = doctors[doctors.length - 1];
                doctors.pop();
                break;
            }
        }
        
        emit AccessRevoked(_patient, _doctor);
    }
    
    /**
     * @dev Deactivate a medical record
     */
    function deactivateRecord(uint256 _recordId) external {
        require(records[_recordId].recordId != 0, "Record not found");
        require(
            msg.sender == records[_recordId].patient || 
            msg.sender == records[_recordId].doctor,
            "Not authorized to deactivate record"
        );
        require(records[_recordId].isActive, "Record already deactivated");
        
        records[_recordId].isActive = false;
        
        emit RecordDeactivated(_recordId, records[_recordId].patient);
    }
    
    /**
     * @dev Get patient's medical records
     */
    function getPatientRecords(
        address _patient, 
        address _requester
    ) external view returns (MedicalRecord[] memory) {
        // Check authorization using the _requester parameter
        require(
            _requester == _patient || 
            (doctorRegistry.isVerifiedDoctor(_requester) && hasAccess(_patient, _requester)) ||
            msg.sender == mainContract,
            "Not authorized to access records"
        );
        uint256[] memory recordIds = patientRecords[_patient];
        uint256 activeCount = 0;
        
        // Count active records
        for (uint256 i = 0; i < recordIds.length; i++) {
            if (records[recordIds[i]].isActive) {
                activeCount++;
            }
        }
        
        // Create array of active records
        MedicalRecord[] memory activeRecords = new MedicalRecord[](activeCount);
        uint256 currentIndex = 0;
        
        for (uint256 i = 0; i < recordIds.length; i++) {
            if (records[recordIds[i]].isActive) {
                activeRecords[currentIndex] = records[recordIds[i]];
                currentIndex++;
            }
        }
        
        return activeRecords;
    }
    
    /**
     * @dev Get a specific record
     */
    function getRecord(uint256 _recordId) external view returns (MedicalRecord memory) {
        require(records[_recordId].recordId != 0, "Record not found");
        require(
            msg.sender == records[_recordId].patient || 
            hasAccess(records[_recordId].patient, msg.sender),
            "Not authorized to view record"
        );
        
        return records[_recordId];
    }
    
    /**
     * @dev Check if doctor has access to patient's records
     */
    function hasAccess(address _patient, address _doctor) public view returns (bool) {
        return accessPermissions[_patient][_doctor].isActive;
    }
    
    /**
     * @dev Get patient's authorized doctors
     */
    function getPatientDoctors(address _patient) external view returns (address[] memory) {
        require(
            msg.sender == _patient || patientRegistry.isRegisteredPatient(msg.sender),
            "Not authorized"
        );
        return patientDoctors[_patient];
    }
    
    /**
     * @dev Get total number of records
     */
    function getTotalRecords() external view returns (uint256) {
        return totalRecords;
    }
    
    /**
     * @dev Get patient's record count
     */
    function getPatientRecordCount(address _patient) external view returns (uint256) {
        uint256[] memory recordIds = patientRecords[_patient];
        uint256 activeCount = 0;
        
        for (uint256 i = 0; i < recordIds.length; i++) {
            if (records[recordIds[i]].isActive) {
                activeCount++;
            }
        }
        
        return activeCount;
    }
}
