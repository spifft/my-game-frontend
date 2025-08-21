// src/pages/auth.tsx

import { useState } from 'react';
import { supabase } from '../lib/supabaseClient'; // Import our Supabase client

// This is the main component for our authentication page.
const AuthPage = () => {
  // Create "state variables" to hold the user's email and password.
  // These will be updated as the user types into the input fields.
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  // This function will be called when the user clicks the "Sign Up" button.
  const handleSignUp = async () => {
    try {
      setLoading(true); // Set loading to true to disable the buttons
      const { error } = await supabase.auth.signUp({ email, password });
      if (error) throw error; // If Supabase returns an error, we'll catch it
      alert('Sign up successful! Please check your email to confirm.');
    } catch (error: any) {
      alert(`Error: ${error.message}`); // Show a more specific error message
    } finally {
      setLoading(false); // Set loading back to false, re-enabling the buttons
    }
  };

  // This function will be called when the user clicks the "Log In" button.
  const handleLogIn = async () => {
    try {
      setLoading(true);
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      alert('Logged in successfully!');
      // You can redirect the user to another page here, e.g., their profile.
    } catch (error: any) {
      alert(`Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    // This is the main container for the page, styled with Tailwind CSS.
    <div className="min-h-screen bg-gray-100 flex items-center justify-center">
      <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-md">
        <h1 className="text-3xl font-bold mb-6 text-center text-gray-800">
          Join or Sign In
        </h1>
        
        {/* The form area */}
        <div className="space-y-4">
          {/* Email Input Field */}
          <div>
            <label className="block text-gray-700 font-medium mb-2" htmlFor="email">
              Email Address
            </label>
            <input
              id="email"
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)} // Update email state on change
            />
          </div>
          
          {/* Password Input Field */}
          <div>
            <label className="block text-gray-700 font-medium mb-2" htmlFor="password">
              Password
            </label>
            <input
              id="password"
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)} // Update password state on change
            />
          </div>

          {/* Buttons */}
          <div className="flex flex-col space-y-2 pt-4">
            <button
              onClick={handleSignUp}
              disabled={loading}
              className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 transition"
            >
              {loading ? 'Signing Up...' : 'Sign Up'}
            </button>
            <button
              onClick={handleLogIn}
              disabled={loading}
              className="w-full bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 disabled:bg-gray-400 transition"
            >
              {loading ? 'Logging In...' : 'Log In'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthPage;