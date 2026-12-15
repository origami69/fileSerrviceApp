import { Route, Routes } from "react-router";
import {Login} from './pages/Login';
import {Logged} from './pages/Logged';
import {Blog} from './pages/LogPages/Blog';
import { SignUp } from './pages/SignUp';
function App() {
  return (
    <Routes>
      <Route path='/' element={<Logged/>}/>
      <Route path='/SignUp' element={<SignUp />} />
      <Route path='/Login' element={<Login/>} />
      <Route path="/Blog/:name" element={<Blog/>}/>
    </Routes>
  );
}

export default App;