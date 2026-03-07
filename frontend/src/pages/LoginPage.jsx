import React, { useState } from 'react';

function LoginPage({ designSystem, demoUsers, onLogin, onNavigate }) {
  const [role, setRole] = useState('student');
  const [userId, setUserId] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const wrapperStyle = {
    maxWidth: '980px',
    margin: '0 auto',
    display: 'grid',
    gridTemplateColumns: '1.1fr 1fr',
    gap: '28px',
    alignItems: 'stretch',
  };

  const panelStyle = {
    background: designSystem.colors.navyLight,
    border: `1px solid ${designSystem.colors.border}`,
    borderRadius: '12px',
    padding: '28px',
  };

  const titleStyle = {
    marginTop: 0,
    marginBottom: '10px',
    fontFamily: "'Playfair Display', serif",
    fontSize: '36px',
    color: designSystem.colors.goldLight,
  };

  const subtitleStyle = {
    marginTop: 0,
    marginBottom: '24px',
    color: designSystem.colors.muted,
    lineHeight: '1.6',
  };

  const roleTabsStyle = {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '10px',
    marginBottom: '18px',
  };

  const roleButtonStyle = (isActive) => ({
    border: `1px solid ${isActive ? designSystem.colors.gold : designSystem.colors.border}`,
    background: isActive ? designSystem.colors.goldDim : designSystem.colors.navyMid,
    color: isActive ? designSystem.colors.goldLight : designSystem.colors.muted,
    borderRadius: '8px',
    padding: '10px 12px',
    cursor: 'pointer',
    fontWeight: 700,
  });

  const labelStyle = {
    display: 'block',
    marginBottom: '8px',
    marginTop: '14px',
    fontSize: '14px',
    color: designSystem.colors.muted,
  };

  const inputStyle = {
    width: '100%',
    boxSizing: 'border-box',
    background: designSystem.colors.navyMid,
    color: designSystem.colors.white,
    border: `1px solid ${designSystem.colors.border}`,
    borderRadius: '8px',
    padding: '12px 14px',
    fontSize: '15px',
  };

  const primaryBtnStyle = {
    marginTop: '20px',
    width: '100%',
    border: 'none',
    borderRadius: '8px',
    padding: '12px 16px',
    fontSize: '15px',
    fontWeight: 700,
    cursor: isSubmitting ? 'not-allowed' : 'pointer',
    color: designSystem.colors.navy,
    background: `linear-gradient(135deg, ${designSystem.colors.gold}, #A87C28)`,
    opacity: isSubmitting ? 0.7 : 1,
  };

  const credentialCardStyle = {
    background: designSystem.colors.navyMid,
    border: `1px solid ${designSystem.colors.border}`,
    borderRadius: '10px',
    padding: '16px',
    marginBottom: '12px',
  };

  const useDemoBtnStyle = {
    marginTop: '10px',
    border: `1px solid ${designSystem.colors.border}`,
    background: 'transparent',
    color: designSystem.colors.goldLight,
    borderRadius: '6px',
    padding: '8px 10px',
    cursor: 'pointer',
    fontWeight: 600,
  };

  const mobileNoteStyle = {
    marginTop: '10px',
    color: designSystem.colors.muted,
    fontSize: '12px',
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      await onLogin({ role, userId: userId.trim(), password: password.trim() });
    } finally {
      setIsSubmitting(false);
    }
  };

  const fillDemoCredentials = (roleKey) => {
    const demoUser = demoUsers[roleKey];
    if (!demoUser) return;

    setRole(roleKey);
    setUserId(demoUser.id);
    setPassword(demoUser.password);
  };

  return (
    <div>
      <div className="login-stack" style={wrapperStyle}>
        <section style={panelStyle}>
          <h1 style={titleStyle}>Login</h1>
          <p style={subtitleStyle}>
            Choose your account type and sign in to continue.
          </p>

          <div style={roleTabsStyle}>
            <button
              type="button"
              style={roleButtonStyle(role === 'student')}
              onClick={() => setRole('student')}
            >
              Student
            </button>
            <button
              type="button"
              style={roleButtonStyle(role === 'institution')}
              onClick={() => setRole('institution')}
            >
              Institution
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <label style={labelStyle}>User ID</label>
            <input
              type="text"
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
              placeholder={role === 'student' ? 'student01' : 'institution01'}
              style={inputStyle}
              required
            />

            <label style={labelStyle}>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={role === 'student' ? 'student@123' : 'inst@123'}
              style={inputStyle}
              required
            />

            <button type="submit" style={primaryBtnStyle} disabled={isSubmitting}>
              {isSubmitting ? 'Signing In...' : 'Login'}
            </button>
          </form>

          <div style={mobileNoteStyle}>
            After login, connect MetaMask from the top-right button to interact with the smart contract.
          </div>
        </section>

        <aside style={panelStyle}>
          <h2 style={{ marginTop: 0, color: designSystem.colors.goldLight }}>Demo Credentials</h2>
          <p style={{ color: designSystem.colors.muted, marginBottom: '20px' }}>
            Use these IDs and passwords directly on this page.
          </p>

          <div style={credentialCardStyle}>
            <div style={{ fontWeight: 700, marginBottom: '8px', color: designSystem.colors.white }}>
              Student User
            </div>
            <div style={{ color: designSystem.colors.muted, marginBottom: '4px' }}>
              ID: <strong style={{ color: designSystem.colors.white }}>{demoUsers.student.id}</strong>
            </div>
            <div style={{ color: designSystem.colors.muted }}>
              Password: <strong style={{ color: designSystem.colors.white }}>{demoUsers.student.password}</strong>
            </div>
            <button type="button" style={useDemoBtnStyle} onClick={() => fillDemoCredentials('student')}>
              Use Student Credentials
            </button>
          </div>

          <div style={credentialCardStyle}>
            <div style={{ fontWeight: 700, marginBottom: '8px', color: designSystem.colors.white }}>
              Institution User
            </div>
            <div style={{ color: designSystem.colors.muted, marginBottom: '4px' }}>
              ID: <strong style={{ color: designSystem.colors.white }}>{demoUsers.institution.id}</strong>
            </div>
            <div style={{ color: designSystem.colors.muted }}>
              Password: <strong style={{ color: designSystem.colors.white }}>{demoUsers.institution.password}</strong>
            </div>
            <button type="button" style={useDemoBtnStyle} onClick={() => fillDemoCredentials('institution')}>
              Use Institution Credentials
            </button>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('verify')}
            style={{
              ...useDemoBtnStyle,
              width: '100%',
              marginTop: '12px',
              padding: '10px 12px',
            }}
          >
            Continue Without Login (Verify Only)
          </button>
        </aside>
      </div>

      <style>{`
        @media (max-width: 900px) {
          .login-stack {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
}

export default LoginPage;
