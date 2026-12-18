import { RouterProvider } from "react-router-dom";
import { SnackbarProvider } from "notistack";
import { AuthProvider } from "./context/AuthContext";
import { SocketProvider } from "./context/SocketContext";
import { mainRouter } from "./routes/mainRouter";

const App = () => {
  return (
    <SnackbarProvider
      maxSnack={3}
      autoHideDuration={3500}
      anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
    >
      <AuthProvider>
        <SocketProvider>
          <RouterProvider router={mainRouter} />
        </SocketProvider>
      </AuthProvider>
    </SnackbarProvider>
  );
};

export default App;
