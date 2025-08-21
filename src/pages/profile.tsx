// src/pages/profile.tsx
import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/router';
import { supabase } from '../lib/supabaseClient';
import type { User } from '@supabase/supabase-js';

const ProfilePage = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [username, setUsername] = useState('');
  const [currentUsername, setCurrentUsername] = useState('');
  const router = useRouter();

  const getProfile = useCallback(async (user: User) => {
    // ... (this function remains the same)
    try {
      setLoading(true);
      const { data, error, status } = await supabase.from('profiles').select(`username`).eq('id', user.id).single();
      if (error && status !== 406) throw error;
      if (data) {
        setUsername(data.username || '');
        setCurrentUsername(data.username || '');
      }
    } catch (error: any) {
      alert(`Error loading user data: ${error.message}`);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // ... (this function remains the same)
    const checkUserAndProfile = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        setUser(user);
        await getProfile(user);
      } else {
        router.push('/auth');
      }
    };
    checkUserAndProfile();
  }, [getProfile, router]);

  const handleUpdateProfile = async () => {
    // ... (this function remains the same)
    if (!user) return;
    try {
      setLoading(true);
      const updates = { id: user.id, username, updated_at: new Date().toISOString() };
      const { error } = await supabase.from('profiles').upsert(updates);
      if (error) throw error;
      alert('Profile updated successfully!');
      setCurrentUsername(username);
    } catch (error: any) {
      alert(`Error updating profile: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  // ✅ NEW FUNCTION TO TEST THE SCORE API ✅
  const handleTestScoreSubmit = async () => {
    try {
      // First, get the user's session to get the access token
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error('Not authenticated!');

      // Use the browser's 'fetch' API to send data to our endpoint
      const response = await fetch('/api/submit-score', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          // Include the user's token in the Authorization header
          'Authorization': `Bearer ${session.access_token}`,
        },
        // The data we are sending
        body: JSON.stringify({
          score: 1000,
          game_name: 'Test Game',
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to submit score');
      }

      alert('Test score submitted successfully!');

    } catch (error: any) {
      alert(`Error: ${error.message}`);
    }
  };

  if (loading || !user) {
    return <div className="min-h-screen flex items-center justify-center font-display">Loading...</div>;
  }

  return (
    <div className="container mx-auto px-6 py-16">
      <div className="glass-card max-w-lg mx-auto p-8 rounded-lg">
        <h1 className="font-display text-3xl text-center mb-6 text-shadow-gold">Your Profile</h1>
        <div className="space-y-6">
          {/* ... (email and username fields remain the same) ... */}
          <div>
            <label className="block text-gray-400 text-sm font-bold mb-2">Email</label>
            <p className="text-lg bg-gray-800/50 p-3 rounded-md border border-gray-700">{user.email}</p>
          </div>
          <div>
            <label htmlFor="username" className="block text-gray-400 text-sm font-bold mb-2">Username</label>
            <input id="username" type="text" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="Choose your gamer tag" className="w-full px-4 py-2 border border-gray-600 bg-gray-900/50 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500 font-sans"/>
          </div>
          <div>
            <button onClick={handleUpdateProfile} disabled={loading} className="w-full bg-yellow-500 hover:bg-yellow-600 text-gray-900 font-bold py-3 px-4 rounded-lg transition-colors disabled:bg-gray-500">
              {loading ? 'Saving...' : (currentUsername ? 'Update Username' : 'Set Username')}
            </button>
          </div>

          {/* ✅ NEW TEST BUTTON ✅ */}
          <div className="border-t border-gray-700 pt-6">
            <button
              onClick={handleTestScoreSubmit}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg transition-colors"
            >
              Submit Test Score (1000)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;