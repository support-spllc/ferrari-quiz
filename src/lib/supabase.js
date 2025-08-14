// src/lib/supabase.js
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.REACT_APP_SUPABASE_URL
const supabaseKey = process.env.REACT_APP_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseKey) {
  throw new Error('Missing Supabase environment variables')
}

export const supabase = createClient(supabaseUrl, supabaseKey)

// Quiz submission service
export const submitQuizData = async (email, answers) => {
  try {
    const submission = {
      email: email.trim().toLowerCase(),
      answers: answers,
      user_agent: navigator.userAgent,
      // IP address will be handled by Supabase/server
    }

    const { data, error } = await supabase
      .from('quiz_submissions')
      .insert([submission])
      .select()

    if (error) {
      throw error
    }

    return { success: true, data: data[0] }
  } catch (error) {
    console.error('Error submitting quiz:', error)
    return { success: false, error: error.message }
  }
}

// Get quiz statistics (optional - for admin dashboard)
export const getQuizStats = async () => {
  try {
    const { data, error } = await supabase
      .from('quiz_submissions')
      .select('id, created_at, email')
      .order('created_at', { ascending: false })

    if (error) throw error

    return {
      totalSubmissions: data.length,
      uniqueParticipants: new Set(data.map(s => s.email)).size,
      recentSubmissions: data.slice(0, 10)
    }
  } catch (error) {
    console.error('Error fetching stats:', error)
    return null
  }
}