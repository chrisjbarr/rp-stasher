import { Routes, Route } from 'react-router-dom';
import Roster from './screens/Roster';
import Stash from './screens/Stash';
import Afford from './screens/Afford';
import Loot from './screens/Loot';
import Log from './screens/Log';
import Data from './screens/Data';

export default function App() {
  return (
    <div className="mx-auto min-h-screen max-w-md px-4">
      <Routes>
        <Route path="/" element={<Roster />} />
        <Route path="/stash" element={<Stash />} />
        <Route path="/afford" element={<Afford />} />
        <Route path="/loot" element={<Loot />} />
        <Route path="/log" element={<Log />} />
        <Route path="/data" element={<Data />} />
      </Routes>
    </div>
  );
}
