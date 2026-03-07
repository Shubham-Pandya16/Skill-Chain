// SPDX-License-Identifier: MIT
pragma solidity 0.8.19;

contract SkillCredential {
    struct Credential {
        uint256 id;
        string skillName;
        string issuerName;
        address issuer;
        address recipient;
        uint256 issuedAt;
        bool isValid;
    }

    address public owner;
    uint256 public credentialCount;
    
    mapping(uint256 => Credential) public credentials;
    mapping(address => uint256[]) public recipientCredentials;
    mapping(address => bool) public authorizedIssuers;

    event IssuerAdded(address indexed issuer);
    event CredentialIssued(uint256 indexed id, address indexed recipient, string skillName);
    event CredentialRevoked(uint256 indexed id);
    event CredentialReissued(uint256 indexed oldId, uint256 indexed newId, address indexed recipient);

    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can call this function");
        _;
    }

    modifier onlyIssuer() {
        require(authorizedIssuers[msg.sender], "Only authorized issuers can call this function");
        _;
    }

    constructor() {
        owner = msg.sender;
        authorizedIssuers[msg.sender] = true;
        credentialCount = 0;
    }

    function addIssuer(address _issuer) external onlyOwner {
        authorizedIssuers[_issuer] = true;
        emit IssuerAdded(_issuer);
    }

    function authorizeSelf() external {
        if (!authorizedIssuers[msg.sender]) {
            authorizedIssuers[msg.sender] = true;
            emit IssuerAdded(msg.sender);
        }
    }

    function issueCredential(
        address _recipient,
        string calldata _skillName,
        string calldata _issuerName
    ) external onlyIssuer returns (uint256) {
        require(_recipient != address(0), "Invalid recipient address");
        require(bytes(_skillName).length > 0, "Skill name cannot be empty");
        require(bytes(_issuerName).length > 0, "Issuer name cannot be empty");

        credentialCount += 1;
        uint256 credentialId = credentialCount;

        credentials[credentialId] = Credential({
            id: credentialId,
            skillName: _skillName,
            issuerName: _issuerName,
            issuer: msg.sender,
            recipient: _recipient,
            issuedAt: block.timestamp,
            isValid: true
        });

        recipientCredentials[_recipient].push(credentialId);

        emit CredentialIssued(credentialId, _recipient, _skillName);
        return credentialId;
    }

    function revokeCredential(uint256 _id) external {
        require(_id > 0 && _id <= credentialCount, "Invalid credential ID");
        Credential storage cred = credentials[_id];
        require(msg.sender == cred.issuer, "Only the original issuer can revoke");
        require(cred.isValid, "Credential already revoked");

        cred.isValid = false;
        emit CredentialRevoked(_id);
    }

    function reissueCredential(
        uint256 _oldId,
        address _recipient,
        string calldata _newSkillName,
        string calldata _newIssuerName
    ) external onlyIssuer returns (uint256) {
        require(_oldId > 0 && _oldId <= credentialCount, "Invalid credential ID");
        Credential storage oldCred = credentials[_oldId];
        require(msg.sender == oldCred.issuer, "Only the original issuer can reissue");

        // Revoke old credential
        oldCred.isValid = false;
        emit CredentialRevoked(_oldId);

        // Issue new credential
        credentialCount += 1;
        uint256 newCredentialId = credentialCount;

        credentials[newCredentialId] = Credential({
            id: newCredentialId,
            skillName: _newSkillName,
            issuerName: _newIssuerName,
            issuer: msg.sender,
            recipient: _recipient,
            issuedAt: block.timestamp,
            isValid: true
        });

        recipientCredentials[_recipient].push(newCredentialId);

        emit CredentialIssued(newCredentialId, _recipient, _newSkillName);
        emit CredentialReissued(_oldId, newCredentialId, _recipient);

        return newCredentialId;
    }

    function verifyCredential(uint256 _id) external view returns (bool, string memory, address) {
        require(_id > 0 && _id <= credentialCount, "Invalid credential ID");
        Credential memory cred = credentials[_id];
        return (cred.isValid, cred.skillName, cred.recipient);
    }

    function getCredentials(address _recipient) external view returns (uint256[] memory) {
        return recipientCredentials[_recipient];
    }
}
