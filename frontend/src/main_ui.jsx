import * as React from 'react';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Box from '@mui/material/Box';
import {Dashboard} from './dashboard'
import {AdminDashboard} from './admin_dashboard'
import {AccountManagement} from './account_management'
import {Archive} from './archive'
function CustomTabPanel(props) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      tabIndex={0}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

function a11yProps(index) {
  return {
    id: `simple-tab-${index}`,
    'aria-controls': `simple-tabpanel-${index}`,
  };
}

export function MainUI() {
  const [value, setValue] = React.useState(0);

  const handleChange = (event, newValue) => {
    setValue(newValue);
  };

  return (
    <Box sx={{ width: '100%' }}>
      <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Tabs value={value} onChange={handleChange} aria-label="basic tabs example">
          <Tab label="Dashboard" {...a11yProps(0)} />
          <Tab label="Admin Dashboard" {...a11yProps(1)} />
          <Tab label="Accounts Dashboard" {...a11yProps(2)} />
          <Tab label="Archiv" {...a11yProps(3)} />
        </Tabs>
      </Box>
      <CustomTabPanel value={value} index={0}>
        <Dashboard></Dashboard>
      </CustomTabPanel>
      <CustomTabPanel value={value} index={1}>
        <AdminDashboard></AdminDashboard>
      </CustomTabPanel>
      <CustomTabPanel value={value} index={2}>
        <AccountManagement></AccountManagement>
      </CustomTabPanel>
      <CustomTabPanel value={value} index={3}>
        <Archive></Archive>
      </CustomTabPanel>
    </Box>
  );
}
