import { Web3Provider } from './context/Web3Context';
import { Dashboard } from './components/Dashboard';
function App() {
  return (
    <Web3Provider>
      <Dashboard />
    </Web3Provider>
  );
}

export default App;
