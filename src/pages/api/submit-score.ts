// src/pages/api/submit-score.ts
import { createClient } from '@supabase/supabase-js';
import type { NextApiRequest, NextApiResponse } from 'next';

// This is a server-side-only file.
// It uses environment variables that are not exposed to the browser.
const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || '',
  process.env.SUPABASE_SERVICE_ROLE_KEY || ''
);

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  // First, check if the request method is POST.
  // We don't want to allow GET requests to this endpoint.
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).end('Method Not Allowed');
  }

  try {
    // Get the user's session from the Authorization header
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
      return res.status(401).json({ error: 'Authentication token not provided.' });
    }

    const { data: { user }, error: userError } = await supabaseAdmin.auth.getUser(token);

    if (userError || !user) {
      return res.status(401).json({ error: 'Invalid token or user not found.' });
    }
    
    // Extract the score and game name from the request body
    const { score, game_name } = req.body;

    if (typeof score !== 'number' || !game_name) {
      return res.status(400).json({ error: 'Score and game_name are required.' });
    }
    
    // Insert the new score into the 'scores' table in our database
    const { error: insertError } = await supabaseAdmin.from('scores').insert({
      user_id: user.id, // The ID of the logged-in user
      score,
      game_name,
    });
    
    if (insertError) {
      throw insertError; // This will be caught by the catch block
    }

    // If everything is successful, send a 201 Created response
    return res.status(201).json({ message: 'Score submitted successfully!' });

  } catch (error: any) {
    // If any errors occurred during the process, send a 500 server error response
    console.error('Error submitting score:', error);
    return res.status(500).json({ error: error.message || 'An unexpected error occurred.' });
  }
}