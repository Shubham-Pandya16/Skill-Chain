import React from 'react';

function LandingPage({ onNavigate }) {
  const designSystem = {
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
  };

  const badgeStyle = {
    display: 'inline-block',
    padding: '8px 16px',
    border: `1px solid ${designSystem.colors.gold}`,
    borderRadius: '20px',
    fontSize: '12px',
    fontWeight: 700,
    color: designSystem.colors.gold,
    marginBottom: '30px',
    letterSpacing: '1px',
  };

  const heroStyle = {
    textAlign: 'center',
    marginBottom: '80px',
  };

  const titleStyle = {
    fontSize: '64px',
    fontFamily: "'Playfair Display', serif",
    fontWeight: 700,
    marginBottom: '20px',
    background: `linear-gradient(180deg, ${designSystem.colors.white}, ${designSystem.colors.gold})`,
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    backgroundClip: 'text',
  };

  const subtitleStyle = {
    fontSize: '18px',
    color: designSystem.colors.muted,
    maxWidth: '600px',
    margin: '0 auto 40px',
    lineHeight: '1.6',
  };

  const ctaBtnStyle = {
    background: `linear-gradient(135deg, ${designSystem.colors.gold}, #A87C28)`,
    color: designSystem.colors.navy,
    border: 'none',
    padding: '16px 32px',
    borderRadius: '8px',
    fontWeight: 700,
    cursor: 'pointer',
    fontSize: '16px',
    marginRight: '16px',
    transition: 'all 0.3s ease',
  };

  const secondaryBtnStyle = {
    background: 'transparent',
    border: `2px solid ${designSystem.colors.gold}`,
    color: designSystem.colors.gold,
    padding: '14px 30px',
    borderRadius: '8px',
    fontWeight: 700,
    cursor: 'pointer',
    fontSize: '16px',
    transition: 'all 0.3s ease',
  };

  const dividerStyle = {
    height: '1px',
    background: designSystem.colors.border,
    margin: '80px 0',
  };

  const featuresGridStyle = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '24px',
    marginBottom: '80px',
  };

  const featureCardStyle = {
    background: designSystem.colors.navyLight,
    border: `1px solid ${designSystem.colors.border}`,
    borderRadius: '12px',
    padding: '32px 24px',
    textAlign: 'center',
  };

  const featureEmojiStyle = {
    fontSize: '48px',
    marginBottom: '16px',
  };

  const featureTitleStyle = {
    fontSize: '18px',
    fontWeight: 700,
    marginBottom: '12px',
    color: designSystem.colors.goldLight,
  };

  const featureTextStyle = {
    fontSize: '14px',
    color: designSystem.colors.muted,
    lineHeight: '1.6',
  };

  const stepsStyle = {
    maxWidth: '900px',
    margin: '0 auto 80px',
  };

  const stepsSectionTitleStyle = {
    fontSize: '32px',
    fontFamily: "'Playfair Display', serif",
    fontWeight: 700,
    textAlign: 'center',
    marginBottom: '48px',
    color: designSystem.colors.goldLight,
  };

  const stepsGridStyle = {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '24px',
  };

  const stepCardStyle = {
    background: designSystem.colors.navyLight,
    border: `1px solid ${designSystem.colors.border}`,
    borderRadius: '12px',
    padding: '32px 24px',
    textAlign: 'center',
  };

  const stepNumberStyle = {
    fontSize: '48px',
    fontFamily: "'Playfair Display', serif",
    fontWeight: 700,
    color: designSystem.colors.gold,
    marginBottom: '16px',
  };

  const stepTitleStyle = {
    fontSize: '18px',
    fontWeight: 700,
    marginBottom: '12px',
    color: designSystem.colors.white,
  };

  const stepDescStyle = {
    fontSize: '14px',
    color: designSystem.colors.muted,
    lineHeight: '1.6',
  };

  const bannerStyle = {
    background: designSystem.colors.navyMid,
    border: `1px solid ${designSystem.colors.border}`,
    borderRadius: '12px',
    padding: '48px',
    textAlign: 'center',
    marginBottom: '40px',
  };

  const bannerTitleStyle = {
    fontSize: '28px',
    fontFamily: "'Playfair Display', serif",
    fontWeight: 700,
    marginBottom: '24px',
    color: designSystem.colors.goldLight,
  };

  return (
    <div>
      {/* Hero Section */}
      <div style={heroStyle}>
        <div style={badgeStyle}>
          BLOCKCHAIN-BASED · ETHEREUM · DECENTRALIZED
        </div>
        <h1 style={titleStyle}>Skills Verified. Forever.</h1>
        <p style={subtitleStyle}>
          Immutable, globally verifiable credentials issued on the Ethereum blockchain. Students own their credentials. Universities issue them instantly. Employers verify them anywhere.
        </p>
        <div style={{ marginBottom: '60px' }}>
          <button
            style={ctaBtnStyle}
            onClick={() => onNavigate('issuer')}
            onMouseEnter={(e) => {
              e.target.style.opacity = '0.9';
              e.target.style.transform = 'scale(1.05)';
            }}
            onMouseLeave={(e) => {
              e.target.style.opacity = '1';
              e.target.style.transform = 'scale(1)';
            }}
          >
            Issue Credential →
          </button>
          <button
            style={secondaryBtnStyle}
            onClick={() => onNavigate('verify')}
            onMouseEnter={(e) => {
              e.target.style.border = `2px solid ${designSystem.colors.goldLight}`;
            }}
            onMouseLeave={(e) => {
              e.target.style.border = `2px solid ${designSystem.colors.gold}`;
            }}
          >
            Verify a Credential
          </button>
        </div>
      </div>

      <div style={dividerStyle} />

      {/* Features Section */}
      <div style={featuresGridStyle}>
        <div style={featureCardStyle}>
          <div style={featureEmojiStyle}>🔒</div>
          <div style={featureTitleStyle}>Tamper-Proof</div>
          <div style={featureTextStyle}>
            Credentials live on Ethereum. Immutable, cannot be altered or revoked without verification.
          </div>
        </div>
        <div style={featureCardStyle}>
          <div style={featureEmojiStyle}>🌍</div>
          <div style={featureTitleStyle}>Globally Verifiable</div>
          <div style={featureTextStyle}>
            Anyone anywhere verifies credentials in seconds. No central authority needed.
          </div>
        </div>
        <div style={featureCardStyle}>
          <div style={featureEmojiStyle}>⚡</div>
          <div style={featureTitleStyle}>Instant Issuance</div>
          <div style={featureTextStyle}>
            One blockchain transaction. No paperwork. Credentials issued immediately to student wallet.
          </div>
        </div>
        <div style={featureCardStyle}>
          <div style={featureEmojiStyle}>🎓</div>
          <div style={featureTitleStyle}>Student Owned</div>
          <div style={featureTextStyle}>
            Credentials belong to the student wallet. They control access and can share anytime.
          </div>
        </div>
      </div>

      {/* How It Works */}
      <div style={stepsStyle}>
        <h2 style={stepsSectionTitleStyle}>How It Works</h2>
        <div style={stepsGridStyle}>
          <div style={stepCardStyle}>
            <div style={stepNumberStyle}>1</div>
            <div style={stepTitleStyle}>University Issues</div>
            <div style={stepDescStyle}>
              Institution connects wallet, verifies student, issues credential on-chain in seconds.
            </div>
          </div>
          <div style={stepCardStyle}>
            <div style={stepNumberStyle}>2</div>
            <div style={stepTitleStyle}>Student Receives</div>
            <div style={stepDescStyle}>
              Student connects wallet, views certificate, generates shareable QR code instantly.
            </div>
          </div>
          <div style={stepCardStyle}>
            <div style={stepNumberStyle}>3</div>
            <div style={stepTitleStyle}>Employer Verifies</div>
            <div style={stepDescStyle}>
              Employer scans QR or enters ID. Verifies instantly. No wallet or blockchain knowledge needed.
            </div>
          </div>
        </div>
      </div>

      {/* Bottom CTA Banner */}
      <div style={bannerStyle}>
        <h3 style={bannerTitleStyle}>Ready to get started?</h3>
        <button
          style={ctaBtnStyle}
          onClick={() => onNavigate('issuer')}
          onMouseEnter={(e) => {
            e.target.style.opacity = '0.9';
            e.target.style.transform = 'scale(1.05)';
          }}
          onMouseLeave={(e) => {
            e.target.style.opacity = '1';
            e.target.style.transform = 'scale(1)';
          }}
        >
          Go to Institution Dashboard →
        </button>
      </div>
    </div>
  );
}

export default LandingPage;
