import * as React from 'react';
import CssBaseline from '@mui/material/CssBaseline';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import {Login} from './login'
import { MainUI } from './main_ui'
const theme = createTheme({
  colorSchemes: {
    dark: true,
  },
});

function App() {
  return <ThemeProvider theme={theme}>
    <CssBaseline />
    <main>
      {/*<Login></Login>*/}
      <MainUI></MainUI>
    </main>
  </ThemeProvider>;
}

export default App
