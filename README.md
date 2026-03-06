# SkillChain - Blockchain-Based Skill Credentialing System

A decentralized credential system built on Ethereum that allows universities to issue tamper-proof skill credentials to students. Employers can verify any credential instantly without needing a blockchain wallet.

## 🎯 Features

- **Immutable Credentials**: Credentials live on the Ethereum blockchain and cannot be altered
- **Instant Issuance**: Universities issue credentials in seconds with one blockchain transaction
- **Student Ownership**: Students own their credentials and control who can see them
- **Public Verification**: Employers verify credentials with QR code scan or credential ID (no wallet needed)
- **Revocation Support**: Universities can revoke credentials if needed
- **Reissuance**: Correct mistakes by revoking old and issuing new corrected credentials

## 🏗️ Tech Stack

**Blockchain:**
- Solidity 0.8.19 (Smart Contract)
- Truffle (Compile & Deploy)
- Ganache (Local Ethereum blockchain, port 7545)
- MetaMask (Browser wallet)

**Frontend:**
- React 18
- ethers.js v6 (Web3 integration)
- qrcode.react (QR code generation)
- Inline CSS (custom design system)
- Google Fonts (Playfair Display, DM Sans, DM Mono)

## 📋 Project Structure

```
skillchain/
├── contracts/
│   └── SkillCredential.sol          # Main smart contract
├── migrations/
│   ├── 1_initial_migration.js       # Truffle migration
│   └── 2_deploy_skill.js            # Deploy SkillCredential
├── test/
│   └── SkillCredential.test.js      # Comprehensive tests
├── truffle-config.js                # Truffle configuration
├── package.json                     # Root dependencies
├── README.md                        # This file
└── frontend/                        # React frontend
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── index.js
    │   ├── App.jsx                  # Main app component
    │   ├── pages/
    │   │   ├── LandingPage.jsx      # Hero landing page
    │   │   ├── IssuerPage.jsx       # Institution dashboard
    │   │   ├── StudentPage.jsx      # Certificate portfolio
    │   │   └── VerifyPage.jsx       # Public verification
    │   └── SkillCredential.json     # Contract ABI (generated)
    └── package.json
```

## 🚀 Quick Start (Windows)

### Prerequisites
- [Node.js](https://nodejs.org/) (v14+)
- [MetaMask](https://metamask.io/) browser extension
- [Git](https://git-scm.com/) (optional)

### Step 1: Install Global Tools

Open PowerShell or Command Prompt and install the required tools globally:

```powershell
npm install -g truffle ganache
```

### Step 2: Clone or Download Project

Navigate to the project directory:

```powershell
cd C:\Users\Shubham\Desktop\Projects\blockchain\skillchain_v1
```

### Step 3: Install Backend Dependencies

```powershell
npm install
```

### Step 4: Start Ganache (Local Blockchain)

**Open a NEW PowerShell window and run:**

```powershell
ganache --port 7545 --deterministic
```

Leave this running. You should see output showing 10 accounts and their private keys. **Copy the first account's private key** - you'll need it for MetaMask.

### Step 5: Compile and Deploy Smart Contract

**In another NEW PowerShell window, navigate to the project directory:**

```powershell
cd C:\Users\Shubham\Desktop\Projects\blockchain\skillchain_v1
truffle compile
truffle migrate --network development
```

**Save the contract address** from the output - looks like `0x5FbDB2315678afccb...`

### Step 6: Copy ABI to Frontend

```powershell
cp build/contracts/SkillCredential.json frontend/src/SkillCredential.json
```

### Step 7: Update Contract Address in App

Open `frontend/src/App.jsx` and replace:

```javascript
const CONTRACT_ADDRESS = "YOUR_CONTRACT_ADDRESS_HERE";
```

with the actual address from Step 5:

```javascript
const CONTRACT_ADDRESS = "0x5FbDB2315678afccb..."; // Your address from truffle migrate
```

### Step 8: Install Frontend Dependencies

**In another PowerShell window:**

```powershell
cd frontend
npm install
npm install ethers qrcode.react
```

### Step 9: Start React Frontend

```powershell
npm start
```

The app will open automatically at `http://localhost:3000`

### Step 10: Setup MetaMask

1. **Open MetaMask** from your browser extension
2. **Add Custom Network:**
   - Network Name: `Ganache Local`
   - RPC URL: `http://127.0.0.1:7545`
   - Chain ID: `1337`
   - Currency: `ETH`

3. **Import Account:**
   - In MetaMask → Import Account
   - Paste the private key from Ganache terminal (the first account)
   - MetaMask will automatically add all ETH from Ganache

4. **Connect to App:**
   - Click "Connect Wallet" button in the app navbar
   - Approve MetaMask popup

## 🎬 Demo Flow

Follow these steps to test all features:

1. **Issue a Credential:**
   - Go to **Institution** page
   - Click "Connect Wallet" and approve in MetaMask
   - Fill in:
     - Recipient Wallet: `0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266` (2nd Ganache account)
     - Skill: `Solidity Smart Contract Development`
     - Institution: `MIT`
   - Click "Issue Credential on Blockchain"
   - Approve transaction in MetaMask
   - Wait for confirmation

2. **View Certificate:**
   - Switch MetaMask to 2nd account (the recipient)
   - Go to **My Certificates** page
   - Certificate appears automatically with QR code
   - Click card to see full details
   - Try scanning QR code with phone

3. **Verify Credential:**
   - Go to **Verify** page
   - Enter credential ID: `1`
   - See full verification details
   - Status shows "CREDENTIAL VALID"

4. **Revoke Credential:**
   - Switch back to original MetaMask account (issuer)
   - Go to **Institution** page
   - Find credential in table at bottom
   - Click "Revoke" button
   - Approve transaction

5. **Verify Revoked:**
   - Go to **Verify** page
   - Enter same credential ID
   - Status now shows "CREDENTIAL REVOKED"

6. **Search & Filter:**
   - Go to **Verify** page or **My Certificates**
   - Type skills to search
   - Use filter buttons
   - Results update instantly

## 🔑 MetaMask Accounts

Ganache generates 10 test accounts with private keys. Use them interchangeably:

| Account | Purpose |
|---------|---------|
| 1st | University issuer |
| 2nd | Student recipient |
| 3rd | Second issuer |
| 4-10 | Additional test accounts |

Switch accounts in MetaMask to simulate different users.

## 📝 Running Tests

To run smart contract tests:

```powershell
truffle test
```

This runs 11 comprehensive tests covering:
- Contract deployment
- Authorization management
- Credential issuance
- Credential verification
- Credential revocation
- Credential reissuance
- Access control
- Edge cases

## 🧠 Smart Contract Functions

### Issuer Functions

```solidity
// Add authorized issuer
addIssuer(address _issuer)

// Issue new credential
issueCredential(address recipient, string skillName, string issuerName) → uint256

// Revoke existing credential
revokeCredential(uint256 id)

// Correct and reissue credential
reissueCredential(uint256 oldId, address recipient, string newSkillName, string newIssuerName) → uint256
```

### Public Functions

```solidity
// Verify credential status
verifyCredential(uint256 id) → (bool isValid, string skillName, address recipient)

// Get all credentials for a recipient
getCredentials(address recipient) → uint256[] memory

// Get full credential details
credentials(uint256 id) → (uint256, string, string, address, address, uint256, bool)

// Check if address is authorized issuer
authorizedIssuers(address issuer) → bool
```

## 🎨 Design System

### Colors
- Navy: `#080D1A` (page background)
- Gold: `#C9A84C` (primary accent)
- White: `#F0EDE6` (body text)
- Success: `#2ECC8F` (valid status)
- Danger: `#E05555` (revoked status)

### Typography
- Headings: Playfair Display (serif)
- Body: DM Sans (sans-serif)
- Code: DM Mono (monospace)

## 🆘 Troubleshooting

### "Contract address is empty" error
Replace `"YOUR_CONTRACT_ADDRESS_HERE"` in `frontend/src/App.jsx` with actual deployed address.

### MetaMask network not showing
Make sure Ganache is running on port 7545 and RPC URL in MetaMask is `http://127.0.0.1:7545`

### Transactions failing
- Ensure selected MetaMask account matches the account/issuer
- Check account has enough ETH (should have 1000 from Ganache)
- Make sure MetaMask is connected to Ganache Local network

### QR code not scanning
Ensure the URL is `http://localhost:3000` (not HTTPS) and your phone is on same network.

### Port already in use
- Ganache: `ganache --port 8545` (change port and update MetaMask RPC URL)
- React: `PORT=3001 npm start`

## 📚 API Reference

### Credential Struct
```javascript
{
  id: uint256,           // Unique credential ID
  skillName: string,     // Course or skill name
  issuerName: string,    // Organization name
  issuer: address,       // Wallet that issued
  recipient: address,    // Student wallet
  issuedAt: uint256,     // Timestamp
  isValid: bool          // Revocation status
}
```

### Events
- `CredentialIssued(uint256 id, address recipient, string skillName)`
- `CredentialRevoked(uint256 id)`
- `CredentialReissued(uint256 oldId, uint256 newId, address recipient)`
- `IssuerAdded(address issuer)`

## 🔒 Security Notes

- Smart contract is ownable - only owner can add new issuers
- Only authorized issuers can issue and revoke credentials
- Only the original issuer can revoke or reissue their own credentials
- Credentials are immutable once issued (can only be revoked)
- No central database - all data lives on blockchain

## 📄 License

MIT

## 🤝 Contributing

Contributions welcome! Please fork and submit pull requests.

## 📞 Support

For issues, questions, or suggestions, please create an issue on GitHub or contact the development team.

---

**Built with ❤️ for decentralized education**
