import React, { useEffect, useState } from 'react';
import { supabase } from './lib/supabase';
import { Loader2, RefreshCw } from 'lucide-react';
import { CSVLink } from 'react-csv';
import { useSession, useSupabaseClient } from '@supabase/auth-helpers-react';

const AdminDashboard = () => {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const session = useSession();
  const supabaseClient = useSupabaseClient();

  const loginWithGoogle = () => {
    supabaseClient.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: 'https://tech.smilemkt.com.ar/hclsoftware-quiz/admin'
      }
    });
  };

  const handleLogout = () => {
    supabaseClient.auth.signOut();
  };

  const fetchSubmissions = async () => {
    setRefreshing(true);
    const { data, error } = await supabase
      .from('quiz_submissions')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching submissions:', error.message);
    } else {
      setSubmissions(data || []);
    }
    setLoading(false);
    setRefreshing(false);
  };

  useEffect(() => {
    fetchSubmissions();
  }, []);

  const uniqueEmails = new Set(submissions.map((s) => s.email)).size;

  if (!session) {
    return (
      <div className="min-h-screen bg-slate-900 text-white flex flex-col justify-center items-center">
        <h1 className="text-3xl font-bold mb-6">Admin Dashboard</h1>
        <button
          onClick={loginWithGoogle}
          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold"
        >
          Sign in with Google
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900 text-white p-8">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold">📊 Admin Dashboard</h1>
          <div className="flex gap-2">
            <button
              onClick={fetchSubmissions}
              disabled={refreshing}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded flex items-center space-x-2"
            >
              {refreshing ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <RefreshCw className="w-5 h-5" />
              )}
              <span>Refresh</span>
            </button>
            <CSVLink
              data={submissions.map(s => ({
                ...s,
                answers: JSON.stringify(s.answers),
                user_agent: s.user_agent?.substring(0, 150) || '',
                created_at: s.created_at
                  ? new Date(s.created_at).toLocaleString()
                  : '',
                interested_in_hcl: s.interested_in_hcl ? 'Yes' : 'No'
              }))}
              filename={`quiz_submissions_${Date.now()}.csv`}
              className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded text-sm"
            >
              Export CSV
            </CSVLink>
            <button
              onClick={handleLogout}
              className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded text-sm"
            >
              Logout
            </button>
          </div>
        </div>

        {loading ? (
          <div className="text-center text-gray-300">
            <Loader2 className="w-6 h-6 mx-auto animate-spin mb-2" />
            Loading submissions...
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
              <div className="bg-slate-800 rounded-lg p-4">
                <p className="text-sm text-gray-400">Total Submissions</p>
                <p className="text-2xl font-bold">{submissions.length}</p>
              </div>
              <div className="bg-slate-800 rounded-lg p-4">
                <p className="text-sm text-gray-400">Unique Emails</p>
                <p className="text-2xl font-bold">{uniqueEmails}</p>
              </div>
              <div className="bg-slate-800 rounded-lg p-4">
                <p className="text-sm text-gray-400">Latest Submission</p>
                <p className="text-md font-medium">
                  {submissions[0]?.email || 'N/A'}
                  <br />
                  <span className="text-xs text-gray-400">
                    {submissions[0]?.created_at
                      ? new Date(submissions[0].created_at).toLocaleString()
                      : ''}
                  </span>
                </p>
              </div>
            </div>

            <div className="overflow-x-auto bg-slate-800 rounded-lg p-4">
              <h2 className="text-xl font-semibold mb-4">Recent Submissions</h2>
              <table className="w-full text-sm table-auto">
                <thead>
                  <tr className="text-left border-b border-slate-600">
                    <th className="p-2">Email</th>
                    <th className="p-2">Timestamp</th>
                    <th className="p-2">User Agent</th>
                    <th className="p-2">Answers</th>
                  </tr>
                </thead>
                <tbody>
                  {submissions.map((sub, idx) => (
                    <tr key={sub.id} className="border-b border-slate-700 hover:bg-slate-700/50">
                      <td className="p-2">{sub.email}</td>
                      <td className="p-2 whitespace-nowrap">
                        {new Date(sub.created_at).toLocaleString()}
                      </td>
                      <td className="p-2 max-w-[200px] truncate">{sub.user_agent}</td>
                      <td className="p-2">
                        <pre className="whitespace-pre-wrap text-xs break-words">
                          {JSON.stringify(sub.answers, null, 2)}
                        </pre>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;