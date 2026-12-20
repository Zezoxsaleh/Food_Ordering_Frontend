import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AppProvider } from './context/AppContext'
import Navbar from './components/Navbar'
import Toast from './components/Toast'
import Home from './pages/Home'
import Menu from './pages/Menu'
import Cart from './pages/Cart'
import Orders from './pages/Orders'
import Tracking from './pages/Tracking'
import Auth from './pages/Auth'
import Admin from './pages/Admin'
import Owner from './pages/Owner'

export default function App() {
  return (
    <>
      <BrowserRouter>
        <AppProvider>
          <Navbar />

          <main>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/menu/:id" element={<Menu />} />
              <Route path="/cart" element={<Cart />} />
              <Route path="/orders" element={<Orders />} />
              <Route path="/tracking/:id" element={<Tracking />} />
              <Route path="/auth" element={<Auth />} />
              <Route path="/admin" element={<Admin />} />
              <Route path="/owner" element={<Owner />} />
            </Routes>
          </main>

          <Toast />
        </AppProvider>
      </BrowserRouter>
    </>
  );
}