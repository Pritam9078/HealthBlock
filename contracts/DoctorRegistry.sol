// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title DoctorRegistry
 * @dev Manages doctor registration, verification, and profiles
 */
contract DoctorRegistry {
    enum DoctorStatus { Applied, Verified, Suspended }
    
    struct Doctor {
        address doctorAddress;
        string name;
        string specialization;
        string licenseNumber;
        string contactInfo;
        DoctorStatus status;
        uint256 applicationDate;
        uint256 verificationDate;
        uint256 totalPatientsTreated;
    }
    
    mapping(address => Doctor) private doctors;
    address[] private doctorAddresses;
    address[] private verifiedDoctorAddresses;
    
    address public admin;
    address public mainContract;
    
    event DoctorApplied(address indexed doctor, string name, string specialization);
    event DoctorVerified(address indexed doctor, string name);
    event DoctorSuspended(address indexed doctor, string reason);
    event DoctorUpdated(address indexed doctor, string name);
    
    modifier onlyAdmin() {
        require(msg.sender == admin || msg.sender == mainContract, "Only admin can perform this action");
        _;
    }
    
    modifier onlyVerifiedDoctor() {
        require(doctors[msg.sender].status == DoctorStatus.Verified, "Doctor not verified");
        _;
    }
    
    constructor(address _admin) {
        admin = _admin;
        mainContract = msg.sender; // The contract that deploys this (BlockHealth)
    }
    
    /**
     * @dev Apply to become a doctor
     */
    function applyAsDoctor(
        address _doctorAddress,
        string memory _name,
        string memory _specialization,
        string memory _licenseNumber,
        string memory _contactInfo
    ) external {
        require(doctors[_doctorAddress].doctorAddress == address(0), "Doctor already applied");
        require(bytes(_name).length > 0, "Name cannot be empty");
        require(bytes(_specialization).length > 0, "Specialization cannot be empty");
        require(bytes(_licenseNumber).length > 0, "License number cannot be empty");
        
        doctors[_doctorAddress] = Doctor({
            doctorAddress: _doctorAddress,
            name: _name,
            specialization: _specialization,
            licenseNumber: _licenseNumber,
            contactInfo: _contactInfo,
            status: DoctorStatus.Applied,
            applicationDate: block.timestamp,
            verificationDate: 0,
            totalPatientsTreated: 0
        });
        
        doctorAddresses.push(_doctorAddress);
        
        emit DoctorApplied(_doctorAddress, _name, _specialization);
    }
    
    /**
     * @dev Verify a doctor (admin only)
     */
    function verifyDoctor(address _doctorAddress) external onlyAdmin {
        require(doctors[_doctorAddress].doctorAddress != address(0), "Doctor not found");
        require(doctors[_doctorAddress].status == DoctorStatus.Applied, "Doctor not in applied status");
        
        doctors[_doctorAddress].status = DoctorStatus.Verified;
        doctors[_doctorAddress].verificationDate = block.timestamp;
        
        verifiedDoctorAddresses.push(_doctorAddress);
        
        emit DoctorVerified(_doctorAddress, doctors[_doctorAddress].name);
    }
    
    /**
     * @dev Suspend a doctor (admin only)
     */
    function suspendDoctor(address _doctorAddress, string memory _reason) external onlyAdmin {
        require(doctors[_doctorAddress].status == DoctorStatus.Verified, "Doctor not verified");
        
        doctors[_doctorAddress].status = DoctorStatus.Suspended;
        
        // Remove from verified doctors array
        for (uint256 i = 0; i < verifiedDoctorAddresses.length; i++) {
            if (verifiedDoctorAddresses[i] == _doctorAddress) {
                verifiedDoctorAddresses[i] = verifiedDoctorAddresses[verifiedDoctorAddresses.length - 1];
                verifiedDoctorAddresses.pop();
                break;
            }
        }
        
        emit DoctorSuspended(_doctorAddress, _reason);
    }
    
    /**
     * @dev Update doctor profile
     */
    function updateDoctor(
        string memory _name,
        string memory _specialization,
        string memory _contactInfo
    ) external onlyVerifiedDoctor {
        Doctor storage doctor = doctors[msg.sender];
        doctor.name = _name;
        doctor.specialization = _specialization;
        doctor.contactInfo = _contactInfo;
        
        emit DoctorUpdated(msg.sender, _name);
    }
    
    /**
     * @dev Increment patient count for doctor
     */
    function incrementPatientCount(address _doctorAddress) external {
        require(doctors[_doctorAddress].status == DoctorStatus.Verified, "Doctor not verified");
        doctors[_doctorAddress].totalPatientsTreated++;
    }
    
    /**
     * @dev Get doctor details
     */
    function getDoctor(address _doctorAddress) external view returns (Doctor memory) {
        require(doctors[_doctorAddress].doctorAddress != address(0), "Doctor not found");
        return doctors[_doctorAddress];
    }
    
    /**
     * @dev Check if address is verified doctor
     */
    function isVerifiedDoctor(address _doctorAddress) external view returns (bool) {
        return doctors[_doctorAddress].status == DoctorStatus.Verified;
    }
    
    /**
     * @dev Get total number of verified doctors
     */
    function getTotalVerifiedDoctors() external view returns (uint256) {
        return verifiedDoctorAddresses.length;
    }
    
    /**
     * @dev Get all verified doctor addresses
     */
    function getVerifiedDoctors() external view returns (address[] memory) {
        return verifiedDoctorAddresses;
    }
    
    /**
     * @dev Get all doctor applications (for admin)
     */
    function getAllDoctorApplications() external view onlyAdmin returns (address[] memory) {
        return doctorAddresses;
    }
    
    /**
     * @dev Get pending doctor applications
     */
    function getPendingDoctorApplications() external view onlyAdmin returns (address[] memory) {
        uint256 pendingCount = 0;
        
        // Count pending applications
        for (uint256 i = 0; i < doctorAddresses.length; i++) {
            if (doctors[doctorAddresses[i]].status == DoctorStatus.Applied) {
                pendingCount++;
            }
        }
        
        // Create array of pending applications
        address[] memory pending = new address[](pendingCount);
        uint256 currentIndex = 0;
        
        for (uint256 i = 0; i < doctorAddresses.length; i++) {
            if (doctors[doctorAddresses[i]].status == DoctorStatus.Applied) {
                pending[currentIndex] = doctorAddresses[i];
                currentIndex++;
            }
        }
        
        return pending;
    }
}
