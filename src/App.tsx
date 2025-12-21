import { useEffect, useState } from 'react';
import Dashboard from './components/Dashboard';
import { TopNav } from './components/TopNav';

function App() {
  const [authenticated, setAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [token, setToken] = useState<string | null>(null);
  const [userName, setUserName] = useState('User');

  useEffect(() => {
    const handleAuth = async () => {
      const urlParams = new URLSearchParams(window.location.search);
      
      // PRIORITY 1: Check if token passed from main platform (SSO)
      const ssoToken = urlParams.get('token');
      if (ssoToken) {
        console.log('SSO token received from main platform');
        try {
          const userInfo = parseJWT(ssoToken);
          sessionStorage.setItem('hr_token', ssoToken);
          sessionStorage.setItem('access_token', ssoToken); // Also store with main platform key
          
          // Store additional info
          const email = urlParams.get('email');
          const realm = urlParams.get('realm');
          if (email) sessionStorage.setItem('userEmail', email);
          if (realm) sessionStorage.setItem('tenantRealm', realm);
          
          setToken(ssoToken);
          setUser(userInfo);
          setAuthenticated(true);
          setLoading(false);
          
          // Set username from email
          if (email) {
            const name = email.split('@')[0].charAt(0).toUpperCase() + email.split('@')[0].slice(1);
            setUserName(name);
          }
          
          // Clean URL
          window.history.replaceState({}, '', '/');
          return;
        } catch (error) {
          console.error('Invalid SSO token:', error);
          // Continue to other auth methods
        }
      }

      // PRIORITY 2: Check if we're returning from Keycloak with authorization code
      const code = urlParams.get('code');
      const state = urlParams.get('state');

      if (code && state) {
        console.log('Authorization code received, exchanging for tokens...');
        try {
          await exchangeCodeForTokens(code);
          // Clear URL
          window.history.replaceState({}, '', '/');
          return;
        } catch (error) {
          console.error('Token exchange failed:', error);
          setLoading(false);
          return;
        }
      }

      // PRIORITY 3: Check if we already have a token
      const existingToken = sessionStorage.getItem('hr_token') || sessionStorage.getItem('access_token');
      if (existingToken) {
        console.log('Existing token found, validating...');
        try {
          const userInfo = parseJWT(existingToken);
          setToken(existingToken);
          setUser(userInfo);
          setAuthenticated(true);
          setLoading(false);
          return;
        } catch (error) {
          console.error('Invalid token, clearing...');
          sessionStorage.removeItem('hr_token');
          sessionStorage.removeItem('access_token');
        }
      }

      // PRIORITY 4: No token, redirect to Keycloak
      redirectToKeycloak();
    };

    handleAuth();
  }, []);

  async function exchangeCodeForTokens(code: string) {
    const codeVerifier = sessionStorage.getItem('pkce_code_verifier');
    if (!codeVerifier) {
      throw new Error('PKCE code verifier not found');
    }

    const tokenEndpoint = 'http://localhost:8088/realms/techcorp/protocol/openid-connect/token';
      const params = new URLSearchParams({
        grant_type: 'authorization_code',
        client_id: 'gograbjob-platform',
        code: code,
        redirect_uri: window.location.origin,
        code_verifier: codeVerifier,
      });

    const response = await fetch(tokenEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: params.toString(),
    });

    if (!response.ok) {
      throw new Error('Token exchange failed');
    }

    const tokens = await response.json();
    sessionStorage.setItem('hr_token', tokens.access_token);
    sessionStorage.removeItem('pkce_code_verifier');

    const userInfo = parseJWT(tokens.access_token);
    setToken(tokens.access_token);
    setUser(userInfo);
    setAuthenticated(true);
    setLoading(false);
  }

  function redirectToKeycloak() {
    const keycloakUrl = 'http://localhost:8088';
    const realm = 'techcorp';
    const clientId = 'gograbjob-platform';
    const redirectUri = encodeURIComponent(window.location.origin);

    const codeVerifier = generateCodeVerifier();
    sessionStorage.setItem('pkce_code_verifier', codeVerifier);

    generateCodeChallenge(codeVerifier).then(codeChallenge => {
      const state = generateRandomString(32);
      const nonce = generateRandomString(32);

      const authUrl = `${keycloakUrl}/realms/${realm}/protocol/openid-connect/auth?` +
        `client_id=${clientId}&` +
        `redirect_uri=${redirectUri}&` +
        `response_type=code&` +
        `state=${state}&` +
        `nonce=${nonce}&` +
        `code_challenge=${codeChallenge}&` +
        `code_challenge_method=S256`;

      console.log('Redirecting to Keycloak...');
      window.location.href = authUrl;
    });
  }

  function parseJWT(token: string) {
    try {
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(
        atob(base64)
          .split('')
          .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
          .join('')
      );
      return JSON.parse(jsonPayload);
    } catch (error) {
      throw new Error('Invalid JWT token');
    }
  }

  function generateCodeVerifier() {
    const array = new Uint8Array(32);
    crypto.getRandomValues(array);
    return base64URLEncode(array);
  }

  async function generateCodeChallenge(verifier: string) {
    const encoder = new TextEncoder();
    const data = encoder.encode(verifier);
    const hash = await crypto.subtle.digest('SHA-256', data);
    return base64URLEncode(new Uint8Array(hash));
  }

  function base64URLEncode(buffer: Uint8Array) {
    const base64 = btoa(String.fromCharCode.apply(null, Array.from(buffer)));
    return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
  }

  function generateRandomString(length: number) {
    const array = new Uint8Array(length);
    crypto.getRandomValues(array);
    return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
  }

  const handleLogout = () => {
    sessionStorage.removeItem('hr_token');
    window.location.href = `http://localhost:8088/realms/techcorp/protocol/openid-connect/logout?redirect_uri=${encodeURIComponent(window.location.origin)}`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#1a1a1a]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-purple-500 mx-auto"></div>
          <p className="mt-4 text-gray-400">Loading HR Portal...</p>
        </div>
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#1a1a1a]">
        <div className="text-center text-white">
          <h1 className="text-2xl font-bold mb-4">Authentication Required</h1>
          <p className="text-gray-400">Redirecting to login...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#1a1a1a] flex flex-col">
      <TopNav userName={userName} />
      <div className="flex-1">
        <Dashboard keycloak={null} user={user} onLogout={handleLogout} />
      </div>
      {/* Footer */}
      <div className="bg-[#181818] border-t border-[#2a2a2a] py-3 px-6 text-center">
        <p className="text-xs text-gray-500">
          © 2025 GoGrabJob B2B Platform. All rights reserved.
        </p>
      </div>
    </div>
  );
}

export default App;
