import { useEffect, useState } from 'react';
import './App.css';
import { fetchPolls, createPoll, voteOnPoll } from './api/polls';
import CreatePollForm from './components/CreatePollForm';
import PollList from './components/PollList';

function App() {
  const [polls, setPolls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadPolls();
  }, []);

  async function loadPolls() {
    try {
      setLoading(true);
      setError('');
      const data = await fetchPolls();
      setPolls(data);
    } catch (err) {
      setError(err.message || 'Something went wrong while loading polls.');
    } finally {
      setLoading(false);
    }
  }

  async function handleCreatePoll(formData) {
    // formData comes from CreatePollForm and has: { question, optionsAsText[] }
    const pollToSend = {
      question: formData.question,
      options: formData.options
        .filter((opt) => opt.trim() !== '')
        .map((opt) => ({
          voteOptions: opt,
          voteCount: 0,
        })),
    };

    try {
      setError('');
      await createPoll(pollToSend);
      await loadPolls(); // refresh list
      return true; // tell form it succeeded
    } catch (err) {
      setError(err.message || 'Could not create poll.');
      return false;
    }
  }

  async function handleVote(pollId, optionIndex) {
    try {
      setError('');
      await voteOnPoll(pollId, optionIndex);
      await loadPolls(); // refresh counts
    } catch (err) {
      setError(err.message || 'Could not submit vote.');
    }
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>Create Poll</h1>
      </header>

      <main className="app-main">
        <section className="create-poll-section">
          <CreatePollForm onCreatePoll={handleCreatePoll} />
        </section>

        <section className="polls-section">
          <h2>Available Polls</h2>

          {loading && <p>Loading polls...</p>}
          {error && <p className="error">{error}</p>}

          {!loading && !error && (
            <PollList polls={polls} onVote={handleVote} />
          )}
        </section>
      </main>
    </div>
  );
}

export default App;