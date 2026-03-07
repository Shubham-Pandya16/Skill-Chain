import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { ethers } from 'ethers';
import LandingPage from './pages/LandingPage';
import IssuerPage from './pages/IssuerPage';
import StudentPage from './pages/StudentPage';
import VerifyPage from './pages/VerifyPage';
import LoginPage from './pages/LoginPage';
import SkillCredentialArtifact from './SkillCredential.json';

const DEFAULT_CONTRACT_ADDRESS = "0xCA0152Dad670895F1249351BA7fb857fb85f1dba";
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
const CONTRACT_NETWORKS = SkillCredentialArtifact.networks || {};
const LOCAL_CREDENTIAL_STORAGE_KEY = 'skillchain_local_credentials_v1';

const DEMO_USERS = {
  student: {
    label: 'Student',
    id: 'student01',
    password: 'student@123',
  },
  institution: {
    label: 'Institution',
    id: 'institution01',
    password: 'inst@123',
  },
};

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

  const [page, setPage] = useState('login');
  const [account, setAccount] = useState('');
  const [contract, setContract] = useState(null);
  const [allCredentials, setAllCredentials] = useState([]);
  const [localCredentials, setLocalCredentials] = useState([]);
  const [toasts, setToasts] = useState([]);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userRole, setUserRole] = useState('');
  const [userId, setUserId] = useState('');

  const shortAddr = (addr) => {
    if (!addr) return '';
    return addr;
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

  const loadAllCredentials = useCallback(async (contractInstance) => {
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
        } catch (_ignoredReadError) {
          // Credential may not exist, continue.
        }
      }

      setAllCredentials(creds);
    } catch (error) {
      console.error('Error loading credentials:', error);
    }
  }, []);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(LOCAL_CREDENTIAL_STORAGE_KEY);
      if (!raw) {
        return;
      }

      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) {
        return;
      }

      const sanitized = parsed
        .filter((cred) => cred && cred.skillName && cred.issuerName && cred.recipient)
        .map((cred) => ({
          id: Number(cred.id),
          skillName: String(cred.skillName),
          issuerName: String(cred.issuerName),
          issuer: String(cred.issuer || 'Institution Demo'),
          recipient: String(cred.recipient),
          issuedAt: Number(cred.issuedAt) || Math.floor(Date.now() / 1000),
          isValid: cred.isValid !== false,
          source: 'local',
        }));

      setLocalCredentials(sanitized);
    } catch (error) {
      console.error('Failed to load local credentials:', error);
    }
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(LOCAL_CREDENTIAL_STORAGE_KEY, JSON.stringify(localCredentials));
    } catch (error) {
      console.error('Failed to persist local credentials:', error);
    }
  }, [localCredentials]);

  const addLocalCredential = useCallback(({ recipient, skillName, issuerName, issuer }) => {
    let createdCredential = null;

    setLocalCredentials((prev) => {
      const maxExistingId = [...allCredentials, ...prev].reduce((max, cred) => {
        const currentId = Number(cred?.id) || 0;
        return currentId > max ? currentId : max;
      }, 0);

      createdCredential = {
        id: maxExistingId + 1,
        skillName: skillName.trim(),
        issuerName: issuerName.trim(),
        issuer: issuer || 'Institution Demo',
        recipient: recipient.trim(),
        issuedAt: Math.floor(Date.now() / 1000),
        isValid: true,
        source: 'local',
      };

      return [createdCredential, ...prev];
    });

    return createdCredential;
  }, [allCredentials]);

  const saveVerifiedCredential = useCallback((credential) => {
    if (!credential || !credential.id || !credential.recipient) {
      return;
    }

    const normalizedCredential = {
      id: Number(credential.id),
      skillName: String(credential.skillName || '').trim(),
      issuerName: String(credential.issuerName || '').trim(),
      issuer: String(credential.issuer || 'Institution Demo'),
      recipient: String(credential.recipient).trim(),
      issuedAt: Number(credential.issuedAt) || Math.floor(Date.now() / 1000),
      isValid: credential.isValid !== false,
      source: 'local',
    };

    setLocalCredentials((prev) => {
      const next = [...prev];
      const existingIndex = next.findIndex((cred) => Number(cred.id) === normalizedCredential.id);

      if (existingIndex >= 0) {
        next[existingIndex] = {
          ...next[existingIndex],
          ...normalizedCredential,
        };
        return next;
      }

      return [normalizedCredential, ...next];
    });
  }, []);

  const mergedCredentials = useMemo(() => {
    const mergedMap = new Map();

    allCredentials.forEach((cred) => {
      mergedMap.set(Number(cred.id), { ...cred, source: 'chain' });
    });

    localCredentials.forEach((cred) => {
      const id = Number(cred.id);
      if (!mergedMap.has(id)) {
        mergedMap.set(id, cred);
      }
    });

    return Array.from(mergedMap.values()).sort((a, b) => Number(b.id) - Number(a.id));
  }, [allCredentials, localCredentials]);

  const connectWallet = useCallback(async () => {
    try {
      if (!window.ethereum) {
        showToast('MetaMask not installed', 'error');
        return;
      }

      const provider = new ethers.BrowserProvider(window.ethereum);
      const accounts = await provider.send('eth_requestAccounts', []);
      const signer = await provider.getSigner();

      const network = await provider.getNetwork();
      const chainId = network.chainId.toString();
      const artifactAddress = CONTRACT_NETWORKS[chainId]?.address;
      const contractAddress = artifactAddress || DEFAULT_CONTRACT_ADDRESS;

      if (!ethers.isAddress(contractAddress)) {
        showToast('Invalid contract address configuration', 'error');
        return;
      }

      const deployedCode = await provider.getCode(contractAddress);
      if (deployedCode === '0x') {
        setAccount(accounts[0]);
        setContract(null);
        showToast(`No contract found on network ${chainId}. Deploy contract and reconnect wallet.`, 'error');
        return;
      }

      const contractInstance = new ethers.Contract(contractAddress, CONTRACT_ABI, signer);

      setAccount(accounts[0]);
      setContract(contractInstance);
      showToast(`Wallet connected successfully (chain ${chainId})`, 'success');
      await loadAllCredentials(contractInstance);
    } catch (error) {
      console.error('Error connecting wallet:', error);
      showToast('Failed to connect wallet', 'error');
    }
  }, [loadAllCredentials, showToast]);

  const navigateToPage = useCallback((targetPage) => {
    if (targetPage === 'issuer') {
      if (!isLoggedIn) {
        showToast('Please login as Institution first', 'error');
        setPage('login');
        return;
      }

      if (userRole !== 'institution') {
        showToast('Only Institution users can access this page', 'error');
        return;
      }
    }

    if (targetPage === 'student') {
      if (!isLoggedIn) {
        showToast('Please login as Student first', 'error');
        setPage('login');
        return;
      }

      if (userRole !== 'student') {
        showToast('Only Student users can access this page', 'error');
        return;
      }
    }

    setPage(targetPage);
  }, [isLoggedIn, showToast, userRole]);

  const handleLogin = useCallback(({ role, userId: enteredUserId, password }) => {
    const user = DEMO_USERS[role];
    const isValid = user && user.id === enteredUserId && user.password === password;

    if (!isValid) {
      showToast('Invalid ID or password for selected user type', 'error');
      return false;
    }

    setIsLoggedIn(true);
    setUserRole(role);
    setUserId(enteredUserId);

    const destinationPage = role === 'institution' ? 'issuer' : 'student';
    setPage(destinationPage);
    showToast(`Logged in as ${user.label}`, 'success');
    return true;
  }, [showToast]);

  const handleLogout = useCallback(() => {
    setIsLoggedIn(false);
    setUserRole('');
    setUserId('');
    setPage('login');
    showToast('Logged out successfully', 'success');
  }, [showToast]);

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
  }, [contract, loadAllCredentials]);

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
    background: 'transparent',
    border: 'none',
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

  const userPillStyle = {
    background: DESIGN_SYSTEM.colors.goldDim,
    border: `1px solid ${DESIGN_SYSTEM.colors.border}`,
    color: DESIGN_SYSTEM.colors.goldLight,
    fontSize: '12px',
    borderRadius: '999px',
    padding: '8px 12px',
    whiteSpace: 'nowrap',
  };

  const logoutButtonStyle = {
    background: 'transparent',
    border: `1px solid ${DESIGN_SYSTEM.colors.border}`,
    color: DESIGN_SYSTEM.colors.white,
    padding: '10px 14px',
    borderRadius: '8px',
    fontWeight: 600,
    cursor: 'pointer',
    fontSize: '13px',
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
        <div style={logoStyle} onClick={() => navigateToPage('home')}>
          SkillChain
        </div>
        <div style={navLinksStyle}>
          <button type="button" style={navLinkStyle(page === 'home')} onClick={() => navigateToPage('home')}>Home</button>
          {isLoggedIn && userRole === 'institution' && (
            <button type="button" style={navLinkStyle(page === 'issuer')} onClick={() => navigateToPage('issuer')}>Institution</button>
          )}
          {isLoggedIn && userRole === 'student' && (
            <button type="button" style={navLinkStyle(page === 'student')} onClick={() => navigateToPage('student')}>My Certificates</button>
          )}
          <button type="button" style={navLinkStyle(page === 'verify')} onClick={() => navigateToPage('verify')}>Verify</button>
          {!isLoggedIn && (
            <button type="button" style={navLinkStyle(page === 'login')} onClick={() => navigateToPage('login')}>Login</button>
          )}
          {isLoggedIn && (
            <span style={userPillStyle}>{`${DEMO_USERS[userRole].label}: ${userId}`}</span>
          )}
          {isLoggedIn && (
            <button type="button" style={logoutButtonStyle} onClick={handleLogout}>Logout</button>
          )}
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
          {page === 'login' && (
            <LoginPage
              designSystem={DESIGN_SYSTEM}
              demoUsers={DEMO_USERS}
              onLogin={handleLogin}
              onNavigate={navigateToPage}
            />
          )}
          {page === 'home' && <LandingPage onNavigate={navigateToPage} />}
          {page === 'issuer' && <IssuerPage account={account} contract={contract} onConnect={connectWallet} onAddLocalCredential={addLocalCredential} designSystem={DESIGN_SYSTEM} shortAddr={shortAddr} formatDate={formatDate} showToast={showToast} />}
          {page === 'student' && <StudentPage account={account} contract={contract} localCredentials={localCredentials} onConnect={connectWallet} designSystem={DESIGN_SYSTEM} shortAddr={shortAddr} formatDate={formatDate} showToast={showToast} />}
          {page === 'verify' && <VerifyPage contract={contract} allCredentials={mergedCredentials} onVerificationComplete={saveVerifiedCredential} designSystem={DESIGN_SYSTEM} shortAddr={shortAddr} formatDate={formatDate} showToast={showToast} />}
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
