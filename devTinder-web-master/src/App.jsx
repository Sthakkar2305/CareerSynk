import { BrowserRouter, Route, Routes } from "react-router-dom";
import Body from "./components/Body";
import Login from "./components/Login";
import { Provider } from "react-redux";
import appStore from "./utils/appStore";
import Feed from "./components/Feed";
import Profile from "./components/Profile";
import Connections from "./components/Connections";
import UserHome from "./components/UserHome";
import Requests from "./components/Requests";
import Home from "./components/Home";
import Premium from "./components/Premium";
import Pricing from "./components/Pricing";
import Chat from "./components/Chat";
import AboutUs from "./components/AboutUs";
import PaymentSuccess from "./components/PaymentSuccess";
import ResetPassword from "./components/ResetPassword"; // <-- Imported here
import NotFound from "./components/NotFound";
import FreelanceBoard from "./components/FreelanceBoard";

function App() {
  return (
    <>
      <Provider store={appStore}>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Body />}>
              <Route path="/" element={<Home />} />
              <Route path="home" element={<UserHome />} />
              <Route path="about" element={<AboutUs />} />
              <Route path="login" element={<Login />} />
              <Route path="reset-password/:token" element={<ResetPassword />} /> {/* <-- Route added here */}
              <Route path="feed" element={<Feed />} />
              <Route path="profile" element={<Profile />} />
              <Route path="connections" element={<Connections />} />
              <Route path="requests" element={<Requests />} />
              <Route path="freelance" element={<FreelanceBoard />} />
              <Route path="premium" element={<Premium />} />
              <Route path="/payment-success" element={<PaymentSuccess />} />
              <Route path="pricing" element={<Pricing />} />
              <Route path="chat/:targetUserId" element={<Chat />} />
              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </Provider>
    </>
  );
}

export default App;
