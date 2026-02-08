import { Route, Switch } from 'wouter';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Predictor from './pages/Predictor';
import Teams from './pages/Teams';
import Leagues from './pages/Leagues';
import Matches from './pages/Matches';
import NotFound from './pages/not-found';

function App() {
  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <main className="flex-1 ml-56 p-6">
        <Switch>
          <Route path="/" component={Dashboard} />
          <Route path="/predictor" component={Predictor} />
          <Route path="/teams" component={Teams} />
          <Route path="/leagues" component={Leagues} />
          <Route path="/matches" component={Matches} />
          <Route component={NotFound} />
        </Switch>
      </main>
    </div>
  );
}

export default App;
