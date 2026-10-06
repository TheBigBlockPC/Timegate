import * as React from 'react';
import CssBaseline from '@mui/material/CssBaseline';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import {Login} from './login'
import { MainUI } from './main_ui'
import { getJWT } from './state'
const theme = createTheme({
  colorSchemes: {
    dark: true,
  },
  spacing: 4,
  typography: {
    h1: {
      fontSize: '1,75rem', // Set your desired font size (rem, px, etc.)
      fontWeight: 700,
    },
  },
});

function App() {
  const [jwt,setJwt] = React.useState(null)
  React.useEffect(()=>{
    setInterval(()=>{
      setJwt(getJWT())
    },100);

  },[])
  return <ThemeProvider theme={theme}>
    <CssBaseline />
    <main>
      {
        jwt != null ? <MainUI></MainUI> :<Login></Login>
      }
    </main>
  </ThemeProvider>;
}

export default App
