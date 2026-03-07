import React, { useState, useEffect, useCallback } from 'react';
import { ethers } from 'ethers';
import LandingPage from './pages/LandingPage';
import IssuerPage from './pages/IssuerPage';
import StudentPage from './pages/StudentPage';
import VerifyPage from './pages/VerifyPage';

const CONTRACT_ADDRESS = "0xCA0152Dad670895F1249351BA7fb857fb85f1dba";
const CONTRACT_ABI = [
  "function authorizeSelf()",
  "function issueCredential(address, string, string) returns (uint256)",
  "function revokeCredential(uint256)",
  "function reissueCredential(uint256, address, string, string) returns (uint256)",
  "function verifyCredential(uint256) view returns (bool, string, address)",
  "function getCredentials(address) view returns (uint256[])",
  "function credentials(uint256) view returns (uint256, string, string, address, address, uint256, bool)",
  "function credentialCount() view returns (uint256)",
  "function authorizedIssuers(address) view returns (bool)",
];

const DESIGN_SYSTEM = {
  colors: {
    navy: '#080D1A',
    navyLight: '#0E1628',
    navyMid: '#131D35',
    gold: '#C9A84C',
    goldLight: '#E8CC7A',
    goldDim: 'rgba(201,168,76,0.15)',
    white: '#F0EDE6',
    muted: '#8A8FA8',
    success: '#2ECC8F',
    danger: '#E05555',
    border: 'rgba(201,168,76,0.2)',
  },
  card: {
    background: '#0E1628',
    border: '1px solid rgba(201,168,76,0.2)',
    borderRadius: '12px',
    padding: '28px',
  },
  input: {
    background: '#131D35',
    border: '1px solid rgba(201,168,76,0.2)',
    borderRadius: '8px',
    color: '#F0EDE6',
    padding: '12px 16px',
  },
};

function App() {
  // DEMO FLOW FOR JUDGES:
  // 1. Open Institution page → connect MetaMask as university
  // 2. Issue credential: fill student wallet, skill, institution → submit
  // 3. MetaMask popup appears → confirm transaction
  // 4. Open My Certificates page → connect as student wallet
  // 5. Certificate appears with QR code automatically
  // 6. Click certificate card → full detail modal opens
  // 7. Scan QR code with phone → Verify page opens, auto-verifies
  // 8. Back on Institution page → click Revoke
  // 9. Verify again → shows REVOKED
  // 10. Search "Solidity" on Verify page → filter results instantly

  const [page, setPage] = useState('home');
  const [account, setAccount] = useState('');
  const [contract, setContract] = useState(null);
  const [allCredentials, setAllCredentials] = useState([]);
  const [toasts, setToasts] = useState([]);

  const shortAddr = (addr) => {
    if (!addr) return '';
    return `${addr.substring(0, 6)}...${addr.substring(addr.length - 4)}`;
  };

  const formatDate = (timestamp) => {
    if (typeof timestamp === 'bigint') {
      timestamp = Number(timestamp);
    }
    const date = new Date(timestamp * 1000);
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return date.toLocaleDateString('en-US', options);
  };

  const showToast = useCallback((message, type = 'success') => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const connectWallet = useCallback(async () => {
    try {
      if (!window.ethereum) {
        showToast('MetaMask not installed', 'error');
        return;
      }

      const provider = new ethers.BrowserProvider(window.ethereum);
      const accounts = await provider.send('eth_requestAccounts', []);
      const signer = await provider.getSigner();
      const contractInstance = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);

      setAccount(accounts[0]);
      setContract(contractInstance);
      showToast('Wallet connected successfully', 'success');
      await loadAllCredentials(contractInstance);
    } catch (error) {
      console.error('Error connecting wallet:', error);
      showToast('Failed to connect wallet', 'error');
    }
  }, [showToast]);

  const loadAllCredentials = async (contractInstance) => {
    try {
      if (!contractInstance) return;
      
      const count = await contractInstance.credentialCount();
      const creds = [];
      
      for (let i = 1; i <= Number(count); i++) {
        try {
          const cred = await contractInstance.credentials(i);
          creds.push({
            id: cred[0],
            skillName: cred[1],
            issuerName: cred[2],
            issuer: cred[3],
            recipient: cred[4],
            issuedAt: cred[5],
            isValid: cred[6],
          });
        } catch (error) {
          // Credential may not exist, continue
        }
      }
      
      setAllCredentials(creds);
    } catch (error) {
      console.error('Error loading credentials:', error);
    }
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const credId = params.get('id');
    if (credId) {
      setPage('verify');
    }
  }, []);

  useEffect(() => {
    if (contract) {
      loadAllCredentials(contract);
    }
  }, [contract]);

  const navbarStyle = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '20px 40px',
    background: 'rgba(8, 13, 26, 0.95)',
    backdropFilter: 'blur(10px)',
    borderBottom: `1px solid ${DESIGN_SYSTEM.colors.border}`,
    position: 'sticky',
    top: 0,
    zIndex: 100,
  };

  const logoStyle = {
    fontSize: '24px',
    fontFamily: "'Playfair Display', serif",
    fontWeight: 700,
    color: DESIGN_SYSTEM.colors.gold,
    cursor: 'pointer',
  };

  const navLinksStyle = {
    display: 'flex',
    gap: '40px',
    alignItems: 'center',
  };

  const navLinkStyle = (isActive) => ({
    color: isActive ? DESIGN_SYSTEM.colors.gold : DESIGN_SYSTEM.colors.muted,
    textDecoration: 'none',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: 500,
    paddingBottom: '8px',
    borderBottom: isActive ? `2px solid ${DESIGN_SYSTEM.colors.gold}` : 'transparent',
    transition: 'all 0.3s ease',
  });

  const connectButtonStyle = {
    background: `linear-gradient(135deg, ${DESIGN_SYSTEM.colors.gold}, #A87C28)`,
    color: DESIGN_SYSTEM.colors.navy,
    border: 'none',
    padding: '10px 18px',
    borderRadius: '8px',
    fontWeight: 700,
    cursor: 'pointer',
    fontSize: '14px',
    transition: 'all 0.3s ease',
  };

  const footerStyle = {
    background: 'rgba(8, 13, 26, 0.95)',
    borderTop: `1px solid ${DESIGN_SYSTEM.colors.border}`,
    padding: '30px 40px',
    textAlign: 'center',
    color: DESIGN_SYSTEM.colors.muted,
    fontSize: '13px',
    marginTop: 'auto',
  };

  const pageContainerStyle = {
    minHeight: 'calc(100vh - 82px)',
    display: 'flex',
    flexDirection: 'column',
  };

  const mainContentStyle = {
    flex: 1,
    padding: '40px',
  };

  return (
    <div style={{ background: DESIGN_SYSTEM.colors.navy, color: DESIGN_SYSTEM.colors.white, minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Navbar */}
      <nav style={navbarStyle}>
        <div style={logoStyle} onClick={() => setPage('home')}>
          SkillChain
        </div>
        <div style={navLinksStyle}>
          <a style={navLinkStyle(page === 'home')} onClick={() => setPage('home')}>Home</a>
          <a style={navLinkStyle(page === 'issuer')} onClick={() => setPage('issuer')}>Institution</a>
          <a style={navLinkStyle(page === 'student')} onClick={() => setPage('student')}>My Certificates</a>
          <a style={navLinkStyle(page === 'verify')} onClick={() => setPage('verify')}>Verify</a>
          <button
            style={connectButtonStyle}
            onClick={connectWallet}
            onMouseEnter={(e) => {
              e.target.style.opacity = '0.9';
              e.target.style.transform = 'scale(1.05)';
            }}
            onMouseLeave={(e) => {
              e.target.style.opacity = '1';
              e.target.style.transform = 'scale(1)';
            }}
          >
            {account ? shortAddr(account) : 'Connect Wallet'}
          </button>
        </div>
      </nav>

      {/* Page Container */}
      <div style={pageContainerStyle}>
        <div style={mainContentStyle}>
          {page === 'home' && <LandingPage onNavigate={setPage} />}
          {page === 'issuer' && <IssuerPage account={account} contract={contract} onConnect={connectWallet} designSystem={DESIGN_SYSTEM} shortAddr={shortAddr} formatDate={formatDate} showToast={showToast} />}
          {page === 'student' && <StudentPage account={account} contract={contract} onConnect={connectWallet} designSystem={DESIGN_SYSTEM} shortAddr={shortAddr} formatDate={formatDate} showToast={showToast} />}
          {page === 'verify' && <VerifyPage contract={contract} allCredentials={allCredentials} designSystem={DESIGN_SYSTEM} shortAddr={shortAddr} formatDate={formatDate} showToast={showToast} />}
        </div>

        {/* Footer */}
        <footer style={footerStyle}>
          SkillChain · Built on Ethereum · Decentralized Credential System
        </footer>
      </div>

      {/* Toast Notifications */}
      <div style={{ position: 'fixed', bottom: '30px', right: '30px', zIndex: 1000 }}>
        {toasts.map((toast) => (
          <div
            key={toast.id}
            style={{
              background: toast.type === 'success' ? DESIGN_SYSTEM.colors.success : DESIGN_SYSTEM.colors.danger,
              color: DESIGN_SYSTEM.colors.navy,
              padding: '14px 20px',
              borderRadius: '8px',
              marginTop: '10px',
              fontSize: '14px',
              fontWeight: 500,
              animation: 'slideIn 0.3s ease-out',
            }}
          >
            {toast.message}
          </div>
        ))}
      </div>

      <style>{`
        @keyframes slideIn {
          from {
            transform: translateX(400px);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
      `}</style>
    </div>
  );
}

export default App;
