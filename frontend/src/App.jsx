import * as React from 'react';
import CssBaseline from '@mui/material/CssBaseline';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import {Login} from './login'

const theme = createTheme({
  colorSchemes: {
    dark: true,
  },
});

function App() {
  return <ThemeProvider theme={theme}>
    <CssBaseline />
    <main>
      <Login></Login>
    </main>
  </ThemeProvider>;
}

export default App
